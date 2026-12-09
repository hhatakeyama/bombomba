/* ---------- Render ---------- */
/* Chamas no estilo da explosão do logo: vermelho por fora, laranja, amarelo e miolo branco quando a chama
   ainda está forte; as pontas ganham dentes de pixel que mudam a cada quadro, e faíscas soltas */
const FLAME_COL=['#e8452c','#ff8a2a','#ffd23f','#ffffff'];
function drawFlames(){
  const tick=Math.floor(G.clock*20);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const f=G.fl[y][x];if(f<=0)continue;
    const life=f/FLAME_T,px=x*T,py=y*T;
    const L=x>0&&G.fl[y][x-1]>0,R=x<W-1&&G.fl[y][x+1]>0,U=y>0&&G.fl[y-1][x]>0,D=y<H-1&&G.fl[y+1][x]>0;
    const base=Math.max(4,Math.round(14*Math.sqrt(life)/2)*2);
    const layers=[[base,0],[base-4,1],[base-8,2]];if(life>0.55)layers.push([base-11,3]);
    layers.forEach(([w,c])=>{
      w=Math.max(2,w);const o=(16-w)>>1;ctx.fillStyle=FLAME_COL[c];
      ctx.fillRect(px+o,py+o,w,w);
      if(L)ctx.fillRect(px,py+o,8,w);if(R)ctx.fillRect(px+8,py+o,8,w);
      if(U)ctx.fillRect(px+o,py,w,8);if(D)ctx.fillRect(px+o,py+8,w,8);
      if(c===0){ // dentes nas pontas (onde a chama termina)
        const h=rnd(x*31+y*17+tick)*3|0;
        if(!L)ctx.fillRect(px+o-1-h%2,py+o+2+h,1+h%2,2);if(!R)ctx.fillRect(px+o+w,py+o+w-4-h,1+h%2,2);
        if(!U)ctx.fillRect(px+o+w-4-h,py+o-1-h%2,2,1+h%2);if(!D)ctx.fillRect(px+o+2+h,py+o+w,2,1+h%2);
      }
    });
    if(rnd(x*7+y*13+tick)<0.5){ctx.fillStyle=rnd(x+y+tick)<0.5?'#fff9c9':'#ffd23f';ctx.fillRect(px+((rnd(x*3+tick)*14)|0),py+((rnd(y*5+tick)*14)|0),1,1);}
  }
}
const SCALE=[1,1.4,1.8];
/* Faísca do pavio, igual às do logo: miolo branco e raios amarelos e laranja que piscam */
function sparkAt(x,y,t){
  const f=Math.floor(t*14)%3,r=f===0?2:f===1?3:1;
  ctx.fillStyle='#ff6a1f';ctx.fillRect(x-r,y,2*r+1,1);ctx.fillRect(x,y-r,1,2*r+1);
  ctx.fillStyle='#ffd23f';ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3);
  if(f!==2){ctx.fillStyle='#fff9c9';ctx.fillRect(x-1+f,y-1-f+1,1,1);ctx.fillRect(x+1,y+1,1,1);}
  ctx.fillStyle='#ffffff';ctx.fillRect(x,y,1,1);
}
function drawBomb(b,cx,cy){
  const lv=Math.max(1,Math.min(3,b.lv||1));
  const fast=b.t<0.9&&!b.held,pulse=(Math.floor(G.clock*(fast?16:7))%2)?1:0;
  const sz=Math.round(16*SCALE[lv-1]-pulse*2),img=b.wave?BOMB_W:BOMB;
  const x=Math.round(cx-sz/2),y=Math.round(cy-sz/2);
  if(lv>1){ctx.fillStyle=`rgba(255,90,42,${0.22+0.12*pulse})`;ctx.fillRect(x-2,y-2,sz+4,sz+4);}
  ctx.drawImage(img,x,y,sz,sz);
  if(b.pierce){const by=y+Math.round(sz*0.5);ctx.fillStyle='#0b0810';ctx.fillRect(x+1,by-1,sz-2,4);ctx.fillStyle='#c9d1db';ctx.fillRect(x+1,by,sz-2,2);ctx.fillStyle='#ffffff';ctx.fillRect(x+3,by,2,1);} // aro de aço da bomba canhão
  if(b.remote){ctx.fillStyle=pulse?'#ff5b69':'#ffd23f';ctx.fillRect(x+Math.round(sz/2)-1,y+Math.round(sz*0.55),2,2);}
  if(fast&&pulse){ctx.fillStyle='rgba(255,60,60,.35)';ctx.fillRect(x+3,y+5,sz-6,sz-6);}
  sparkAt(x+Math.round(sz*0.66),y+Math.round(sz*0.04),G.clock);
}
/* Etiqueta P1–P4 / CPU com seta, mostrada no começo para cada um achar seu boneco */
function drawTag(p,px,py){
  const w=p.tag.length*4+3,x=Math.round(px+8-w/2),bob=Math.floor(G.clock*4)%2,y=py-13-bob;
  ctx.fillStyle='#0b0810';ctx.fillRect(x-1,y-1,w+2,9);
  ctx.fillStyle=p.col;ctx.fillRect(x,y,w,7);
  pixText(ctx,p.tag,x+2,y+1,'#0b0810');
  ctx.fillStyle=p.col;ctx.fillRect(px+6,y+8,5,1);ctx.fillRect(px+7,y+9,3,1);ctx.fillRect(px+8,y+10,1,1);
}
/* Quem está olhando a tela: os humanos deste aparelho (ou o próprio convidado) */
function viewers(){
  if(!G)return [];
  if(G.client){const m=meP();return m?[m]:[];}
  return G.players.filter(p=>p.local);
}
/* Fantasma da segunda chance: transparente, flutuando sobre a borda, com a mira quando segura BOMBA */
function drawSpirit(p){
  const img=frames(p.char,p.skin)[p.dir][Math.floor(p.anim*6)%2];
  const px=Math.round(p.x*T),py=Math.round(p.y*T)-3+Math.round(Math.sin(G.clock*4+p.slot)*1.5);
  ctx.globalAlpha=0.6;ctx.drawImage(img,px,py);
  ctx.fillStyle='#dfe6ff';ctx.globalAlpha=0.3;ctx.fillRect(px+4,py+14,8,2);ctx.fillRect(px+6,py+16,4,1);ctx.globalAlpha=1;
  ctx.fillStyle=p.col;ctx.fillRect(px+6,py-3,4,2);
  const n=p.gAim|0,tx=Math.round(p.x),ty=Math.round(p.y),nd=n&&ghostNormal(tx,ty);
  if(!nd)return;
  const [dx,dy]=DIRV[nd],gx=tx+dx*n,gy=ty+dy*n,blink=Math.floor(G.clock*10)%2;
  ctx.fillStyle=p.col;
  for(let i=1;i<n;i++)if(i%2===blink)ctx.fillRect((tx+dx*i)*T+7,(ty+dy*i)*T+7,2,2);
  const X=gx*T,Y=gy*T;
  [[0,0],[12,0],[0,12],[12,12]].forEach(([a,b])=>{ctx.fillRect(X+a,Y+b,4,1);ctx.fillRect(X+a+(a?3:0),Y+b,1,4);});
  ctx.fillRect(X+7,Y+7,2,2);
}
function drawPlayer(p,vs){
  if(p.spirit){drawSpirit(p);return;}
  // Sombra: invisível para os outros; quem está invisível se vê transparente
  const mine=vs.includes(p);
  if(p.alive&&p.shade>0&&!mine)return;
  const fr=frames(p.char,p.skin),f=p.moving?(Math.floor(p.anim*8)%2):0,img=fr[p.dir][f];
  const px=Math.round(p.x*T),gy=Math.round(p.y*T);
  let lift=0;if(p.jump)lift=Math.round(Math.sin(Math.PI*Math.min(1,p.jump.t/p.jump.dur))*(p.jump.h||10));
  else if(p.jr)lift=Math.round(Math.sin(Math.PI*Math.min(1,p.jr.t/p.jr.dur))*p.jr.h); // pulo animado no convidado online
  if(!lift&&p.alive&&onTop(rx(p),ry(p)))lift=6; // em cima de um bloco no Pula-Pula
  const py=gy-3-lift;
  if(!p.alive){
    if(p.deathT>1)return;
    if(p.how==='fall'){const s=Math.max(0,1-p.deathT*1.6);if(s<=0)return;const sz=Math.round(16*s);ctx.drawImage(img,px+8-sz/2,gy+8-sz/2+Math.round(p.deathT*6),sz,sz);return;}
    if(p.how==='crush')return;
    if(Math.floor(p.deathT*12)%2)return;
    ctx.globalAlpha=1-p.deathT;ctx.drawImage(img,px,py-Math.round(p.deathT*8));ctx.globalAlpha=1;return;
  }
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(px+4+(lift?1:0),gy+12,lift?6:8,2);
  if(p.trail){ctx.globalAlpha=p.trail.t;for(let i=1;i<=3;i++){const tx=p.trail.x+(p.x-p.trail.x)*i/4,ty=p.trail.y+(p.y-p.trail.y)*i/4;ctx.drawImage(img,Math.round(tx*T),Math.round(ty*T)-3);}ctx.globalAlpha=1;}
  if(p.ghost>0)ctx.globalAlpha=0.45+0.1*Math.sin(G.clock*20);
  if(p.shade>0)ctx.globalAlpha=0.35+0.1*Math.sin(G.clock*8);
  ctx.drawImage(img,px,py);
  ctx.globalAlpha=1;
  if(p.bubble){ctx.strokeStyle=`rgba(150,215,255,${0.55+0.2*Math.sin(G.clock*5)})`;ctx.lineWidth=1;ctx.beginPath();ctx.arc(px+8,py+9,10,0,Math.PI*2);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(px+2,py+2,2,2);} // Escudo
  if(p.shield>0&&(p.shield>0.6||Math.floor(G.clock*14)%2)){
    ctx.fillStyle='#fff6a0';
    for(let a=0;a<16;a++){const ang=a/16*Math.PI*2+G.clock*3;ctx.fillRect(Math.round(px+8+Math.cos(ang)*9)-1,Math.round(py+9+Math.sin(ang)*9)-1,2,2);}
  }
  if(p.stun>0){for(let k=0;k<3;k++){const a=G.clock*6+k*Math.PI*2/3;ctx.drawImage(STAR,Math.round(px+6+Math.cos(a)*7),Math.round(py-1+Math.sin(a)*2.5));}}
  if(p.carry){
    const b=p.carry,lv=Math.max(1,Math.min(3,b.lv||1)),cx=px+8,cy=py-4-Math.round(4*SCALE[lv-1]);
    drawBomb(b,cx,cy);
    if(lv<3){ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,9*SCALE[lv-1]+2,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,(b.charge||0)/CHARGE_T));ctx.stroke();}
  }else if(G.intro>0)drawTag(p,px,py);
  else if(p.ctrl!=='cpu'||p.team!=null){ctx.fillStyle=p.col;const bob=Math.floor(G.clock*3)%2;ctx.fillRect(px+6,py-4+bob,4,1);ctx.fillRect(px+7,py-3+bob,2,1);}
}
function bombVis(b){return b.fly?flyPos(b):{x:b.x,y:b.y,h:b.h||0};}
/* Emotes em pixel art (8×7) */
const EMO_ROWS=[
  ["..yyyy..",".yyyyyy.","yykyykyy","yyyyyyyy","ykkkkkky",".yrrrry.","..yyyy.."],
  ["xxx.xxx.","x...x...","x.x.x.x.","x.x.x.x.","xxx.xxx.","........","........"],
  ["...gg...","..gg....","gggggg..","gggggg..","gggggg..","gggggg..","........"],
  [".rr.rr..","rrrrrrr.","rrrrrrr.",".rrrrr..","..rrr...","...r....","........"],
  ["..yyyy..",".ykyyky.","yyyyyyyy","yyykkyyy","yyykkyyy",".yyyyyy.","..yyyy.."],
  ["k.....k.",".k...k..","..rrrr..",".rkrrkr.",".rrrrrr.",".rkkkkr.","..rrrr.."],
  ["..yyyy..",".ykyyky.","ybyyyyby","ybyyyyby","yykkkkyy",".ykyyky.","..yyyy.."],
  ["..kkkk..",".k....k.",".....k..","....k...","...k....","........","...k...."],
];
const EMO_PAL={y:'#ffd23f',k:'#2a1a10',r:'#ff5b69',g:'#72dd8f',x:'#38e1d6',b:'#4aa8ff'};
const EMO_IMG=EMO_ROWS.map(rows=>mk(8,7,g=>rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(EMO_PAL[c])P(g,x,y,EMO_PAL[c]);}))));
function drawEmote(p,vs){
  if(!p.emote||(p.alive&&p.shade>0&&!vs.includes(p)))return;
  const px=Math.round(p.x*T)+8,py=Math.round(p.y*T)-(G.intro>0?26:16)-(p.jump?8:0),k=Math.min(1,(2.2-p.emote.t)*8);
  const w=Math.round(14*k),h=Math.round(11*k);if(w<4)return;
  ctx.fillStyle='#0b0810';ctx.fillRect(px-w/2-1,py-h-1,w+2,h+2);ctx.fillStyle='#ffffff';ctx.fillRect(px-w/2,py-h,w,h);ctx.fillRect(px-1,py,3,2);ctx.fillRect(px,py+2,1,1);
  if(k>=1)ctx.drawImage(EMO_IMG[p.emote.id],px-4,py-9);
}
/* Rastro de passos: cada aparelho cria as partículas a partir do movimento que vê (não vai pela rede) */
function updateDust(vs){
  for(const p of G.players){
    if(!p.alive||!p.steps||p.steps==='none'||p.spirit){p.dustP=null;continue;}
    if(p.shade>0&&!vs.includes(p)){p.dustP=null;continue;}
    const last=p.dustP;p.dustP={x:p.x,y:p.y};if(!last)continue;
    p.dustD+=Math.hypot(p.x-last.x,p.y-last.y);
    if(p.dustD>=0.3&&!p.jump&&!p.jr){p.dustD=0;G.dust.push({k:p.steps,x:p.x*T+8+(Math.random()-0.5)*6,y:p.y*T+13,z:p.z|0,b:G.clock,n:G.dust.length+p.id});}
  }
  G.dust=G.dust.filter(d=>G.clock-d.b<1);if(G.dust.length>120)G.dust.splice(0,G.dust.length-120);
}
const RAINBOW=['#ff5b69','#ff9f1c','#ffd23f','#72dd8f','#4aa8ff','#b57bff'];
function drawDust(z){
  for(const d of G.dust){
    if(d.z!==z)continue;
    const a=G.clock-d.b,f=1-a,x=Math.round(d.x),y=Math.round(d.y-a*8);
    ctx.globalAlpha=Math.max(0,f);
    switch(d.k){
      case 'poeira':ctx.fillStyle='#d9cdb8';ctx.fillRect(x-1,Math.round(d.y-a*3),2+Math.round(a*3),2);break;
      case 'estrelas':ctx.fillStyle=Math.floor(a*12)%2?'#ffffff':'#ffd23f';ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3);break;
      case 'bolhas':ctx.strokeStyle='#bfe9ff';ctx.lineWidth=1;ctx.strokeRect(x-1.5,y-1.5,3,3);break;
      case 'coracoes':ctx.fillStyle='#ff6fa8';ctx.fillRect(x-2,y,2,1);ctx.fillRect(x+1,y,2,1);ctx.fillRect(x-2,y+1,5,1);ctx.fillRect(x-1,y+2,3,1);ctx.fillRect(x,y+3,1,1);break;
      case 'fogo':ctx.fillStyle=a<0.25?'#fff3c4':a<0.45?'#ffb02e':'#ff5a2a';ctx.fillRect(x-1,y,2,2);break;
      case 'arcoiris':ctx.fillStyle=RAINBOW[d.n%6];ctx.fillRect(x-1,Math.round(d.y-a*4),3,2);break;
    }
  }
  ctx.globalAlpha=1;
}
/* Item ruim no chão: moldura vermelha piscando e seta para baixo, para não confundir com melhoria */
function drawBad(px,py){
  const on=Math.floor(G.clock*6)%2;ctx.fillStyle=on?'#ff3b4e':'#8f1020';
  ctx.fillRect(px,py,16,1);ctx.fillRect(px,py+15,16,1);ctx.fillRect(px,py,1,16);ctx.fillRect(px+15,py,1,16);
  ctx.fillStyle='#ff3b4e';ctx.fillRect(px+11,py-3,5,4);ctx.fillStyle='#ffffff';ctx.fillRect(px+13,py-2,1,2);ctx.fillRect(px+12,py-1,3,1);
}
/* Desenha um piso inteiro: chão, blocos, itens, bombas, chamas, efeitos e jogadores desse piso */
function drawScene(z,vs){
  useLevel(z);
  const t=z===1?TILES_UP[G.mi]:G.alt?TILES_ALT[G.mi]:TILES[G.mi];
  ctx.drawImage(G.bg,0,0);
  if(z===0){
    for(const v of G.vents){if(v.t<1.6&&Math.floor(v.t*8)%2===0){ctx.fillStyle='rgba(255,120,40,.55)';ctx.fillRect(v.x*T+2,v.y*T+3,12,10);ctx.fillStyle='#ffd23f';ctx.fillRect(v.x*T+6,v.y*T+6,4,4);}}
    for(const pd of G.pads){ // portal com a cor do par; pisca nos 2 s antes de trocar
      if(G.pairT<2&&Math.floor(G.pairT*8)%2)continue;
      ctx.globalAlpha=0.55+0.25*Math.sin(G.clock*4);ctx.fillStyle=pd.col;ctx.fillRect(pd.x*T+4,pd.y*T+4,8,8);ctx.globalAlpha=1;
      ctx.fillStyle='#ffffff';ctx.fillRect(pd.x*T+7,pd.y*T+7,2,2);
    }
    if(G.M.belts){ // listras andando no sentido da esteira; piscam nos 3 s antes de inverter
      const ph=Math.floor((G.clock*BELT_SPEED*16)%8),warn=G.beltT<3&&Math.floor(G.beltT*6)%2;
      ctx.fillStyle=warn?'#ff5b69':'#ffd23f';
      for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const d=beltDir(x,y);if(!d||G.grid[y][x])continue;const [dx,dy]=DIRV[d];
        for(const k of [ph,ph+8]){const o=dx>0||dy>0?k:15-k,cx=x*T+(dx?o:8),cy=y*T+(dy?o:8);ctx.fillRect(cx-(dx?0:3),cy-(dy?0:3),dx?1:6,dy?1:6);}}
    }
    for(const l of G.lanes)if(l.t<0.7&&Math.floor(l.t*10)%2===0){ // aviso de onda chegando no começo do caminho
      ctx.fillStyle='rgba(120,200,255,.7)';const x=(l.x0-l.dx*0.4)*T,y=(l.y0-l.dy*0.4)*T;ctx.fillRect(x+3,y+11,10,2);ctx.fillRect(x+5,y+8,6,2);}
    for(const w of G.waves){const q=waveXY(w),bob=Math.floor(G.clock*8)%2;ctx.globalAlpha=0.92;ctx.drawImage(WAVE[q.d],Math.round(q.x*T),Math.round(q.y*T)-bob);ctx.globalAlpha=1;}
    for(const m of G.mags){ // ímã e partículas sendo puxadas na linha da frente
      const [dx,dy]=DIRV[m.d];ctx.fillStyle='rgba(120,200,255,.6)';
      for(let i=1;i<=3;i++){const x=m.x+dx*i,y=m.y+dy*i;if(!inner(x,y)||G.grid[y][x])break;const k=1-((G.clock*2+i*0.33)%1);ctx.fillRect(Math.round((m.x+dx*i*k)*T+7),Math.round((m.y+dy*i*k)*T+7),2,2);}
      if(m.spin>0){m.spin-=1/60;ctx.save();ctx.translate(m.x*T+8,m.y*T+8);ctx.rotate(-m.spin*2*Math.PI);ctx.drawImage(MAG[m.d],-8,-8);ctx.restore();}
      else ctx.drawImage(MAG[m.d],m.x*T,m.y*T);
    }
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const v=G.grid[y][x];
    if(v===2&&G.clock-G.riseT[y][x]<SPROUT_RISE){const k=(G.clock-G.riseT[y][x])/SPROUT_RISE,h=Math.max(1,Math.round(16*k));ctx.drawImage(t.soft,0,0,16,16,x*T,y*T+16-h,16,h);} // brotando: cresce de baixo para cima
    else if(v===2){ctx.drawImage(t.soft,x*T,y*T);if(y<H-1&&G.grid[y+1][x]!==1){ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(x*T+1,(y+1)*T,15,2);ctx.fillStyle='rgba(0,0,0,.1)';ctx.fillRect(x*T+1,(y+1)*T+2,15,1);}}
    else if(v===1&&!G.baseHard[y][x]){const k=Math.min(1,(G.clock-G.fallT[y][x])/0.22);ctx.drawImage(t.hard,x*T,Math.round(y*T-(1-k)*20));}
    const u=G.pu[y][x];if(u&&G.puT[y][x]<=G.clock&&ICONS[u]){const bob=Math.floor(G.clock*4)%2;ctx.drawImage(ICONS[u],x*T,y*T-bob);if(ITEMS[u].bad)drawBad(x*T,y*T-bob);}
  }
  const here=o=>(o.z|0)===z;
  if(z===0){drawSprouts();drawShipWarn();}
  for(const b of G.bombs)if(!b.dead&&!b.held&&here(b)){const v=bombVis(b);if(v.h<=0)drawBomb(b,v.x*T+8,v.y*T+9);}
  if(G.pend)for(const b of G.pend)if(here(b))drawBomb(b,b.x*T+8,b.y*T+9); // bomba prevista do convidado, até o anfitrião confirmar
  if(z===0)for(const s of G.saws){const f=Math.floor(G.clock*20)%2;ctx.drawImage(SAW[f],Math.round(s.x*T),Math.round(s.y*T));}
  drawFlames();
  for(const f of G.fx){
    if(!here(f))continue;
    if(f.type==='gust'){ctx.fillStyle=`rgba(255,255,255,${f.t*2})`;for(let i=1;i<=4;i++){const k=(1-f.t/0.35)*2;const x=(f.x+f.dx*(i+k-1))*T+8,y=(f.y+f.dy*(i+k-1))*T+8;ctx.fillRect(x-(f.dy?3:5),y-(f.dx?3:5),f.dy?6:10,f.dx?6:10);}}
    else if(f.type==='tp'){ctx.strokeStyle=`rgba(56,225,214,${f.t*2.5})`;ctx.lineWidth=2;const r=(0.4-f.t)*30+3;ctx.strokeRect(f.x*T+8-r,f.y*T+8-r,r*2,r*2);}
    else if(f.type==='fallb'){const s=f.t/0.4,sz=Math.max(1,Math.round(16*s));ctx.drawImage(f.wave?BOMB_W:BOMB,f.x*T+8-sz/2,f.y*T+9-sz/2,sz,sz);}
    else if(f.type==='bones'){const k=(0.6-f.t)/0.6;ctx.fillStyle='#ece6d2';for(let i=0;i<7;i++){const a=i*0.9+0.3,r=3+k*14;ctx.fillRect(Math.round(f.x*T+8+Math.cos(a)*r)-1,Math.round(f.y*T+8+Math.sin(a)*r*0.7+k*k*8),i%2?3:2,i%3?1:2);}} // esqueleto desmanchando
    else if(f.type==='land'){ctx.fillStyle=`rgba(255,255,255,${f.t*1.5})`;const r=Math.round((0.4-f.t)*20)+3;ctx.fillRect(f.x*T+8-r,f.y*T+13,r*2,2);}
    else if(f.type==='zap'){ // raio do Pulsar
      ctx.fillStyle=Math.floor(G.clock*30)%2?'#f2f26b':'#ffffff';
      for(let i=0;i<=f.n*8;i+=2){const ox=f.dx?i:((i/2)%2?2:-2),oy=f.dy?i:((i/2)%2?2:-2);ctx.fillRect(f.x*T+8+(f.dx?f.dx*i:ox)-1,f.y*T+8+(f.dy?f.dy*i:oy)-1,2,2);}
    }
  }
  drawDust(z);
  if(z===0&&G.skels)drawSkels();
  G.players.filter(here).sort((a,b)=>a.y-b.y).forEach(p=>drawPlayer(p,vs));
  G.players.filter(here).forEach(p=>drawEmote(p,vs));
  for(const f of G.fx)if(here(f)&&f.type==='drop'&&ICONS[f.k]){const k=1-f.t/0.4,x=(f.fx+(f.x-f.fx)*k)*T,y=(f.fy+(f.y-f.fy)*k)*T-Math.sin(Math.PI*k)*12;ctx.drawImage(ICONS[f.k],Math.round(x),Math.round(y));}
  for(const b of G.bombs)if(!b.dead&&!b.held&&here(b)){const v=bombVis(b);if(v.h>0){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(Math.round(v.x*T)+4,Math.round(v.y*T)+12,8,2);drawBomb(b,v.x*T+8,v.y*T+9-v.h);}}
}
/* Breu: se todos que olham a tela estão no escuro, só aparece um círculo de 4 casas em volta de cada um */
const DARK=mk(W*T,H*T);
function drawDarkness(vs){
  const on=vs.filter(p=>p.alive);
  if(!on.length||!on.every(p=>p.blind>0))return;
  const g=DARK.getContext('2d');
  g.globalCompositeOperation='source-over';g.clearRect(0,0,W*T,H*T);g.fillStyle='#05030b';g.fillRect(0,0,W*T,H*T);
  g.globalCompositeOperation='destination-out';
  for(const p of on){
    const cx=p.x*T+8,cy=p.y*T+8,r=(BLIND_R+0.5)*T,gr=g.createRadialGradient(cx,cy,r*0.7,cx,cy,r);
    gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr;g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.fill();
  }
  g.globalCompositeOperation='source-over';
  ctx.drawImage(DARK,0,0);
}
/* Piso que a tela mostra: o de quem está olhando (no Sobrado). Do térreo não se vê o andar de cima;
   de cima, o térreo aparece escurecido pelos buracos */
function viewLevel(vs){
  if(G.levels.length<2)return 0;
  const v=vs.find(p=>p.alive)||vs[0];
  return v?(v.z|0):0;
}
function render(){
  if(!G)return;
  const vs=viewers(),V=viewLevel(vs);
  updateDust(vs);
  ctx.save();
  if(G.shake>0&&save.shake)ctx.translate(Math.round((Math.random()-0.5)*4),Math.round((Math.random()-0.5)*4));
  if(V===1){drawScene(0,vs);ctx.fillStyle='rgba(8,6,14,.35)';ctx.fillRect(0,0,W*T,H*T);drawScene(1,vs);}
  else drawScene(0,vs);
  drawDarkness(vs);
  ctx.restore();
  useLevel(0);
}
