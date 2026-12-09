/* ---------- IA ---------- */
function markDanger(D,x,y,r,wave,t,pierce){for(const [tx,ty] of blastTiles(x,y,r,wave,pierce))if(t<D[ty][tx])D[ty][tx]=t;}
function danger(extra,aware){
  const D=grid2(Infinity),z=G.zIdx,hz=aware||Infinity;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(G.fl[y][x]>0)D[y][x]=0;
  // bomba remota pode explodir a qualquer momento: a IA a trata como prestes a explodir
  for(const b of G.bombs){if(b.dead||b.held||(b.z|0)!==z)continue;const t=b.remote?Math.min(b.t,1):b.t;if(t<=hz)markDanger(D,b.x,b.y,power(b),b.wave,t,b.pierce);} // CPU fácil só enxerga a bomba perto de explodir
  if(z===0){
    for(const v of G.vents)if(v.t<2.4)markDanger(D,v.x,v.y,2,false,v.t);
    for(const s of G.saws)for(let k=0;k<=14;k++){const p=sawXY(s,fold(s,s.u+s.sp*k*0.1)),tk=k*0.1;for(const [x,y] of [[Math.floor(p.x),Math.floor(p.y)],[Math.ceil(p.x),Math.ceil(p.y)]])if(tk<D[y][x])D[y][x]=tk;}
  }
  if(z===0&&G.skels)for(const s of G.skels)for(const [x,y] of [[Math.round(s.x),Math.round(s.y)],[s.nx,s.ny]]){ // esqueleto e as casas em volta
    D[y][x]=0;for(const [dx,dy] of DIRS){const ax=x+dx,ay=y+dy;if(inner(ax,ay)&&0.4<D[ay][ax])D[ay][ax]=0.4;}
  }
  if(G.sudden)for(let k=0;k<10;k++){const c=SPIRAL[G.sdIdx+k];if(c&&k*SD_STEP<D[c[1]][c[0]])D[c[1]][c[0]]=k*SD_STEP;}
  if(extra)markDanger(D,extra.x,extra.y,extra.r,extra.wave,extra.t,extra.pierce);
  return D;
}
function aiPass(p,fx,fy,x,y){
  if(!inner(x,y))return false;
  if(onTop(fx,fy))return G.grid[y][x]!==1&&!bombAt(x,y)&&!(G.fl[y][x]>0);
  const v=G.grid[y][x];if(v===1)return false;if(v===2&&!(p.ghost>0.6))return false;
  if(G.L.pit[y][x]||bombAt(x,y)||G.fl[y][x]>0)return false;
  return canStep(fx,fy,x,y);
}
function bfs(p,sx,sy,D,goal,avoid,maxD){
  const seen=new Uint8Array(W*H),prev=new Int16Array(W*H).fill(-1),dist=new Int16Array(W*H);
  const s=sx+sy*W,q=[s];seen[s]=1;let h=0;const sp=p.speed;
  while(h<q.length){
    const i=q[h++],x=i%W,y=(i/W)|0;
    if(i!==s&&goal(x,y)){const path=[];let c=i;while(c!==s){path.unshift({x:c%W,y:(c/W)|0});c=prev[c];}return path;}
    if(dist[i]>=(maxD||14))continue;
    for(const [dx,dy] of DIRS.slice().sort(()=>Math.random()-0.5)){
      const nx=x+dx,ny=y+dy,j=nx+ny*W;
      if(nx<0||ny<0||nx>=W||ny>=H||seen[j]||!aiPass(p,x,y,nx,ny))continue;
      const arrive=(dist[i]+1)/sp;
      if(avoid){if(D[ny][nx]!==Infinity)continue;}
      else if(D[ny][nx]<arrive+0.9/sp+0.1)continue;
      seen[j]=1;prev[j]=i;dist[j]=dist[i]+1;q.push(j);
    }
  }
  return null;
}
const adjSoft=(x,y)=>DIRS.some(([dx,dy])=>G.grid[y+dy]&&G.grid[y+dy][x+dx]===2);
/* Inimigo ao alcance de uma bomba posta em (x,y). Quem está invisível (Sombra) não é visto */
function threat(p,x,y){return blastTiles(x,y,p.wave?Math.min(5,p.range):p.range,p.wave,p.pierce).some(([tx,ty])=>{const e=playerAt(tx,ty);return e&&e!==p&&!(e.shade>0)&&!mates(p,e)||(p.z|0)===0&&G.skels&&G.skels.some(s=>s.rise<=0&&Math.round(s.x)===tx&&Math.round(s.y)===ty);});}
function dirTo(a,b){return b.x>a.x?'right':b.x<a.x?'left':b.y>a.y?'down':'up';}
/* Tempo de "pensar" da CPU: 0 no Difícil; ~0,5 s no Médio; ~1 s no Fácil, sempre variando um pouco */
const lvOf=p=>CPU_LEVELS[p.ai]||CPU_LEVELS.hard;
function thinkDelay(p){return lvOf(p).think*(0.6+Math.random()*0.8);}
const aiAb=p=>Math.random()<lvOf(p).ab; // a CPU usa (ou não) a habilidade quando daria
function aiDecide(p){
  const x=rx(p),y=ry(p);
  if(Math.abs(p.x-x)>0.05||Math.abs(p.y-y)>0.05){p.next={x,y};return;}
  p.x=x;p.y=y;
  const LV=lvOf(p),D=danger(null,LV.aware),slowAi=LV.think>0;
  if(D[y][x]<Infinity){
    // CPU mais lenta demora para perceber um perigo novo
    if(slowAi){
      if(!p.alarm){p.alarm=true;p.reactAt=G.clock+thinkDelay(p);}
      if(G.clock<p.reactAt){p.next=null;p.wait=Math.min(0.15,p.reactAt-G.clock);return;}
    }
    if(p.cd<=0&&aiAb(p)){
      if(p.char==='porter'){const q=porterTarget(p);if(q&&D[ry(q)][rx(q)]===Infinity&&!mates(p,q)&&useAbility(p))return;} // troca com alguém em lugar seguro
      if(p.char==='muralha')for(const [dx,dy,dn] of DIRS){ // fecha com um bloco o lado de onde vem a explosão
        let b=null;for(let i=2;i<=4;i++){const bx=x+dx*i,by=y+dy*i;if(!inner(bx,by)||G.grid[by][bx]!==0)break;if((b=bombAt(bx,by)))break;}
        if(b){p.dir=dn;if(useAbility(p))break;}
      }
    }
    let path=bfs(p,x,y,D,(tx,ty)=>D[ty][tx]===Infinity,false);
    // pânico: às vezes foge para qualquer casa vizinha em vez da rota certa
    if(path&&Math.random()<LV.panic){const opts=DIRS.filter(([dx,dy])=>aiPass(p,x,y,x+dx,y+dy));if(opts.length){const [dx,dy]=opts[(Math.random()*opts.length)|0];path=[{x:x+dx,y:y+dy}];}}
    if(path){
      p.next=path[0];p.dir=dirTo(p,path[0]);
      if(p.char==='faisca'&&p.cd<=0&&D[y][x]<1.1&&aiAb(p)){useAbility(p);p.next=null;}
      return;
    }
    if(p.hasJump&&p.jumpCd<=0){for(const [,,dn] of DIRS){const t=jumpTarget(p,dn);if(t&&D[t.y][t.x]===Infinity){p.dir=dn;doJump(p);return;}}}
    if(p.cd<=0&&aiAb(p)){
      if(p.char==='rocha'){useAbility(p);p.next=null;return;}
      if(p.char==='vulto'){useAbility(p);path=bfs(p,x,y,D,(tx,ty)=>D[ty][tx]===Infinity&&G.grid[ty][tx]===0,false);if(path){p.next=path[0];p.dir=dirTo(p,path[0]);}return;}
      if(p.char==='brisa'){for(const [dx,dy,dn] of DIRS){if(bombAt(x+dx,y+dy)||bombAt(x,y)){p.dir=dn;useAbility(p);break;}}}
    }
    p.next=null;return;
  }
  p.alarm=false;
  // Detonador: explode a bomba mais antiga quando a CPU está fora do alcance dela
  if(p.remote){
    const b=G.bombs.find(b=>b.owner===p&&b.remote&&!b.dead&&!b.held&&!b.fly&&(b.z|0)===G.zIdx);
    if(b){const age=REMOTE_MAX-b.t,tiles=blastTiles(b.x,b.y,power(b),b.wave,b.pierce);
      if(age>1.2&&!tiles.some(([tx,ty])=>tx===x&&ty===y)&&(age>3.5||tiles.some(([tx,ty])=>{const e=playerAt(tx,ty);return e&&e!==p;})))detonate(p);}
  }
  // Pulsar: choca quem estiver em linha reta a até 2 casas
  if(p.cd<=0&&!aiAb(p)){} // nesta decisão a CPU não usa habilidade
  else if(p.char==='marrao'&&p.cd<=0){for(const [dx,dy,dn] of DIRS){const q=playerAt(x+dx,y+dy);if(q&&q!==p&&!(q.shade>0)&&!mates(p,q)){p.dir=dn;useAbility(p);break;}}}
  else if(p.char==='miragem'&&p.cd<=0&&G.players.some(q=>q!==p&&q.alive&&Math.abs(rx(q)-x)+Math.abs(ry(q)-y)<=4)&&Math.random()<0.3)useAbility(p);
  else if(p.char==='eco'&&p.cd<=0&&p.bombCd<=0){
    for(const [dx,dy,dn] of DIRS){
      const a=[x+dx,y+dy],b2=[x+2*dx,y+2*dy];
      if(!inner(a[0],a[1])||G.grid[a[1]][a[0]]!==0||bombAt(a[0],a[1]))continue;
      if(!threat(p,a[0],a[1])&&!(inner(b2[0],b2[1])&&G.grid[b2[1]][b2[0]]===0&&threat(p,b2[0],b2[1])))continue;
      const r=p.wave?Math.min(5,p.range):p.range,D2=danger({x:a[0],y:a[1],r,wave:p.wave,pierce:p.pierce,t:FUSE});
      if(inner(b2[0],b2[1]))markDanger(D2,b2[0],b2[1],r,p.wave,FUSE,p.pierce);
      const esc=bfs(p,x,y,D2,(tx,ty)=>D2[ty][tx]===Infinity,false,6);
      if(esc&&esc.length<=5){p.dir=dn;if(useAbility(p)){p.bombCd=0.8;p.next=esc[0];p.dir=dirTo(p,esc[0]);return;}}
    }
  }
  else if(p.char==='pulsar'&&p.cd<=0){for(const [,,dn] of DIRS){const s=shockTarget(p,dn);if(s.hit&&!(s.hit.shade>0)&&!mates(p,s.hit)){p.dir=dn;useAbility(p);break;}}}
  // Avesso: a CPU fica confusa e às vezes anda para um lado qualquer
  if(p.rev>0&&Math.random()<0.4){const path=bfs(p,x,y,D,()=>Math.random()<0.3,true,2);if(path){p.next=path[0];p.dir=dirTo(p,path[0]);return;}}
  if(p.huntT===undefined||G.clock>p.huntT){p.huntT=G.clock+2;p.hunting=Math.random()<LV.hunt;} // de tempo em tempo decide se vai caçar jogadores
  const want=(adjSoft(x,y)||(p.hunting&&threat(p,x,y)))&&p.bombCd<=0&&p.active<p.maxBombs;
  if(!want)p.planAt=0;
  else{
    if(slowAi&&!p.planAt)p.planAt=G.clock+(Math.random()<0.55?thinkDelay(p):0.01); // só algumas decisões demoram
    if(!slowAi||G.clock>=p.planAt){
      const D2=danger({x,y,r:p.wave?Math.min(5,p.range):p.range,wave:p.wave,pierce:p.pierce,t:p.remote?1:FUSE});
      let esc=bfs(p,x,y,D2,(tx,ty)=>D2[ty][tx]===Infinity,false,6);
      const reckless=!esc&&Math.random()>LV.safe; // CPU distraída põe bomba sem conferir a fuga
      if(reckless){const o=DIRS.find(([dx,dy])=>aiPass(p,x,y,x+dx,y+dy));esc=o?[{x:x+o[0],y:y+o[1]}]:null;}
      if(esc&&(esc.length<=5||reckless)&&placeBomb(p)){p.planAt=0;p.bombCd=0.4+Math.random()*1.1+LV.gap;p.next=esc[0];p.dir=dirTo(p,esc[0]);return;}
    }else{p.next=null;p.wait=Math.min(0.15,p.planAt-G.clock);return;}
  }
  if(p.punch&&Math.random()<0.3*LV.ab){for(const [dx,dy,dn] of DIRS){const b=bombAt(x+dx,y+dy);if(b&&b.owner===p){p.dir=dn;action(p);break;}}}
  if(p.char==='brisa'&&p.cd<=0&&Math.random()<0.35*LV.ab){for(const [dx,dy,dn] of DIRS){const b=bombAt(x+dx,y+dy);if(b&&b.owner!==p){p.dir=dn;useAbility(p);break;}}}
  // pausas curtas e ocasionais para pensar (Médio e Fácil), sem travar a CPU
  const far=p.blind>0?BLIND_R:0; // com Breu, a CPU só procura alvos perto
  let path=Math.random()<LV.items?bfs(p,x,y,D,(tx,ty)=>!!G.pu[ty][tx]&&G.puT[ty][tx]<=G.clock&&!ITEMS[G.pu[ty][tx]].bad,true,far||Math.min(8,LV.chase)):null;
  if(!path)path=bfs(p,x,y,D,(tx,ty)=>(adjSoft(tx,ty)&&Math.random()<0.8)||(p.hunting&&threat(p,tx,ty)),true,far||LV.chase);
  if(!path&&p.char==='vulto'&&p.cd<=0&&Math.random()<0.2*LV.ab)useAbility(p);
  if(!path)path=bfs(p,x,y,D,()=>Math.random()<0.15,true,5);
  if(path){p.next=path[0];p.dir=dirTo(p,path[0]);}else{p.next=null;p.wait=0.25;}
}
function aiUpdate(p,dt){
  if(p.stun>0||p.jump){p.moving=false;return;}
  const sp=p.speed*lvOf(p).speed*(onIce(p)?1.6:1)*flowSlow(p)*dt;
  if(p.next){
    const n=p.next,cx=rx(p),cy=ry(p);
    if((n.x!==cx||n.y!==cy)&&!aiPass(p,cx,cy,n.x,n.y)){p.next=null;p.wait=0.1;return;}
    const dx=n.x-p.x,dy=n.y-p.y,d=Math.hypot(dx,dy);
    p.moving=true;
    if(d<=sp){p.x=n.x;p.y=n.y;p.next=null;aiDecide(p);}
    else{p.x+=dx/d*sp;p.y+=dy/d*sp;}
  }else{
    p.moving=false;p.wait-=dt;
    if(p.wait<=0){p.wait=0.12;aiDecide(p);}
  }
}
