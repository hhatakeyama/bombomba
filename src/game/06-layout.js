/* ---------- Layout ---------- */
const grid2=(v)=>Array.from({length:H},()=>new Array(W).fill(v));
/* Esteiras: cada casa tem a direção no sentido normal (f) e no sentido invertido (b).
   loops = retângulos fechados (circuito); lines = trechos retos que levam até a ponta */
function beltPaths(B){
  const out=[],dirOf=(a,c)=>c[0]>a[0]?'right':c[0]<a[0]?'left':c[1]>a[1]?'down':'up';
  for(const [x0,y0,x1,y1] of B.loops||[]){
    const t=[];for(let x=x0;x<x1;x++)t.push([x,y0]);for(let y=y0;y<y1;y++)t.push([x1,y]);for(let x=x1;x>x0;x--)t.push([x,y1]);for(let y=y1;y>y0;y--)t.push([x0,y]);
    out.push(t.map((c,i)=>[c[0],c[1],dirOf(c,t[(i+1)%t.length]),dirOf(c,t[(i-1+t.length)%t.length])]));
  }
  for(const [x0,y0,x1,y1] of B.lines||[]){
    const t=[],n=Math.abs(x1-x0)+Math.abs(y1-y0),dx=Math.sign(x1-x0),dy=Math.sign(y1-y0);
    for(let i=0;i<=n;i++)t.push([x0+dx*i,y0+dy*i]);
    const f=dirOf(t[0],t[1]),b=OPP[f];out.push(t.map(c=>[c[0],c[1],f,b]));
  }
  return out;
}
/* z = piso (0 térreo, 1 andar de cima no Sobrado). No andar de cima, os "buracos" usam o mesmo campo pit */
function buildLayout(mi,rand,z){
  const M0=MAPS[mi],M=z===1?Object.assign({},M0.upper,{pits:M0.holes}):M0;
  const L={grid:grid2(0),ice:grid2(0),hi:grid2(0),pit:grid2(0),track:grid2(0),ramp:grid2(null),stair:grid2(0),mag:grid2(0),tramp:grid2(0),beltF:grid2(null),beltB:grid2(null),crypt:grid2(0)};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x===0||y===0||x===W-1||y===H-1||(!M.open&&x%2===0&&y%2===0))L.grid[y][x]=1; // open: sem paredes internas
  (M.extraHard||[]).forEach(([x,y])=>L.grid[y][x]=1);
  (M.mags||[]).forEach(([x,y])=>{L.grid[y][x]=1;L.mag[y][x]=1;});
  (M.crypts||[]).forEach(([x,y])=>{L.grid[y][x]=1;L.crypt[y][x]=1;});
  (M.tramps||[]).forEach(([x,y])=>L.tramp[y][x]=1);
  if(M.belts)beltPaths(M.belts).forEach(path=>path.forEach(([x,y,f,b])=>{L.beltF[y][x]=f;L.beltB[y][x]=b;}));
  (M.hi||[]).forEach(([x0,y0,x1,y1])=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)L.hi[y][x]=1;});
  const keep=new Set(),K=(x,y)=>keep.add(x+','+y);
  SPAWNS.forEach(([x,y])=>{K(x,y);DIRS.forEach(([dx,dy])=>K(x+dx,y+dy));});
  (M.vents||[]).forEach(([x,y])=>K(x,y));
  (M.crypts||[]).forEach(([x,y])=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)K(x+dx,y+dy);}); // em volta da cripta fica livre para os esqueletos saírem
  (M.mags||[]).forEach(([x,y])=>DIRS.forEach(([dx,dy])=>K(x+dx,y+dy)));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(L.tramp[y][x]||L.beltF[y][x])K(x,y); // trampolins e esteiras sempre livres
  (M.lanes||[]).forEach(([x0,y0,x1,y1])=>{for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)K(x,y);}); // caminho das ondas sem blocos
  (M.pads||[]).forEach(pr=>pr.forEach(([x,y])=>K(x,y)));
  (M.ramps||[]).forEach(([x,y,d])=>{L.ramp[y][x]=d;const [dx,dy]=DIRV[d];K(x,y);K(x+dx,y+dy);K(x-dx,y-dy);});
  (M.pits||[]).forEach(([x,y])=>{L.pit[y][x]=1;L.grid[y][x]=0;K(x,y);});
  (M0.stairs||[]).forEach(([x,y])=>{L.stair[y][x]=1;K(x,y);DIRS.forEach(([dx,dy])=>K(x+dx,y+dy));});
  if(M0.two&&z!==1)(M0.holes||[]).forEach(([x,y])=>K(x,y)); // onde se cai do andar de cima fica livre no térreo
  (M.saws||[]).forEach(s=>{
    const [ax,ay]=s.a,[bx,by]=s.b,hz=ay===by,n=Math.abs(bx-ax)+Math.abs(by-ay);
    for(let i=0;i<=n;i++){const x=hz?ax+i*Math.sign(bx-ax):ax,y=hz?ay:ay+i*Math.sign(by-ay);L.track[y][x]|=hz?1:2;K(x,y);}
  });
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    if(L.grid[y][x])continue;
    if(M.hasIce&&x>=4&&x<=10&&y>=3&&y<=9)L.ice[y][x]=1;
    if(!keep.has(x+','+y)&&rand()<(L.hi[y][x]?0.45:0.72))L.grid[y][x]=2;
  }
  return L;
}
function bakeBg(mi,L,z,alt){
  const M=z===1?Object.assign({cliff:'#3a2a18'},MAPS[mi].upper):alt?Object.assign({},MAPS[mi],MAPS[mi].alt):MAPS[mi],t=z===1?TILES_UP[mi]:alt?TILES_ALT[mi]:TILES[mi];
  const vents=new Set((M.vents||[]).map(String)),pads=new Set((M.pads||[]).flat().map(String));
  const lowAt=(x,y)=>L.hi[y][x]===0&&!L.ramp[y][x];
  return mk(W*T,H*T,g=>{
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const px=x*T,py=y*T,k=x+','+y;
      if(L.crypt[y][x]){g.drawImage(t.crypt,px,py);continue;}
      if(L.grid[y][x]===1&&!L.mag[y][x]){
        if(t.edge&&(x===0||y===0||x===W-1||y===H-1)){g.drawImage(t.edge,px,py);continue;}
        g.drawImage(t.hard,px,py);
        if(x===0||y===0||x===W-1||y===H-1)P(g,px,py,'rgba(0,0,0,.18)',16,16); // borda da arena um pouco mais escura
        continue;
      } // ímã: chão por baixo, o ímã é desenhado na hora (ele gira)
      if(L.pit[y][x]&&z===1){ // buraco no andar de cima: transparente, mostra o térreo
        if(!L.pit[y-1][x])P(g,px,py,'rgba(0,0,0,.55)',16,3);
        if(!L.pit[y][x-1])P(g,px,py,'rgba(0,0,0,.4)',2,16);
        if(!L.pit[y][x+1])P(g,px+14,py,'rgba(0,0,0,.4)',2,16);
        continue;
      }
      if(L.stair[y][x]){g.drawImage(t.floor[0],px,py);g.drawImage(t.stair,px,py);continue;}
      if(L.pit[y][x]){
        P(g,px,py,'#07050c',16,16);
        if(!L.pit[y-1][x]){P(g,px,py,M.hard[2],16,4);P(g,px,py+4,'#120d1f',16,2);}
        if(!L.pit[y][x-1])P(g,px,py,'#1d1630',1,16);
        if(!L.pit[y][x+1])P(g,px+15,py,'#1d1630',1,16);
        P(g,px+3+((rnd(x*7+y)*9)|0),py+9+((rnd(x+y*5)*4)|0),'#3b2a66');
        continue;
      }
      if(L.ramp[y][x]){g.drawImage(t.floor[0],px,py);g.drawImage(t.ramp[L.ramp[y][x]],px,py);continue;}
      if(vents.has(k))g.drawImage(t.vent,px,py);
      else if(pads.has(k))g.drawImage(t.pad,px,py);
      else if(L.ice[y][x])g.drawImage(t.ice[(x+y)%2],px,py);
      else g.drawImage(t.floor[(rnd(x*31+y*17)*4)|0],px,py);
      if(!L.tramp[y][x]&&!L.beltF[y][x]&&!L.ice[y][x]&&!vents.has(k)&&!pads.has(k)&&!L.track[y][x]&&rnd(x*91+y*57+M.id.length)<0.14)decal(g,M,px,py,x*31+y*17);
      // sombra das paredes no chão (luz vindo de cima e da esquerda)
      if(L.grid[y-1]&&L.grid[y-1][x]===1&&!L.mag[y-1][x]){P(g,px,py,'rgba(0,0,0,.28)',16,2);P(g,px,py+2,'rgba(0,0,0,.12)',16,2);}
      if(L.grid[y][x-1]===1&&!L.mag[y][x-1])P(g,px,py,'rgba(0,0,0,.14)',2,16);
      if(L.tramp[y][x])g.drawImage(TRAMP,px,py);
      if(L.beltF[y][x])g.drawImage(t.belt,px,py);
      if(L.track[y][x]&1){P(g,px,py+7,'#2b1d12',16,2);P(g,px,py+9,'#d9a868',16,1);}
      if(L.track[y][x]&2){P(g,px+7,py,'#2b1d12',2,16);P(g,px+9,py,'#d9a868',1,16);}
      if(L.hi[y][x]){
        P(g,px,py,'rgba(255,255,255,.24)',16,16);
        if(lowAt(x,y-1))P(g,px,py,'rgba(255,255,255,.55)',16,2);
        if(lowAt(x-1,y))P(g,px,py,M.cliff,2,16);
        if(lowAt(x+1,y))P(g,px+14,py,M.cliff,2,16);
      }else if(M.hi){
        P(g,px,py,'rgba(0,0,0,.08)',16,16);
        if(L.hi[y-1][x]&&!L.ramp[y][x]){P(g,px,py,M.cliff,16,6);for(let i=0;i<16;i+=4)P(g,px+i,py+2+(i%8?2:0),'rgba(0,0,0,.22)',1,2);P(g,px,py,'rgba(255,255,255,.22)',16,1);P(g,px,py+6,'rgba(0,0,0,.3)',16,3);}
      }
      if(y>0&&L.grid[y-1][x]===1){P(g,px,py,'rgba(0,0,0,.25)',16,3);}
    }
  });
}
/* Ordem da morte súbita: espiral das bordas para o centro */
const SPIRAL=(()=>{const out=[];let x0=1,y0=1,x1=W-2,y1=H-2;while(x0<=x1&&y0<=y1){for(let x=x0;x<=x1;x++)out.push([x,y0]);for(let y=y0+1;y<=y1;y++)out.push([x1,y]);if(y1>y0)for(let x=x1-1;x>=x0;x--)out.push([x,y1]);if(x1>x0)for(let y=y1-1;y>y0;y--)out.push([x0,y]);x0++;y0++;x1--;y1--;}return out;})();
