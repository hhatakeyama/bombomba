/* ---------- Pixel helpers ---------- */
function mk(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;fn&&fn(g);return c;}
function P(g,x,y,col,w=1,h=1){g.fillStyle=col;g.fillRect(x,y,w,h);}
function rnd(i){const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);}
function ell(g,cx,cy,rx,ry,col){for(let y=0;y<16;y++)for(let x=0;x<16;x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)P(g,x,y,col);}}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function rot(c,dir){const ang={up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2}[dir];return mk(16,16,g=>{g.translate(8,8);g.rotate(ang);g.drawImage(c,-8,-8);});}
/* Fonte 3×5 para etiquetas na arena */
const FONT={P:['111','101','111','100','100'],C:['111','100','100','100','111'],U:['101','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],'3':['111','001','011','001','111'],'4':['101','101','111','001','001']};
function pixText(g,txt,x,y,col){g.fillStyle=col;[...txt].forEach((ch,i)=>{const f=FONT[ch];if(!f)return;f.forEach((r,ry)=>{for(let rx=0;rx<3;rx++)if(r[rx]==='1')g.fillRect(x+i*4+rx,y+ry,1,1);});});}

/* ---------- Sprites dos personagens ---------- */
const HEAD=["................",".....oooooo.....","....ollbbbbo....","...olbbaabbbo...","...olbbbbbbdo..."];
const FACE_F=["...obssssssbo...","...obsessesbo...","...obssssssbo..."];
const FACE_B=["...obbbbbbbbo...","...obbbbbbbbo...","...odbbbbbbdo..."];
const FACE_S=["...obbbsssssso..","...obbbsseseso..","...obbbsssssso.."];
const BODY=["....oddddddo....","...olbbbbbbdo...","...obbbaabbdo...","...odbbbbbbdo...","....oddddddo...."];
const FEET=[["....oddooddo....","....oooooooo....","................"],["...oddo..oddo...","...oooo..oooo...","................"]];
const SPR_CACHE={};
/* Mistura uma cor com branco (k = 0 a 1), para o brilho dos bonecos */
function lighten(hex,k){const n=parseInt(hex.slice(1),16),m=v=>Math.round(v+(255-v)*k);return '#'+[n>>16,n>>8&255,n&255].map(v=>m(v).toString(16).padStart(2,'0')).join('');}
function charPal(id,skin){const c=CHARS[id]||CHARS.faisca,s=SKINS[skin]||SKINS.padrao;return{o:'#0b0810',l:lighten(s.b||c.b,0.45),b:s.b||c.b,d:s.d||c.d,a:c.a,s:'#2a2342',e:'#fff3c4',w:'#ffffff'};}
function drawRows(rows,pal,flip){return mk(16,16,g=>{rows.forEach((r,y)=>{r=r.padEnd(16,'.');for(let x=0;x<16;x++){const ch=r[x];if(ch==='.'||!pal[ch])continue;P(g,flip?15-x:x,y,pal[ch]);}});});}
/* Acessórios das skins temáticas, desenhados por cima do boneco (espelhados quando ele olha para a esquerda) */
function drawAcc(c,acc,dir){
  if(!acc)return c;
  const g=c.getContext('2d'),flip=dir==='left',side=dir==='left'||dir==='right',o='#0b0810';
  const p=(x,y,col,w=1,h=1)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)P(g,flip?15-(x+i):x+i,y+j,col);};
  switch(acc){
    case 'anjo':p(5,0,'#ffe066',6,1);p(4,0,'#c9a227');p(11,0,'#c9a227');p(1,9,'#ffffff',2,3);p(0,10,'#e6e1ff');if(!side){p(13,9,'#ffffff',2,3);p(15,10,'#e6e1ff');}break;
    case 'urso':p(3,0,o,3,3);p(10,0,o,3,3);p(4,1,'#e3b07a');p(11,1,'#e3b07a');break;
    case 'gato':p(4,0,o);p(3,1,o,3,1);p(4,1,'#ffb3c7');p(11,0,o);p(10,1,o,3,1);p(11,1,'#ffb3c7');if(dir==='down'){p(1,6,'#ffffff',2,1);p(13,6,'#ffffff',2,1);p(1,8,'#ffffff',2,1);p(13,8,'#ffffff',2,1);}break;
    case 'coelho':for(const x of [4,10]){p(x,0,o,2,1);p(x,1,'#f4f4f4');p(x+1,1,'#ffb3c7');p(x,2,'#f4f4f4');p(x+1,2,'#ffb3c7');}break;
    case 'panda':p(3,0,'#1d1d26',3,3);p(10,0,'#1d1d26',3,3);break;
    case 'dragao':p(4,0,'#f6e7b0',1,2);p(11,0,'#f6e7b0',1,2);if(dir==='up'){p(7,9,'#f6e7b0',2,1);p(7,11,'#f6e7b0',2,1);}if(side){p(1,12,'#2f7a3a',2,1);p(0,11,'#2f7a3a');}break;
    case 'ninja':p(3,4,'#e23b3b',10,1);if(dir!=='down'){p(side?1:13,4,'#e23b3b',2,1);p(side?0:15,5,'#e23b3b');}break;
  }
  return c;
}
function frames(id,skin){
  const key=id+'|'+skin;if(SPR_CACHE[key])return SPR_CACHE[key];
  const pal=charPal(id,skin),out={},faces={down:FACE_F,up:FACE_B,right:FACE_S,left:FACE_S},acc=(SKINS[skin]||{}).acc;
  for(const dir of DIR_IDS)out[dir]=FEET.map(f=>drawAcc(drawRows([...HEAD,...faces[dir],...BODY,...f],pal,dir==='left'),acc,dir));
  return SPR_CACHE[key]=out;
}
