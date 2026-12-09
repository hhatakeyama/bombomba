/* ---------- Atualização ---------- */
/* Convidado online informa onde o boneco dele está (previsto no aparelho dele).
   O anfitrião aceita se for plausível: dentro da arena, casa andável e perto da posição atual;
   o boneco anda até lá numa velocidade máxima, então não dá para se teletransportar. */
function netPos(p,inp,dt){
  if(!inp||inp.x===undefined||inp.y===undefined)return false;
  if(inp.z!==undefined&&(inp.z|0)!==(p.z|0))return false; // trocou de piso há pouco: espera o convidado acompanhar
  const x=inp.x,y=inp.y;
  if(p.spirit){ // fantasma: só posições na borda, perto de onde ele está
    if(!(x>=0&&y>=0&&x<=RA&&y<=RB)||Math.min(x,y,RA-x,RB-y)>0.05)return false;
    const s=ringParam(x,y);let d=Math.abs(s-p.ring);d=Math.min(d,RING_P-d);if(d>6)return false;
    p.ring=s;ringPlace(p);p.moving=!!inp.d;if(inp.q)p.ack=inp.q;return true;
  }
  if(!(x>=1&&y>=1&&x<=W-2&&y<=H-2))return false;
  const tx=Math.round(x),ty=Math.round(y),v=G.grid[ty][tx];
  if(v===1||(v===2&&!(p.ghost>0)&&!tops()))return false;
  const gap=Math.hypot(x-p.x,y-p.y);
  if(gap>4)return false;
  // anda até a posição informada a no máximo 2,2× a própria velocidade (rajadas de rede alcançam rápido, sem teleporte)
  const maxd=p.speed*(onIce(p)?1.6:1)*2.2*dt+0.02;
  if(gap<=maxd){p.x=x;p.y=y;if(inp.q)p.ack=inp.q;}else{p.x+=(x-p.x)/gap*maxd;p.y+=(y-p.y)/gap*maxd;}
  if(DIR_IDS[inp.f])p.dir=DIR_IDS[inp.f];
  p.moving=gap>0.01||!!inp.d;
  return true;
}
/* Entrada de um humano: {d: direção, b: bomba segurada, ab/ac/rm: contadores que sobem a cada aperto} */
function applyInput(p){
  const inp=p.inp||{d:null,b:false,ab:0,ac:0,rm:0};
  if(p.lastAb===null||G.start>0){p.lastAb=inp.ab;p.lastAc=inp.ac;p.lastRm=inp.rm|0;p.lastBp=inp.bp|0;}
  if(Array.isArray(inp.em)&&inp.em[0]!==p.lastEm){p.lastEm=inp.em[0];setEmote(p,inp.em[1]);}
  if(p.ctrl==='net'){
    /* Convidado: cada aperto vem num contador (bp), então um toque rápido não se perde entre dois envios da rede */
    if((inp.bp|0)!==p.lastBp){p.lastBp=inp.bp|0;if(p.btnBomb)bombUp(p);bombDown(p,inp.bx,inp.by);}
    if(!inp.b&&p.btnBomb)bombUp(p);
  }else{
    if(inp.b&&!p.prevB)bombDown(p);
    if(!inp.b&&p.prevB)bombUp(p);
  }
  p.prevB=inp.b;
  if(inp.ab!==p.lastAb){p.lastAb=inp.ab;useAbility(p);}
  if(inp.ac!==p.lastAc){p.lastAc=inp.ac;action(p);}
  if((inp.rm|0)!==p.lastRm){p.lastRm=inp.rm|0;detonate(p);}
  p.d2=G.M.open&&perpTo(inp.d2,inp.d)?(p.rev>0?OPP[inp.d2]:inp.d2):null; // diagonal só na arena aberta
  if(p.stun>0||!inp.d)return null;
  return p.rev>0?OPP[inp.d]:inp.d; // Avesso inverte o movimento
}
function updatePlayer(p,dt){
  p.emCd=Math.max(0,p.emCd-dt);if(p.emote){p.emote.t-=dt;if(p.emote.t<=0)p.emote=null;}
  if(!p.alive){
    if(p.ctrl==='net'&&p.inp&&Array.isArray(p.inp.em)&&p.inp.em[0]!==p.lastEm){p.lastEm=p.inp.em[0];setEmote(p,p.inp.em[1]);}
    p.deathT+=dt;
    if(!p.spirit&&!p.gone&&G.ghosts&&!G.sudden&&p.deathT>1)becomeSpirit(p);
    if(p.spirit)spiritUpdate(p,dt);
    return;
  }
  p.cd=Math.max(0,p.cd-dt);p.shield=Math.max(0,p.shield-dt);p.tpCd=Math.max(0,p.tpCd-dt);p.jumpCd=Math.max(0,p.jumpCd-dt);p.stun=Math.max(0,p.stun-dt);p.bombCd-=dt;
  p.blind=Math.max(0,p.blind-dt);p.rev=Math.max(0,p.rev-dt);p.shade=Math.max(0,p.shade-dt);p.lockT=Math.max(0,p.lockT-dt);
  if(p.pull>0){p.pull-=dt;p.pullT+=dt;if(p.pullT>=0.15){p.pullT=0;pullItem(p);}}
  if(p.ghost>0){p.ghost-=dt;if(p.ghost<=0&&G.grid[ry(p)][rx(p)]===2&&!tops())p.ghost=0.05;}
  p.trampCd=Math.max(0,(p.trampCd||0)-dt);
  if(p.trail){p.trail.t-=dt;if(p.trail.t<=0)p.trail=null;}
  if(p.jump){
    const j=p.jump;j.t+=dt;const f=jumpEase(Math.min(1,j.t/j.dur));
    p.x=j.fx+(j.tx-j.fx)*f;p.y=j.fy+(j.ty-j.fy)*f;p.moving=true;p.anim+=dt;
    if(f>=1){p.x=j.tx;p.y=j.ty;p.jump=null;p.trampCd=0.35;}
    return;
  }
  if(p.ctrl!=='cpu'){
    const d=applyInput(p);
    if(!p.alive)return;
    if(p.ctrl==='net'&&p.stun<=0&&netPos(p,p.inp,dt)){if(d)tryKick(p,d);}
    else if(d&&!p.jump){p.dir=d;tryKick(p,d);const [dx,dy]=DIRV[d],sp=p.speed*(onIce(p)?1.6:1)*flowSlow(p)*dt;if(G.M.open)moveOpen(p,dx+(p.d2?DIRV[p.d2][0]:0),dy+(p.d2?DIRV[p.d2][1]:0),sp);else move(p,dx,dy,sp);p.moving=true;}else p.moving=false;
    if(p.ctrl!=='net'&&flowStep(p,dt,d))p.moving=true; // esteira e onda (o convidado online calcula as dele)
  }else{aiUpdate(p,dt);if(flowStep(p,dt,p.moving?p.dir:null))p.moving=true;}
  if(p.moving)p.anim+=dt;
  // Luva: segurando o botão, levanta a bomba e carrega
  if(p.btnBomb){
    p.btnT+=dt;
    if(p.glove&&!p.carry&&p.btnT>=HOLD_T&&canAct(p)){const b=bombAt(rx(p),ry(p));if(b&&!b.slide){b.held=p;b.charge=0;p.carry=b;snd('lift');}}
  }
  if(p.carry){const b=p.carry;b.x=rx(p);b.y=ry(p);b.z=p.z|0;b.charge+=dt;if(b.charge>=CHARGE_T&&b.lv<3){b.lv++;b.charge=0;snd('charge');}}
  const tx=rx(p),ty=ry(p),centered=Math.abs(p.x-tx)<0.3&&Math.abs(p.y-ty)<0.3;
  if(G.L.tramp[ty][tx]&&p.trampCd<=0&&Math.abs(p.x-tx)<0.2&&Math.abs(p.y-ty)<0.2&&trampJump(p))return;
  if(G.L.pit[ty][tx]&&centered){
    // buraco no andar de cima: cai no térreo, fica um pouco tonto; no térreo, buraco elimina
    if(G.zIdx===1){p.z=0;useLevel(0);p.next=null;stun(p,0.6);fxPush({type:'land',x:tx,y:ty,t:0.4});snd('fall');}
    else{kill(p,null,'fall');return;}
  }
  for(const pd of G.pads){if(p.tpCd<=0&&Math.abs(p.x-pd.x)<0.2&&Math.abs(p.y-pd.y)<0.2&&!playerAt(pd.to[0],pd.to[1])&&!bombAt(pd.to[0],pd.to[1])){p.x=pd.to[0];p.y=pd.to[1];p.tpCd=1.2;p.next=null;fxPush({type:'tp',x:pd.x,y:pd.y,t:0.4},{type:'tp',x:p.x,y:p.y,t:0.4});snd('tp');break;}}
  // Escada: pisar no centro troca de piso; só vale de novo depois de sair da casa
  if(G.stairs.length){
    const key=tx+','+ty,on=G.stairs.some(s=>s.x===tx&&s.y===ty);
    if(!on)p.stairKey=null;
    else if(p.stairKey!==key&&Math.abs(p.x-tx)<0.2&&Math.abs(p.y-ty)<0.2){p.stairKey=key;p.z=p.z?0:1;useLevel(p.z);p.next=null;fxPush({type:'tp',x:tx,y:ty,t:0.4});snd('tp');}
  }
  const u=G.pu[ty][tx];
  if(u&&G.puT[ty][tx]<=G.clock){G.pu[ty][tx]=null;applyItem(p,u);}
}
function update(dt){
  G.clock+=dt;G.intro=Math.max(0,G.intro-dt);G.sdBan=Math.max(0,G.sdBan-dt);
  for(const p of G.players)if(p.ctrl!=='cpu')p.inp=readInput(p);
  if(G.start>0){G.start-=dt;for(const p of G.players)if(p.ctrl!=='cpu')applyInput(p);return;}
  G.time=Math.max(0,G.time-dt);
  if(G.time<=0&&!G.sudden){G.sudden=true;G.sdT=1.2;G.sdBan=1.8;snd('alarm');for(const p of G.players)if(p.spirit){p.spirit=false;p.gone=true;p.gAim=0;}}
  if(G.sudden){G.sdT-=dt;while(G.sdT<=0){suddenStep();G.sdT+=SD_STEP;}}
  // fim da morte súbita (todos os blocos caíram) com mais de um vivo: empate, sem nova rodada
  if(G.sudden&&G.sdIdx>=SPIRAL.length&&!G.over){G.sdEnd=(G.sdEnd||0)+dt;if(G.sdEnd>1&&sides(G.players.filter(p=>p.alive))>1){finish(null);return;}}
  for(const p of G.players){useLevel(p.z|0);updatePlayer(p,dt);}
  if(G.mags.length){useLevel(0);magnets();}
  if(G.lanes.length){useLevel(0);wavesStep(dt);}
  if(G.portals.length){G.pairT-=dt;if(G.pairT<=0){G.pair=(G.pair+1+((Math.random()*2)|0))%3;G.pairT=PAIR_T;buildPads();snd('tp');}}
  if(G.M.alt)shipTick();
  if(G.M.sprout)sproutTick(dt);
  if(G.M.crypts)skelTick(dt);
  if(G.M.belts){G.beltT-=dt;if(G.beltT<=0){G.beltT=BELT_FLIP;G.beltRev=!G.beltRev;snd('warn');}useLevel(0);beltBombs(dt);}
  for(const b of G.bombs){
    if(b.dead||b.held)continue;
    useLevel(b.z|0);
    if(b.fly){updateFlight(b,dt);b.t-=dt;continue;}
    if(b.slide){
      b.st+=dt;
      const stp=b.step||SLIDE_STEP;
      while(b.slide&&b.st>=stp){
        b.st-=stp;const nx=b.x+b.slide[0],ny=b.y+b.slide[1];
        if(G.grid[ny][nx]||!canStep(b.x,b.y,nx,ny)||bombAt(nx,ny)||playerAt(nx,ny)){b.slide=null;break;}
        b.x=nx;b.y=ny;
        if(G.L.pit[ny][nx]){bombFall(b);break;}
        if(G.L.tramp[ny][nx]){const [sx,sy]=b.slide;launch(b,sx,sy,3,nx,ny);snd('bounce');break;}
        if(b.left&&--b.left===0){b.slide=null;break;} // Empurrão do Marrão: só 2 casas
      }
    }
    b.t-=dt;
  }
  let due;while((due=G.bombs.find(b=>!b.dead&&!b.held&&!b.fly&&b.t<=0)))boom(due);
  G.bombs=G.bombs.filter(b=>!b.dead);
  useLevel(0);
  for(const v of G.vents){
    const prev=v.t;v.t-=dt;
    if(prev>1.6&&v.t<=1.6)snd('warn');
    if(v.t<=0){v.t=7+Math.random()*3;ventBoom(v);}
  }
  for(const s of G.saws){
    sawPlace(s,dt);s.sfxT-=dt;
    for(const p of G.players)if(p.alive&&!p.jump&&(p.z|0)===0&&Math.hypot(p.x-s.x,p.y-s.y)<0.62)kill(p,null,'saw');
    for(const b of G.bombs)if(!b.dead&&!b.fly&&!b.held&&(b.z|0)===0&&Math.hypot(b.x-s.x,b.y-s.y)<0.55)b.t=0;
    if(s.sfxT<=0){snd('saw');s.sfxT=1.4;}
  }
  for(let z=0;z<G.levels.length;z++){
    useLevel(z);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(G.fl[y][x]>0)G.fl[y][x]=Math.max(0,G.fl[y][x]-dt);
    // bloco quebrado revela o item que estava escondido nele
    const pend=G.pending;
    for(let i=pend.length-1;i>=0;i--){
      const pd=pend[i];pd.t-=dt;if(pd.t>0)continue;
      pend.splice(i,1);
      const k=G.hid[pd.y][pd.x];G.hid[pd.y][pd.x]=null;
      if(k&&G.grid[pd.y][pd.x]===0&&!G.pu[pd.y][pd.x]){G.pu[pd.y][pd.x]=k;G.puT[pd.y][pd.x]=0;}
    }
  }
  for(const f of G.fx)f.t-=dt;G.fx=G.fx.filter(f=>f.t>0);
  G.shake=Math.max(0,G.shake-dt);
  for(const p of G.players){
    if(!p.alive||p.jump)continue;useLevel(p.z|0);const x=rx(p),y=ry(p);
    if(!(G.fl[y][x]>0)||p.shield>0)continue;
    const o=G.flO[y][x];if(mates(o,p))continue; // fogo de companheiro de time não elimina
    if(p.bubble){popBubble(p);continue;} // Escudo estoura
    kill(p,o,'fire');
  }
  useLevel(0);
  // A partida só termina com um vencedor; se todos caírem juntos, nova rodada
  const alive=G.players.filter(p=>p.alive);
  if(sides(alive)<=1){G.endT+=dt;if(G.endT>1.3){if(alive.length)finish(alive[0]);else newGame(SETUP,'EMPATE!');}}else G.endT=0;
}
