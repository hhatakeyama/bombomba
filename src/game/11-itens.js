/* ---------- Itens ---------- */
function applyItem(p,k){
  switch(k){
    case 'bomb':p.maxBombs=Math.min(8,p.maxBombs+1);break;
    case 'fire':p.range=Math.min(8,p.range+1);break;
    case 'speed':p.speed=Math.min(5.6,p.speed+0.45);break;
    case 'jump':p.hasJump=true;break;
    case 'remote':p.remote=true;break;
    case 'blind':for(const q of G.players)if(q!==p&&q.alive)q.blind=BLIND_T;break;
    case 'shadow':p.shade=SHADE_T;break;
    case 'shield':p.bubble=true;break;
    case 'pull':p.pull=PULL_T;break;
    case 'lock':p.lockT=LOCK_T;break;
    case 'slow':p.speed=Math.max(3.3,p.speed-0.45);break;
    case 'weak':p.range=Math.max(2,p.range-1);break;
    case 'rev':p.rev=REV_T;break;
    default:p[k]=true;
  }
  // itens ruins não entram na lista: Lama e Pavio molhado tiram um Tênis / Pavio longo pego antes
  const lose={slow:'speed',weak:'fire'}[k];
  if(lose){const i=p.got.lastIndexOf(lose);if(i>=0)p.got.splice(i,1);}
  else if(!ITEMS[k].bad)p.got.push(k);
  snd('pu');
  if(p.local&&SPECIAL.includes(k)&&!p.seen[k]){p.seen[k]=1;itemTip(k,p);}
}
/* Ímã de itens: a cada 0,15 s puxa o item bom mais próximo (até 3 casas) */
function pullItem(p){
  const x0=rx(p),y0=ry(p);let best=null,bd=9;
  for(let y=Math.max(1,y0-3);y<=Math.min(H-2,y0+3);y++)for(let x=Math.max(1,x0-3);x<=Math.min(W-2,x0+3);x++){
    const u=G.pu[y][x],d=Math.abs(x-x0)+Math.abs(y-y0);
    if(u&&!ITEMS[u].bad&&G.puT[y][x]<=G.clock&&d<=3&&d<bd){bd=d;best=[x,y,u];}
  }
  if(!best)return;
  const [x,y,u]=best;G.pu[y][x]=null;fxPush({type:'drop',k:u,fx:x,fy:y,x:x0,y:y0,t:0.25});applyItem(p,u);
}
/* Espólio: itens do eliminado se espalham pelas casas livres mais próximas */
function dropItems(p){
  const items=p.got.splice(0);if(!items.length)return;
  const sx=rx(p),sy=ry(p),seen=new Set([sx+','+sy]),q=[[sx,sy,0]],cands=[];
  while(q.length){
    const [x,y,d]=q.shift();
    if(G.grid[y][x]===0&&!G.L.pit[y][x]&&!G.pu[y][x]&&!bombAt(x,y))cands.push({x,y,s:d+(G.fl[y][x]>0?3:0)+Math.random()*1.5});
    if(d>=6)continue;
    for(const [dx,dy] of DIRS){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(!inner(nx,ny)||seen.has(k)||G.grid[ny][nx]!==0)continue;seen.add(k);q.push([nx,ny,d+1]);}
  }
  cands.sort((a,b)=>a.s-b.s);
  items.forEach((k,i)=>{const c=cands[i];if(!c)return;G.pu[c.y][c.x]=k;G.puT[c.y][c.x]=G.clock+0.4;G.puSafe[c.y][c.x]=G.clock+1.3;fxPush({type:'drop',k,fx:p.x,fy:p.y,x:c.x,y:c.y,t:0.4});});
}
function kill(p,owner,how){
  if(!p.alive)return;
  if(p.carry)dropHeld(p);
  p.alive=false;p.deathT=0;p.how=how||'fire';p.deadOrder=++G.deadCount;p.jump=null;p.stun=0;p.shade=0;
  if(owner&&owner!==p&&!mates(owner,p))owner.kills++;
  dropItems(p);
  snd(p.how==='fall'?'fall':'die');
  // Segunda chance: o fantasma que eliminou alguém com a própria bomba volta no lugar dele
  if(owner&&owner!==p&&owner.spirit&&!G.sudden&&p.how==='fire'&&!mates(owner,p))revive(owner,p);
  if(owner&&owner!==p&&owner.ctrl==='cpu'&&owner.alive&&Math.random()<0.4)setEmote(owner,[0,1,2][(Math.random()*3)|0]); // CPU comemora
}
