/* ---------- Naufrágio: o navio quebra na metade do tempo e vira praia ---------- */
const SHIP_HALF=ROUND_TIME/2,SHIP_WARN=6;
const shipNewHard=()=>new Set(G.M.alt.hardAt.map(([x,y])=>x+','+y));
function shipTick(){
  if(G.alt||G.sudden)return;
  if(!G.shipWarn&&G.time<=SHIP_HALF+SHIP_WARN){G.shipWarn=true;notify('O navio vai quebrar! Saia das casas marcadas em vermelho.');snd('alarm');}
  if(G.time<=SHIP_HALF)shipBreak();
}
/* Troca o mapa: paredes do navio somem (parte vira destroço quebrável) e as pedras da praia surgem. Quem estiver
   numa casa que vira pedra vai para a casa livre mais próxima; bomba, item e fogo nessas casas somem */
function shipBreak(){
  useLevel(0);const lv=G.levels[0],nh=shipNewHard();
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    if(nh.has(x+','+y)){
      lv.grid[y][x]=1;lv.pu[y][x]=null;lv.hid[y][x]=null;lv.fl[y][x]=0;
      for(const b of G.bombs)if(!b.dead&&!b.fly&&(b.z|0)===0&&b.x===x&&b.y===y){b.dead=true;release(b);}
    }else if(lv.baseHard[y][x])lv.grid[y][x]=rnd(x*13+y*7+G.match%97)<0.35?2:0; // destroços do navio
  }
  for(const p of G.players)if(p.alive&&!p.spirit&&(p.z|0)===0&&lv.grid[ry(p)][rx(p)]===1){const f=nearFree(rx(p),ry(p));if(f){p.x=f[0];p.y=f[1];p.next=null;}}
  shipVisual();G.shake=0.6;snd('bigboom');notify('O navio quebrou! Agora é praia.');
}
/* Parte visual da troca (também no convidado online, quando o estado avisa que trocou) */
function shipVisual(){const lv=G.levels[0];G.alt=true;lv.baseHard=lv.grid.map(r=>r.map(v=>v===1));lv.bg=bakeBg(G.mi,lv.L,0,true);useLevel(0);}
/* Casa livre mais próxima (busca em largura passando por qualquer casa que não seja parede) */
function nearFree(x0,y0){
  const seen=new Set([x0+','+y0]),q=[[x0,y0]];
  while(q.length){
    const [x,y]=q.shift();if((x!==x0||y!==y0)&&G.grid[y][x]===0&&!bombAt(x,y))return [x,y];
    for(const [dx,dy] of DIRS){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(inner(nx,ny)&&!seen.has(k)&&G.grid[ny][nx]!==1){seen.add(k);q.push([nx,ny]);}}
  }
  return null;
}
/* Aviso nos 6 s antes da troca: as pedras que vão surgir piscam em vermelho com um X; as paredes do navio que vão sumir racham */
function drawShipWarn(){
  if(!G.M.alt||G.alt||G.time>SHIP_HALF+SHIP_WARN)return;
  const on=Math.floor(G.clock*6)%2,nh=shipNewHard();
  for(const k of nh){const [x,y]=k.split(',').map(Number),px=x*T,py=y*T;
    ctx.fillStyle=on?'rgba(255,60,60,.55)':'rgba(255,60,60,.25)';ctx.fillRect(px+1,py+1,14,14);
    ctx.fillStyle='#ffd23f';for(let i=3;i<13;i++){ctx.fillRect(px+i,py+i,1,1);ctx.fillRect(px+15-i,py+i,1,1);}}
  ctx.fillStyle='rgba(20,10,5,.85)';
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(G.baseHard[y][x]&&!nh.has(x+','+y)){const px=x*T,py=y*T;ctx.fillRect(px+4,py+3,1,4);ctx.fillRect(px+5,py+6,3,1);ctx.fillRect(px+8,py+7,1,4);ctx.fillRect(px+11,py+4,1,3);}
}
/* ---------- Horta: abóboras brotam do chão ---------- */
const SPROUT_GAP=3.5,SPROUT_WARN=1.2,SPROUT_RISE=0.35,SPROUT_MAX=70,SPROUT_ITEMS=['bomb','fire','speed'];
function sproutFree(x,y){return inner(x,y)&&G.grid[y][x]===0&&!bombAt(x,y)&&!G.pu[y][x]&&!(G.fl[y][x]>0)&&!G.sprouts.some(s=>s.x===x&&s.y===y);}
function sproutTick(dt){
  useLevel(0);G.sproutT-=dt;
  if(G.sproutT<=0&&!G.sudden){
    G.sproutT=SPROUT_GAP;
    let soft=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(G.grid[y][x]===2)soft++;
    for(let n=0;n<2&&soft+G.sprouts.length<SPROUT_MAX;n++)
      for(let tries=0;tries<30;tries++){const x=1+((Math.random()*(W-2))|0),y=1+((Math.random()*(H-2))|0);if(sproutFree(x,y)){G.sprouts.push({x,y,t:SPROUT_WARN});break;}}
  }
  for(const s of G.sprouts){
    s.t-=dt;if(s.t>0)continue;
    if(G.grid[s.y][s.x]===0&&!bombAt(s.x,s.y)&&!G.pu[s.y][s.x]){ // brota; quem estiver na casa fica em cima (onTop)
      G.grid[s.y][s.x]=2;G.riseT[s.y][s.x]=G.clock;if(Math.random()<0.2)G.hid[s.y][s.x]=SPROUT_ITEMS[(Math.random()*3)|0];
      for(const p of G.players)if(p.alive&&(p.z|0)===0&&rx(p)===s.x&&ry(p)===s.y)p.next=null;
      snd('lift');
    }
  }
  G.sprouts=G.sprouts.filter(s=>s.t>0);
}
/* Aviso: a terra treme e racha onde a abóbora vai brotar, e um broto cresce */
function drawSprouts(){
  for(const s of G.sprouts){
    const px=s.x*T,py=s.y*T,k=1-s.t/SPROUT_WARN,j=Math.floor(G.clock*20)%2;
    ctx.fillStyle='rgba(40,22,10,.55)';ctx.fillRect(px+3,py+9+j,10,4);
    ctx.fillStyle='#2a1a0c';ctx.fillRect(px+5,py+8,1,3);ctx.fillRect(px+8,py+7+j,2,1);ctx.fillRect(px+11,py+9,1,2);
    const h=Math.round(2+k*4);ctx.fillStyle='#72dd8f';ctx.fillRect(px+7,py+11-h,2,h);ctx.fillRect(px+5,py+10-h,2,1);ctx.fillRect(px+9,py+9-h,2,1);
  }
}
function popBubble(p){p.bubble=false;p.shield=1;const i=p.got.lastIndexOf('shield');if(i>=0)p.got.splice(i,1);fxPush({type:'tp',x:rx(p),y:ry(p),t:0.4});snd('bounce');}
/* ---------- Cemitério: esqueletos ----------
   As criptas soltam um esqueleto a cada SKEL_GAP s enquanto houver menos de SKEL_MAX vivos (a porta brilha SKEL_WARN s antes).
   Ele sobe do chão (inofensivo nesse tempo), anda de casa em casa a SKEL_SPEED (bem mais lento que o jogador) e
   vaga a esmo até alguém visível chegar a SKEL_SEE casas: então persegue pelo caminho mais curto, até a pessoa passar
   de SKEL_LOSE casas. Encostou num jogador, elimina. Fogo na casa (ou bloco caindo nela) desmancha o esqueleto.
   Bombas e blocos bloqueiam o caminho dele. */
const SKEL_MAX=2,SKEL_FIRST=7,SKEL_GAP=9,SKEL_WARN=1.5,SKEL_RISE=0.9,SKEL_SPEED=1.7,SKEL_SEE=3,SKEL_LOSE=4.5,SKEL_HIT=0.6;
const vecDir=(dx,dy)=>dx>0?'right':dx<0?'left':dy>0?'down':'up';
function skelOpen(x,y,me){return inner(x,y)&&G.grid[y][x]===0&&!G.L.pit[y][x]&&!bombAt(x,y)&&!G.skels.some(s=>s!==me&&((s.nx===x&&s.ny===y)||(s.cx===x&&s.cy===y)));}
function skelPrey(s){
  const ok=p=>p.alive&&(p.z|0)===0&&!(p.shade>0);
  if(s.prey&&ok(s.prey)&&Math.hypot(s.prey.x-s.x,s.prey.y-s.y)<=SKEL_LOSE)return s.prey;
  let best=null,bd=SKEL_SEE+0.01;
  for(const p of G.players)if(ok(p)){const d=Math.hypot(p.x-s.x,p.y-s.y);if(d<bd){bd=d;best=p;}}
  return s.prey=best;
}
/* Primeira casa do caminho mais curto até (tx,ty), ou null se não houver caminho */
function skelPath(s,tx,ty){
  const prev=new Map([[s.cx+','+s.cy,null]]),q=[[s.cx,s.cy]];
  while(q.length&&prev.size<120){
    const [x,y]=q.shift();
    if(x===tx&&y===ty){let k=x+','+y,c=[x,y];while(prev.get(k)&&prev.get(k).join()!==s.cx+','+s.cy){c=prev.get(k);k=c.join();}return c[0]===s.cx&&c[1]===s.cy?null:c;}
    for(const [dx,dy] of DIRS){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(prev.has(k)||!skelOpen(nx,ny,s))continue;prev.set(k,[x,y]);q.push([nx,ny]);}
  }
  return null;
}
function skelChoose(s){
  const prey=skelPrey(s);s.chase=!!prey;
  if(prey){const st=skelPath(s,rx(prey),ry(prey));if(st){s.nx=st[0];s.ny=st[1];return;}}
  const opts=DIRS.filter(([dx,dy])=>skelOpen(s.cx+dx,s.cy+dy,s));
  if(!opts.length)return;
  const fwd=opts.find(o=>o[2]===s.dir),side=opts.filter(o=>o[2]!==OPP[s.dir]);
  const o=fwd&&Math.random()<0.7?fwd:side.length?side[(Math.random()*side.length)|0]:opts[0];
  s.nx=s.cx+o[0];s.ny=s.cy+o[1];
}
function skelMove(s,dt){
  let left=SKEL_SPEED*dt;
  for(let k=0;k<3&&left>0;k++){
    if(s.nx===s.cx&&s.ny===s.cy){skelChoose(s);if(s.nx===s.cx&&s.ny===s.cy){s.wait=0.3;return;}s.dir=vecDir(s.nx-s.cx,s.ny-s.cy);}
    if(G.grid[s.ny][s.nx]!==0||bombAt(s.nx,s.ny)){const ox=s.cx,oy=s.cy;s.cx=s.nx;s.cy=s.ny;s.nx=ox;s.ny=oy;s.dir=OPP[s.dir];} // a casa da frente fechou: volta
    const dx=s.nx-s.x,dy=s.ny-s.y,d=Math.abs(dx)+Math.abs(dy);
    if(d<=left){s.x=s.nx;s.y=s.ny;s.cx=s.nx;s.cy=s.ny;left-=d;}
    else{s.x+=Math.sign(dx)*left;s.y+=Math.sign(dy)*left;left=0;}
  }
}
function skelSpawn(){
  const C=G.M.crypts;
  for(let n=0;n<C.length;n++){
    const [x,y]=C[(G.skelNext+n)%C.length],door=[[0,1],[1,0],[-1,0],[0,-1]].map(([dx,dy])=>[x+dx,y+dy]).find(([a,b])=>skelOpen(a,b,null)&&!(G.fl[b][a]>0));
    if(!door)continue;
    G.skelNext=(G.skelNext+n+1)%C.length;
    G.skels.push({id:++G.skelId,x:door[0],y:door[1],cx:door[0],cy:door[1],nx:door[0],ny:door[1],dir:'down',rise:SKEL_RISE,wait:0,anim:0,chase:false,prey:null});
    snd('crush');return true;
  }
  return false;
}
function skelTick(dt){
  useLevel(0);
  for(const s of G.skels){
    s.anim+=dt;
    if(s.rise>0)s.rise-=dt;else if(s.wait>0)s.wait-=dt;else skelMove(s,dt);
    const tx=Math.round(s.x),ty=Math.round(s.y);
    if(G.fl[ty][tx]>0||G.grid[ty][tx]===1){s.dead=true;fxPush({type:'bones',x:s.x,y:s.y,t:0.6});snd('crush');continue;} // fogo desmancha
    if(s.rise>0)continue;
    for(const p of G.players){
      if(!p.alive||p.jump||(p.z|0)!==0||p.shield>0||Math.hypot(p.x-s.x,p.y-s.y)>=SKEL_HIT)continue;
      if(p.bubble){popBubble(p);continue;}
      kill(p,null,'skel');
    }
  }
  G.skels=G.skels.filter(s=>!s.dead);
  G.skelWarn=-1;
  if(G.sudden)return;
  if(G.skels.length>=SKEL_MAX){G.skelT=Math.max(G.skelT,SKEL_GAP*0.6);return;} // cheio: depois de um cair, o próximo ainda demora
  G.skelT-=dt;
  if(G.skelT<=SKEL_WARN)G.skelWarn=G.skelNext%G.M.crypts.length;
  if(G.skelT<=0)G.skelT=skelSpawn()?SKEL_GAP:1;
}
const SKEL=[0,1,2,3].map(i=>mk(16,16,g=>{
  const w='#ece6d2',sh='#b3ab94',e='#1a1020',hunt=i>1,f=i%2;
  P(g,4,1,w,8,6);P(g,3,2,w,10,4);P(g,5,7,w,6,2);P(g,4,6,sh,8,1);P(g,3,5,sh,1,1);P(g,12,5,sh,1,1);
  P(g,5,3,e,2,2);P(g,9,3,e,2,2);if(hunt){P(g,5,3,'#ff5b69');P(g,9,3,'#ff5b69');}
  P(g,7,5,e,2,1);P(g,6,8,e);P(g,8,8,e);P(g,10,8,e);
  P(g,7,9,w,2,4);P(g,5,10,w,6,1);P(g,5,12,w,6,1);P(g,5,13,w,6,1);P(g,5,11,sh,1,1);P(g,10,11,sh,1,1);
  if(hunt){P(g,1,9+f,w,4,1);P(g,11,10-f,w,4,1);}else{P(g,3,10,w,1,3);P(g,12,10,w,1,3);P(g,f?2:3,13,w,1,1);P(g,f?12:13,13,w,1,1);}
  if(f){P(g,5,14,w,1,2);P(g,10,14,w,1,2);}else{P(g,6,14,w,1,2);P(g,9,14,w,1,2);}
  rim(g,'#0b0810');
}));
function drawSkels(){
  const C=G.M.crypts||[];
  if(G.skelWarn>=0&&C[G.skelWarn]&&Math.floor(G.clock*8)%2){const [x,y]=C[G.skelWarn];ctx.fillStyle='rgba(190,130,255,.8)';ctx.fillRect(x*T+6,y*T+9,4,6);ctx.fillRect(x*T+7,y*T+8,2,1);}
  for(const s of G.skels){
    const img=SKEL[(s.chase?2:0)+(s.rise>0?0:Math.floor(s.anim*6)%2)],px=Math.round(s.x*T),py=Math.round(s.y*T)-2;
    if(s.rise>0){
      const h=Math.max(1,Math.round(16*(1-s.rise/SKEL_RISE)));ctx.drawImage(img,0,0,16,h,px,py+18-h,16,h);
      ctx.fillStyle='#3a2c1e';ctx.fillRect(px+2,py+15,12,3);ctx.fillStyle='#4a3826';ctx.fillRect(px+3+(Math.floor(G.clock*12)%2),py+14,3,1);ctx.fillRect(px+10,py+14,2,1);
    }else{ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(px+4,py+16,8,2);ctx.drawImage(img,px,py);}
  }
}
/* Lados ainda na partida: cada time conta como um; sem times, cada jogador */
const sides=list=>new Set(list.map(p=>p.team!=null?'t'+p.team:'p'+p.id)).size;
/* Fábrica: 4 portais em 2 pares de cores; a cada 15 s os pares mudam (3 combinações possíveis) */
const PAIRS=[[0,1,2,3],[0,2,1,3],[0,3,1,2]],PAIR_COL=['#38e1d6','#ff6fd1'],PAIR_T=15;
function buildPads(){
  const P4=G.portals;G.pads=[];if(P4.length<4)return;
  const o=PAIRS[G.pair];
  [[o[0],o[1]],[o[2],o[3]]].forEach(([a,b],k)=>{G.pads.push({x:P4[a][0],y:P4[a][1],to:P4[b],col:PAIR_COL[k]},{x:P4[b][0],y:P4[b][1],to:P4[a],col:PAIR_COL[k]});});
}
/* Esteiras: andam BELT_SPEED casas/s e invertem a cada BELT_FLIP s */
const BELT_SPEED=1.6,BELT_FLIP=30;
function beltDir(x,y){const L=G.L;if(!L.beltF||!inner(x,y))return null;return G.beltRev?L.beltB[y][x]:L.beltF[y][x];}
/* Esteira e onda levam o boneco junto (drift), mas nunca prendem: quem anda para o lado
   não é levado naquele quadro, então sai da esteira ou atravessa a onda (d = direção em que anda) */
const perpTo=(a,b)=>!!a&&!!b&&(DIRV[a][0]===0)!==(DIRV[b][0]===0);
function waveOn(p){
  if(!G.waves.length||(p.z|0)!==0)return null;
  for(const w of G.waves){
    const l=G.lanes[w.l],along=(p.x-l.x0)*l.dx+(p.y-l.y0)*l.dy,perp=Math.abs(l.dx?p.y-l.y0:p.x-l.x0);
    if(perp<0.55&&Math.abs(along-w.c)<0.65)return waveXY(w).d;
  }
  return null;
}
const WAVE_DRIFT=2.4,WAVE_SLOW=0.55;
const flowSlow=p=>waveOn(p)?WAVE_SLOW:1; // dentro da onda anda mais devagar
function flowStep(p,dt,d){
  if(p.jump||(p.z|0)!==0)return false;
  useLevel(0);
  const bd=G.M.belts?beltDir(rx(p),ry(p)):null,wd=waveOn(p);
  let moved=false;
  if(bd&&!perpTo(d,bd)){const [dx,dy]=DIRV[bd];move(p,dx,dy,BELT_SPEED*dt);moved=true;}
  if(wd&&!perpTo(d,wd)){const [dx,dy]=DIRV[wd];move(p,dx,dy,WAVE_DRIFT*dt);moved=true;}
  return moved;
}
function beltBombs(dt){
  for(const b of G.bombs){
    if(b.dead||b.fly||b.held||b.slide||(b.z|0)!==0){if(b)b.beltT=0;continue;}
    const d=beltDir(b.x,b.y);if(!d){b.beltT=0;continue;}
    b.beltT=(b.beltT||0)+dt;if(b.beltT<1/BELT_SPEED)continue;b.beltT=0;
    const [dx,dy]=DIRV[d],nx=b.x+dx,ny=b.y+dy;
    if(inner(nx,ny)&&G.grid[ny][nx]===0&&!bombAt(nx,ny)&&!playerAt(nx,ny)&&!G.L.pit[ny][nx]){b.x=nx;b.y=ny;}
  }
}
const bombAt=(x,y)=>G.bombs.find(b=>!b.dead&&!b.fly&&!b.held&&!b.air&&(b.z|0)===G.zIdx&&b.x===x&&b.y===y);
const playerAt=(x,y)=>G.players.find(p=>p.alive&&!p.jump&&(p.z|0)===G.zIdx&&Math.round(p.x)===x&&Math.round(p.y)===y);
const rx=p=>Math.round(p.x), ry=p=>Math.round(p.y);

/* Alturas: só anda (e a explosão só passa) entre casas do mesmo andar ou pelo eixo de uma rampa */
function canStep(ax,ay,bx,by){
  const L=G.L,ra=L.ramp[ay][ax],rb=L.ramp[by][bx],dx=bx-ax,dy=by-ay;
  if(ra){const [hx,hy]=DIRV[ra];if(dx===hx&&dy===hy)return !rb&&L.hi[by][bx]===1;if(dx===-hx&&dy===-hy)return !rb&&L.hi[by][bx]===0;return false;}
  if(rb){const [hx,hy]=DIRV[rb];if(dx===hx&&dy===hy)return L.hi[ay][ax]===0;if(dx===-hx&&dy===-hy)return L.hi[ay][ax]===1;return false;}
  return L.hi[ay][ax]===L.hi[by][bx];
}
/* Pula-Pula: quem está em cima de um bloco quebrável anda por cima de outros blocos quebráveis ou desce para o chão (nunca sobe em paredes) */
/* Dá para ficar em cima de blocos quebráveis no Pula-Pula (trampolins) e na Horta (abóboras que brotam) */
const tops=()=>!!(G.M.tramps||G.M.sprout);
const onTop=(x,y)=>tops()&&inner(x,y)&&G.grid[y][x]===2; // só blocos quebráveis; paredes nunca
function blocked(p,fx,fy,x,y){
  if(x<0||y<0||x>=W||y>=H)return true;
  if(onTop(fx,fy))return !inner(x,y)||G.grid[y][x]===1||!!bombAt(x,y);
  const v=G.grid[y][x];if(v===1)return true;if(v===2&&!(p.ghost>0))return true;
  if(!canStep(fx,fy,x,y))return true;
  return !!bombAt(x,y);
}
function onIce(p){return G.L.ice[ry(p)][rx(p)];}
function move(p,dx,dy,dist){
  const cx=rx(p),cy=ry(p);
  if(dx){
    const off=p.y-cy;
    if(Math.abs(off)>0.02){
      let target=cy;
      if(blocked(p,cx,cy,cx+dx,cy)){const alt=cy+Math.sign(off);if(!blocked(p,cx,alt,cx+dx,alt)&&!blocked(p,cx,cy,cx,alt))target=alt;}
      const d=target-p.y;p.y+=Math.sign(d)*Math.min(dist,Math.abs(d));return;
    }
    p.y=cy;let nx=p.x+dx*dist;
    if(blocked(p,cx,cy,cx+dx,cy))nx=dx>0?Math.min(nx,Math.max(p.x,cx)):Math.max(nx,Math.min(p.x,cx));
    p.x=nx;
  }else{
    const off=p.x-cx;
    if(Math.abs(off)>0.02){
      let target=cx;
      if(blocked(p,cx,cy,cx,cy+dy)){const alt=cx+Math.sign(off);if(!blocked(p,alt,cy,alt,cy+dy)&&!blocked(p,cx,cy,alt,cy))target=alt;}
      const d=target-p.x;p.x+=Math.sign(d)*Math.min(dist,Math.abs(d));return;
    }
    p.x=cx;let ny=p.y+dy*dist;
    if(blocked(p,cx,cy,cx,cy+dy))ny=dy>0?Math.min(ny,Math.max(p.y,cy)):Math.max(ny,Math.min(p.y,cy));
    p.y=ny;
  }
}
/* Movimento livre (só na Colheita, sem paredes internas): o boneco anda para onde aponta, inclusive na diagonal
   (a 1/√2 em cada eixo), sem se prender às linhas da grade. O corpo é um quadrado de 0,72 casa: não entra em casa
   bloqueada (fardo, bomba) nem corta quina, mas sempre pode sair de uma casa em que já está (a própria bomba).
   Se travar, desliza no eixo livre; andando reto rente a um bloco, escorrega para o lado livre (quina macia) */
const BODY_R=0.36;
function moveOpen(p,vx,vy,dist){
  const k=dist/Math.hypot(vx,vy),cx=rx(p),cy=ry(p);
  const over=(x,y)=>{const s=new Set();for(const ox of [-BODY_R,BODY_R])for(const oy of [-BODY_R,BODY_R])s.add(Math.round(x+ox)+','+Math.round(y+oy));return s;};
  const now=over(p.x,p.y);
  const ok=(x,y)=>{for(const t of over(x,y)){if(now.has(t))continue;const [tx,ty]=t.split(',').map(Number);if(blocked(p,cx,cy,tx,ty))return false;}return true;};
  const nx=p.x+vx*k,ny=p.y+vy*k;
  if(ok(nx,ny)){p.x=nx;p.y=ny;return;}
  if(vx&&ok(nx,p.y)){p.x=nx;return;}
  if(vy&&ok(p.x,ny)){p.y=ny;return;}
  if(vx&&vy)return;
  const side=vx?'y':'x',off=p[side]-Math.round(p[side]);if(Math.abs(off)<1e-3)return;
  const st=-Math.sign(off)*Math.min(Math.abs(off),dist);
  if(side==='y'?ok(p.x,p.y+st):ok(p.x+st,p.y))p[side]+=st;
}
/* Pulo: avança devagar no começo e no fim (decola e aterrissa), com o arco de altura em seno */
const jumpEase=f=>f*f*(3-2*f);
/* Emote: balão sobre a cabeça; espera 1,5 s entre um e outro (anti-spam) */
function setEmote(p,id){if(!p||!(id>=0&&id<EMOTES.length)||p.emCd>0)return false;p.emote={id,t:2.2};p.emCd=1.5;return true;}
const canAct=p=>p.alive&&p.stun<=0&&!p.jump&&G.start<=0;
const GHOST_SPEED=5,GHOST_AIM=0.16,GHOST_CD=1.2,GHOST_RANGE=2;
