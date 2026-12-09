/* ---------- Bombas ---------- */
function power(b){const m=b.lv===3?4:b.lv===2?2:1;return b.wave?Math.min(7,Math.min(5,b.range)*m):Math.min(12,b.range*m);}
/* (tx,ty): casa informada pelo convidado online, aceita só se for a casa dele ou vizinha */
/* Bomba que sai da arena devolve a vaga ao dono (cópias do Eco não ocupam vaga) */
function release(b){if(b.owner&&!b.copy)b.owner.active=Math.max(0,b.owner.active-1);}
function placeBomb(p,tx,ty){
  if(!canAct(p)||p.carry||p.lockT>0)return false; // Trava: sem bombas por alguns segundos
  let x=rx(p),y=ry(p);
  if(tx!==undefined&&Math.abs(tx-x)+Math.abs(ty-y)<=1&&inner(tx,ty)&&canStep(x,y,tx,ty)){x=tx;y=ty;}
  if(p.active>=p.maxBombs||bombAt(x,y)||G.grid[y][x]!==0||G.L.pit[y][x])return false;
  G.bombs.push({x,y,z:p.z|0,t:p.remote?REMOTE_MAX:FUSE,remote:p.remote,owner:p,range:p.range,wave:p.wave,pierce:p.pierce,lv:1,charge:0,slide:null,st:0,dead:false,fly:null,held:null});
  p.active++;snd('place');return true;
}
/* Detonador: explode a bomba remota mais antiga do jogador (ordem em que foram colocadas) */
function detonate(p){
  if(!p.remote||!canAct(p))return false;
  const b=G.bombs.find(b=>b.owner===p&&b.remote&&!b.dead&&!b.held&&!b.fly);
  if(!b)return false;
  b.t=0;return true;
}
/* Casas atingidas: cruz (para em bloco, bomba ou desnível) ou círculo (Onda: espalha em volta, respeitando paredes e andares) */
/* pierce = bomba canhão: o fogo não para no primeiro bloco quebrável, segue até o fim do alcance */
function blastTiles(x,y,r,wave,pierce){
  const out=[[x,y]];
  if(!wave){
    for(const [dx,dy] of DIRS){
      let px=x,py=y;
      for(let i=1;i<=r;i++){
        const nx=px+dx,ny=py+dy;
        if(nx<0||ny<0||nx>=W||ny>=H||G.grid[ny][nx]===1||!canStep(px,py,nx,ny))break;
        out.push([nx,ny]);
        if((!pierce&&G.grid[ny][nx]===2)||bombAt(nx,ny))break;
        px=nx;py=ny;
      }
    }
    return out;
  }
  const seen=new Set([x+','+y]),q=[[x,y]],lim=(r+0.45)*(r+0.45);
  while(q.length){
    const [cx,cy]=q.shift();
    if((cx!==x||cy!==y)&&((!pierce&&G.grid[cy][cx]===2)||bombAt(cx,cy)))continue;
    for(const [dx,dy] of DIRS){
      const nx=cx+dx,ny=cy+dy,k=nx+','+ny;
      if(seen.has(k)||nx<0||ny<0||nx>=W||ny>=H||G.grid[ny][nx]===1)continue;
      if((nx-x)*(nx-x)+(ny-y)*(ny-y)>lim||!canStep(cx,cy,nx,ny))continue;
      seen.add(k);out.push([nx,ny]);q.push([nx,ny]);
    }
  }
  return out;
}
function setFlame(x,y,owner){G.fl[y][x]=FLAME_T;G.flO[y][x]=owner;}
function boom(first){
  useLevel(first.z|0);
  const q=[first],hit=new Set();let big=false;
  while(q.length){
    const b=q.shift();
    if(b.dead)continue;
    b.dead=true;release(b);
    if(b.lv>1)big=true;
    for(const [x,y] of blastTiles(b.x,b.y,power(b),b.wave,b.pierce)){
      setFlame(x,y,b.owner);hit.add(x+','+y);
      if(G.grid[y][x]===2){G.grid[y][x]=0;G.pending.push({x,y,t:FLAME_T});if(b.owner)b.owner.blocks++;continue;}
      const ob=bombAt(x,y);if(ob)q.push(ob);
      if(G.pu[y][x]&&G.puSafe[y][x]<=G.clock)G.pu[y][x]=null;
    }
  }
  G.shake=Math.min(big?0.6:0.35,G.shake+(big?0.4:0.2));snd(big?'bigboom':'boom');
  // ímã tocado pelo fogo gira no sentido horário (uma vez por explosão)
  if(G.zIdx===0)for(const m of G.mags)if(DIRS.some(([dx,dy])=>hit.has((m.x+dx)+','+(m.y+dy)))){m.d=CW[m.d];m.spin=0.25;snd('charge');}
}
const CW={up:'right',right:'down',down:'left',left:'up'};
/* Ímã puxa a primeira bomba na linha da frente (até um bloco), que desliza até encostar nele */
function magnets(){
  for(const m of G.mags){
    const [dx,dy]=DIRV[m.d];
    for(let i=1;;i++){
      const x=m.x+dx*i,y=m.y+dy*i;
      if(!inner(x,y)||G.grid[y][x]!==0)break;
      const b=bombAt(x,y);
      if(b){if(!b.slide&&i>1){b.slide=[-dx,-dy];b.step=KICK_STEP;b.st=0;b.left=0;}break;}
    }
  }
}
/* Correnteza: de tempo em tempo uma ondinha de 1 casa corre por cada caminho (lanes) e some no fim.
   Quem ela alcança é levado um pouco junto e anda mais devagar dentro dela, mas pode atravessá-la (flowStep) */
const WAVE_SPEED=4.5,WAVE_GAP=4.5;
function makeLane([x0,y0,x1,y1],i){return {x0,y0,dx:Math.sign(x1-x0),dy:Math.sign(y1-y0),len:Math.abs(x1-x0)+Math.abs(y1-y0),t:2+i*1.5};}
function waveXY(w){const l=G.lanes[w.l];return {x:l.x0+l.dx*w.c,y:l.y0+l.dy*w.c,d:l.dx>0?'right':l.dx<0?'left':l.dy>0?'down':'up'};}
function wavesStep(dt){
  G.lanes.forEach((l,i)=>{l.t-=dt;if(l.t<=0){l.t+=WAVE_GAP;G.waves.push({l:i,c:-0.5});}});
  for(const w of G.waves)w.c+=WAVE_SPEED*dt;
  G.waves=G.waves.filter(w=>w.c<=G.lanes[w.l].len+0.5);
  for(const w of G.waves){
    const l=G.lanes[w.l];
    for(const b of G.bombs){
      if(b.dead||b.fly||b.held||b.slide||(b.z|0)!==0)continue;
      const a=(b.x-l.x0)*l.dx+(b.y-l.y0)*l.dy,perp=l.dx?b.y-l.y0:b.x-l.x0;
      if(perp!==0||a<0||a>l.len||w.c+1<a||w.c>a)continue;
      const nx=b.x+l.dx,ny=b.y+l.dy;
      if(inner(nx,ny)&&G.grid[ny][nx]===0&&!bombAt(nx,ny)&&!playerAt(nx,ny)){b.x=nx;b.y=ny;if(G.L.pit[ny][nx])bombFall(b);}
    }
  }
}
/* Trampolim: lança o jogador 3 casas à frente (ou menos, se cairia numa parede, bomba ou fora da arena); pode cair em cima de blocos quebráveis */
function trampTarget(p){
  const [dx,dy]=DIRV[p.dir],x0=rx(p),y0=ry(p);
  for(const d of [3,2,1]){const x=x0+dx*d,y=y0+dy*d;if(inner(x,y)&&G.grid[y][x]!==1&&!bombAt(x,y)&&!G.L.pit[y][x])return {x,y};}
  return null;
}
const TRAMP_DUR=0.55,TRAMP_H=20,JUMP_DUR=0.42,JUMP_H=10;
function trampJump(p){
  const t=trampTarget(p);if(!t)return false;
  p.jump={fx:p.x,fy:p.y,tx:t.x,ty:t.y,t:0,dur:TRAMP_DUR,h:TRAMP_H};p.next=null;snd('jump');return true;
}
function ventBoom(v){
  for(const [x,y] of blastTiles(v.x,v.y,2,false)){
    setFlame(x,y,null);
    if(G.grid[y][x]===2){G.grid[y][x]=0;G.pending.push({x,y,t:FLAME_T});continue;}
    const ob=bombAt(x,y);if(ob)ob.t=0;
    if(G.pu[y][x]&&G.puSafe[y][x]<=G.clock)G.pu[y][x]=null;
  }
  G.shake=Math.min(0.35,G.shake+0.2);snd('vent');
}
function bombFall(b){b.dead=true;b.held=null;b.fly=null;release(b);fxPush({type:'fallb',x:b.x,y:b.y,t:0.4,wave:b.wave});snd('fall');}
/* Arremesso: voa n casas; passando da borda, volta pelo outro lado; cai em bloco/bomba/pessoa → quica mais 1 casa */
function launch(b,dx,dy,n,sx,sy){
  const path=[{x:sx,y:sy}],lands=[];let x=sx,y=sy;
  const step=()=>{x=wrapX(x+dx);y=wrapY(y+dy);path.push({x,y});};
  for(let i=0;i<n;i++)step();
  lands.push(path.length-1);
  for(let guard=0;guard<40;guard++){
    const busy=G.grid[y][x]!==0||G.bombs.some(o=>o!==b&&!o.dead&&!o.fly&&!o.held&&(o.z|0)===G.zIdx&&o.x===x&&o.y===y)||playerAt(x,y);
    if(!busy)break;
    step();lands.push(path.length-1);
  }
  b.slide=null;b.fly={path,lands,t:0,per:0.075,done:0,dx,dy};b.x=x;b.y=y;
}
function stun(p,dur){if(!p.alive)return;if(p.stun<=0)snd('stun');p.stun=Math.max(p.stun,dur||STUN_T);p.next=null;if(p.carry)dropHeld(p);}
function updateFlight(b,dt){
  const f=b.fly;f.t+=dt;const idx=Math.floor(f.t/f.per);
  while(f.done<f.lands.length&&f.lands[f.done]<=idx){
    const L=f.path[f.lands[f.done]],v=playerAt(L.x,L.y);
    if(v)stun(v);else snd('bounce');
    f.done++;
  }
  if(idx>=f.path.length-1){b.fly=null;if(G.L.pit[b.y][b.x])bombFall(b);else if(G.L.tramp[b.y][b.x])launch(b,f.dx,f.dy,3,b.x,b.y);else if(G.fl[b.y][b.x]>0)b.t=0;} // caiu no fogo: estoura
}
function flyPos(b){
  const f=b.fly,u=Math.min(f.path.length-1,f.t/f.per),i=Math.min(f.path.length-2,Math.floor(u)),fr=u-i,a=f.path[i],c=f.path[i+1];
  let x,y;
  if(Math.abs(a.x-c.x)+Math.abs(a.y-c.y)>1){if(fr<0.5){x=a.x+f.dx*fr;y=a.y+f.dy*fr;}else{x=c.x-f.dx*(1-fr);y=c.y-f.dy*(1-fr);}}
  else{x=a.x+(c.x-a.x)*fr;y=a.y+(c.y-a.y)*fr;}
  let prev=0,next=f.lands[0];
  for(const l of f.lands){if(l<=u&&l<f.path.length-1){prev=l;}else{next=l;break;}}
  const k=next>prev?Math.max(0,Math.min(1,(u-prev)/(next-prev))):1;
  return {x,y,h:Math.sin(Math.PI*k)*(prev===0?14:6)};
}
/* Luva */
function bombDown(p,tx,ty){if(p.btnBomb)return;p.btnBomb=true;p.btnT=0;if(!p.carry)placeBomb(p,tx,ty);}
function bombUp(p){if(!p.btnBomb)return;p.btnBomb=false;if(p.carry&&p.alive)throwHeld(p);}
function throwHeld(p){const b=p.carry;p.carry=null;b.held=null;b.t=Math.max(b.t,1.2);const [dx,dy]=DIRV[p.dir];launch(b,dx,dy,3,rx(p),ry(p));snd('punch');}
function dropHeld(p){const b=p.carry;if(!b)return;p.carry=null;b.held=null;b.x=rx(p);b.y=ry(p);b.z=p.z|0;b.t=Math.min(b.t,0.8);if(G.L.pit[b.y][b.x])bombFall(b);}
/* AÇÃO: soco tem prioridade quando há bomba na frente; senão pula */
function frontBomb(p){const [dx,dy]=DIRV[p.dir];return bombAt(rx(p)+dx,ry(p)+dy);}
function jumpTarget(p,dir){
  const [dx,dy]=DIRV[dir];
  for(const d of [2,1]){const x=rx(p)+dx*d,y=ry(p)+dy*d;if(inner(x,y)&&G.grid[y][x]===0&&!G.L.pit[y][x]&&!bombAt(x,y))return {x,y};}
  return null;
}
function doJump(p){
  if(!p.hasJump||p.jumpCd>0)return false;
  const t=jumpTarget(p,p.dir);if(!t)return false;
  p.jump={fx:p.x,fy:p.y,tx:t.x,ty:t.y,t:0,dur:JUMP_DUR,h:JUMP_H};p.jumpCd=0.8;p.next=null;snd('jump');return true;
}
function action(p){
  if(!canAct(p)||p.carry)return false;
  if(p.punch){const b=frontBomb(p);if(b){const [dx,dy]=DIRV[p.dir];launch(b,dx,dy,2,b.x,b.y);snd('punch');return true;}}
  return doJump(p);
}
function tryKick(p,d){
  if(!p.kick)return;
  const [dx,dy]=DIRV[d],cx=rx(p),cy=ry(p);
  if((dx?Math.abs(p.y-cy):Math.abs(p.x-cx))>0.15)return;
  const tx=cx+dx,ty=cy+dy,b=bombAt(tx,ty);
  if(!b||b.slide||(dx?(tx-p.x)*dx:(ty-p.y)*dy)>1.08||!canStep(cx,cy,tx,ty))return;
  b.slide=[dx,dy];b.st=0;b.step=KICK_STEP;snd('kick');
}
/* Choque do Pulsar: o primeiro jogador em linha reta, a até 2 casas, fica tonto */
function shockTarget(p,dir){
  const [dx,dy]=DIRV[dir];let px=rx(p),py=ry(p),n=0,hit=null;
  for(let i=1;i<=2;i++){
    const nx=px+dx,ny=py+dy;
    if(!inner(nx,ny)||G.grid[ny][nx]!==0||!canStep(px,py,nx,ny))break;
    n=i;const q=playerAt(nx,ny);if(q&&q!==p){hit=q;break;}
    px=nx;py=ny;
  }
  return {hit,n};
}
/* Porter: o jogador mais próximo nas 4 direções, até o primeiro bloco ou parede */
function porterTarget(p){
  let best=null,bd=99;
  for(const [dx,dy] of DIRS){
    let x=rx(p),y=ry(p);
    for(let i=1;i<14;i++){x+=dx;y+=dy;if(!inner(x,y)||G.grid[y][x]!==0)break;const q=playerAt(x,y);if(q&&q!==p){if(i<bd){bd=i;best=q;}break;}}
  }
  return best;
}
function useAbility(p){
  if(!canAct(p)||p.cd>0)return false;
  const [dx,dy]=DIRV[p.dir],tx=rx(p),ty=ry(p);
  switch(p.char){
    case 'faisca':{
      let s=0,px=tx,py=ty;
      for(let i=1;i<=3;i++){const nx=px+dx,ny=py+dy;if(blocked(p,px,py,nx,ny))break;if(!G.L.pit[ny][nx])s=i;px=nx;py=ny;}
      if(!s)return false;p.trail={x:p.x,y:p.y,t:0.3};p.x=tx+dx*s;p.y=ty+dy*s;p.next=null;break;}
    case 'rocha':p.shield=2.5;break;
    case 'brisa':{
      const here=bombAt(tx,ty);if(here){here.slide=[dx,dy];here.step=SLIDE_STEP;}
      let px=tx,py=ty;
      for(let i=1;i<=4;i++){const x=px+dx,y=py+dy;if(!inner(x,y)||G.grid[y][x]||!canStep(px,py,x,y))break;const b=bombAt(x,y);if(b){b.slide=[dx,dy];b.step=SLIDE_STEP;}px=x;py=y;}
      fxPush({type:'gust',x:tx,y:ty,dx,dy,t:0.35});break;}
    case 'vulto':p.ghost=3;break;
    case 'pulsar':{
      const {hit,n}=shockTarget(p,p.dir);
      fxPush({type:'zap',x:tx,y:ty,dx,dy,n:Math.max(1,n),t:0.3});
      if(hit)stun(hit,1.5);break;}
    case 'marrao':{ // empurra o jogador ou a bomba da casa da frente 2 casas
      const fx=tx+dx,fy=ty+dy,q=playerAt(fx,fy),b=bombAt(fx,fy);
      if(q&&q!==p){
        let n=0;for(let i=1;i<=2;i++){const nx=fx+dx*i,ny=fy+dy*i,ox=fx+dx*(i-1),oy=fy+dy*(i-1);if(blocked(q,ox,oy,nx,ny)||playerAt(nx,ny))break;n=i;}
        if(!n)return false;
        q.x=fx+dx*n;q.y=fy+dy*n;q.next=null;
      }else if(b&&!b.slide){b.slide=[dx,dy];b.step=0.06;b.st=0;b.left=2;}
      else return false;
      fxPush({type:'gust',x:tx,y:ty,dx,dy,t:0.25});snd('punch');break;}
    case 'miragem':p.shade=Math.max(p.shade,4);break;
    case 'muralha':{ // bloco quebrável na casa da frente
      const fx=tx+dx,fy=ty+dy;
      if(!inner(fx,fy)||G.grid[fy][fx]!==0||!canStep(tx,ty,fx,fy)||bombAt(fx,fy)||playerAt(fx,fy)||G.L.pit[fy][fx]||G.L.stair[fy][fx]||G.L.tramp[fy][fx]||G.pu[fy][fx]||G.pads.some(d=>d.x===fx&&d.y===fy))return false;
      G.grid[fy][fx]=2;G.hid[fy][fx]=null;fxPush({type:'tp',x:fx,y:fy,t:0.3});snd('lift');break;}
    case 'porter':{ // troca de lugar com o jogador mais próximo em linha reta
      const q=porterTarget(p);if(!q)return false;
      const ox=p.x,oy=p.y;p.x=q.x;p.y=q.y;q.x=ox;q.y=oy;q.next=null;p.next=null;
      fxPush({type:'tp',x:rx(p),y:ry(p),t:0.4},{type:'tp',x:rx(q),y:ry(q),t:0.4});snd('tp');break;}
    case 'eco':{ // cópias da bomba do jogador nas 2 casas à frente
      let px=tx,py=ty,n=0;
      if(p.lockT>0)return false;
      for(let i=1;i<=2;i++){
        const x=px+dx,y=py+dy;
        if(!inner(x,y)||G.grid[y][x]!==0||!canStep(px,py,x,y)||bombAt(x,y)||G.L.pit[y][x]||playerAt(x,y))break;
        G.bombs.push({x,y,z:p.z|0,t:FUSE,copy:true,owner:p,range:p.range,wave:p.wave,pierce:p.pierce,lv:1,charge:0,slide:null,st:0,dead:false,fly:null,held:null});
        n++;px=x;py=y;
      }
      if(!n)return false;
      snd('place');break;}
  }
  p.cd=CHARS[p.char].cd;snd('ab');return true;
}
