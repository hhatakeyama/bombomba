/* ---------- Segunda chance: eliminados viram fantasmas que circulam pela borda da arena ---------- */
const RA=W-1,RB=H-1,RING_P=2*RA+2*RB,RING_C=[0,RA,RA+RB,2*RA+RB,RING_P];
const RING_TAN=[[1,0],[0,1],[-1,0],[0,-1]],RING_IN=['down','left','up','right'];
const ringN=s=>((s%RING_P)+RING_P)%RING_P;
const ringSeg=s=>{s=ringN(s);return s<RA?0:s<RA+RB?1:s<2*RA+RB?2:3;};
function ringXY(s){s=ringN(s);if(s<RA)return {x:s,y:0};s-=RA;if(s<RB)return {x:RA,y:s};s-=RB;if(s<RA)return {x:RA-s,y:RB};s-=RA;return {x:0,y:RB-s};}
/* Ponto da borda mais próximo de (x,y) */
function ringParam(x,y){const d=[y,RA-x,RB-y,x],m=Math.min(...d);if(m===d[0])return ringN(x);if(m===d[1])return RA+y;if(m===d[2])return RA+RB+(RA-x);return ringN(2*RA+RB+(RB-y));}
function ringPlace(p){const q=ringXY(p.ring);p.x=q.x;p.y=q.y;p.dir=RING_IN[ringSeg(p.ring+1e-3)];}
/* Anda pela borda com o direcional; nos cantos, só vira se a direção apontar para o outro lado */
function ringMove(p,d,dist){
  const v=DIRV[d];let s=ringN(p.ring);
  const t1=RING_TAN[ringSeg(s+1e-3)],t2=RING_TAN[ringSeg(s-1e-3)];
  let sg=0;if(v[0]*t1[0]+v[1]*t1[1]>0)sg=1;else if(-(v[0]*t2[0]+v[1]*t2[1])>0)sg=-1;
  if(!sg)return false;
  if(sg<0&&s<1e-3)s=RING_P;
  const c=sg>0?RING_C.find(k=>k>s+1e-3):[...RING_C].reverse().find(k=>k<s-1e-3);
  let ns=s+sg*dist;if(sg>0&&ns>c)ns=c;if(sg<0&&ns<c)ns=c;
  p.ring=ringN(ns);ringPlace(p);return true;
}
/* Direção do arremesso a partir de uma casa da borda (cantos não arremessam) */
function ghostNormal(tx,ty){if((tx===0||tx===RA)&&(ty===0||ty===RB))return null;return ty===0?'down':ty===RB?'up':tx===RA?'left':tx===0?'right':null;}
/* Fantasma arremessa até a metade do mapa: 6 casas na vertical e 7 na horizontal */
const ghostMax=nd=>nd==='down'||nd==='up'?Math.floor(H/2):Math.floor(W/2);
/* Fantasma troca de andar (só onde há dois pisos), no mesmo ponto da borda */
function ghostFloor(p){if(G.levels.length<2||p.zCd>0)return false;p.z=1-(p.z|0);p.zCd=0.4;p.gAim=0;p.gHold=0;fxPush({type:'tp',x:rx(p),y:ry(p),t:0.4});snd('tp');return true;}
/* Distância do arremesso: vai e volta entre 1 e o outro lado enquanto o botão fica apertado */
function aimN(hold,max){const L=max-1,k=Math.floor(hold/GHOST_AIM),m=L>0?k%(2*L):0;return m<=L?1+m:1+2*L-m;}
function canGhostThrow(p){return p.spirit&&p.active<1&&p.gCd<=0&&G.start<=0&&!!ghostNormal(rx(p),ry(p));}
function ghostThrow(p,n){
  const tx=rx(p),ty=ry(p),nd=ghostNormal(tx,ty);if(!nd||!canGhostThrow(p))return false;
  const [dx,dy]=DIRV[nd];n=Math.max(1,Math.min(ghostMax(nd),n|0));
  const b={x:tx,y:ty,z:p.z|0,t:FUSE,remote:false,owner:p,range:GHOST_RANGE,wave:false,lv:1,charge:0,slide:null,st:0,dead:false,fly:null,held:null};
  G.bombs.push(b);p.active++;launch(b,dx,dy,n,tx,ty);b.t=FUSE+b.fly.path.length*b.fly.per;
  p.gCd=GHOST_CD;snd('punch');return true;
}
function becomeSpirit(p){p.gAc=(p.inp&&p.inp.ac)|0;p.zCd=0;p.spirit=true;p.ring=ringParam(p.x,p.y);ringPlace(p);p.gHold=0;p.gAim=0;p.gCd=1;p.gT=null;p.moving=false;}
function revive(o,victim){
  Object.assign(o,{alive:true,spirit:false,x:rx(victim),y:ry(victim),z:victim.z|0,maxBombs:1,range:2,speed:3.3,wave:false,pierce:false,hasJump:false,punch:false,kick:false,glove:false,remote:false,got:[],
    shield:1.5,stun:0,ghost:0,jump:null,carry:null,cd:1,deathT:0,deadOrder:0,gAim:0,blind:0,rev:0,shade:0,next:null,wait:0.3,moving:false,alarm:false,planAt:0,btnBomb:false,prevB:!!(o.inp&&o.inp.b),stairKey:null});
  fxPush({type:'tp',x:o.x,y:o.y,t:0.4});snd('tp');
  if(o.local||victim.local)notify(`${o.local&&G.mode==='solo'?'Você':o.tag==='CPU'?o.name:o.tag} voltou no lugar de ${victim.local&&G.mode==='solo'?'você':victim.tag==='CPU'?victim.name:victim.tag}!`);
}
/* Fantasma humano: direcional anda pela borda; segurar BOMBA mira (a distância vai e volta) e soltar arremessa */
function spiritUpdate(p,dt){
  p.gCd=Math.max(0,p.gCd-dt);p.zCd=Math.max(0,(p.zCd||0)-dt);p.anim+=dt;
  if(p.ctrl==='cpu'){aiSpirit(p,dt);return;}
  const inp=p.inp||{};
  const net=p.ctrl==='net'&&netPos(p,inp,dt);
  if(!net)p.moving=!!(inp.d&&ringMove(p,inp.d,GHOST_SPEED*dt));
  if((inp.ac|0)!==p.gAc){p.gAc=inp.ac|0;ghostFloor(p);} // AÇÃO: troca de andar (Sobrado)
  if(inp.b&&!p.prevB)p.gHold=0;
  if(inp.b){p.gHold+=dt;p.gAim=canGhostThrow(p)?aimN(p.gHold,ghostMax(ghostNormal(rx(p),ry(p)))):0;}
  else if(p.prevB){const n=p.ctrl==='net'&&inp.gn>0?inp.gn:p.gAim;if(n)ghostThrow(p,n);p.gAim=0;}
  p.prevB=!!inp.b;
}
/* Fantasma da CPU: vai até a casa da borda alinhada com um adversário e arremessa na distância certa */
function aiSpirit(p,dt){
  const lvl=p.ai==='easy'?2.2:p.ai==='medium'?1.5:1;
  if(p.active<1&&p.gCd<=0&&!p.gT){
    let best=null;
    for(const e of G.players){
      if(!e.alive||e===p||(e.z|0)!==(p.z|0)||e.shade>0||mates(p,e))continue;
      const ex=rx(e),ey=ry(e);
      for(const [s,n,lim] of [[ex,ey,ghostMax('down')],[RA+RB+(RA-ex),RB-ey,ghostMax('up')],[RA+ey,RA-ex,ghostMax('left')],[2*RA+RB+(RB-ey),ex,ghostMax('right')]]){
        if(n>lim)continue;
        let d=Math.abs(ringN(s)-p.ring);d=Math.min(d,RING_P-d);
        if(!best||d+n*0.3<best.c)best={s:ringN(s),n,c:d+n*0.3};
      }
    }
    if(best){p.gT=best.s;p.gN=best.n+(p.ai==='easy'&&Math.random()<0.5?(Math.random()<0.5?-1:1):0);}
  }
  if(p.gT===null&&G.levels.length>1&&!G.players.some(e=>e.alive&&e!==p&&(e.z|0)===(p.z|0)&&!mates(p,e))&&G.players.some(e=>e.alive&&e!==p&&!mates(p,e))&&Math.random()<dt*0.8)ghostFloor(p); // ninguém no andar: troca
  if(p.gT===null){p.gDrift=p.gDrift||(Math.random()<0.5?-1:1);if(Math.random()<dt*0.3)p.gDrift*=-1;p.ring=ringN(p.ring+p.gDrift*GHOST_SPEED*0.35*dt);ringPlace(p);p.moving=true;return;}
  let d=ringN(p.gT-p.ring);if(d>RING_P/2)d-=RING_P;
  const st=GHOST_SPEED*0.8*dt;
  if(Math.abs(d)>st){p.ring=ringN(p.ring+Math.sign(d)*st);ringPlace(p);p.moving=true;return;}
  p.ring=p.gT;ringPlace(p);p.moving=false;
  if(canGhostThrow(p))ghostThrow(p,p.gN);
  p.gCd=GHOST_CD*lvl*(0.7+Math.random()*0.6);p.gT=null;
}
