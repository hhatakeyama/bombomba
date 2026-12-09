/* ---------- Bomba, serra, estrela, itens ---------- */
/* Bomba no estilo do logo: esfera azul-noite com contorno preto, sombra embaixo à direita, brilho branco
   em cima à esquerda, tampa de metal e pavio; a faísca é desenhada na hora (drawBomb) */
const BOMB=mk(16,16,g=>{
  ell(g,7.5,9.5,6.5,6.3,'#0b0810');ell(g,7.5,9.5,5.5,5.3,'#2a2f62');ell(g,8.4,10.4,4.4,4.1,'#1c2048');ell(g,6.6,8.6,3.6,3.4,'#3d4590');
  P(g,4,6,'#8c95e0',2,1);P(g,4,7,'#8c95e0');P(g,5,5,'#ffffff',2,1);P(g,4,6,'#ffffff');
  P(g,6,2,'#0b0810',4,3);P(g,7,3,'#8a90a8',2,1);P(g,7,2,'#c7ccdf',2,1);
  P(g,9,1,'#c9a26a');P(g,10,0,'#c9a26a');P(g,10,1,'#7a5530');
});
const BOMB_W=mk(16,16,g=>{g.drawImage(BOMB,0,0);P(g,2,10,'#0b0810',12,3);P(g,3,11,'#38e1d6',10,1);P(g,4,11,'#b9fff8',3,1);}); // Onda: faixa verde-água
const SAW=[0,1].map(f=>mk(16,16,g=>{
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2+(f?Math.PI/8:0);P(g,Math.round(8+Math.cos(a)*6.3-1),Math.round(8+Math.sin(a)*6.3-1),'#e9eef3',2,2);}
  ell(g,8,8,5.6,5.6,'#3a3f46');ell(g,8,8,4.8,4.8,'#c2c9d1');ell(g,8,8,2,2,'#5b626b');P(g,5,5,'#ffffff');P(g,f?10:5,f?5:10,'#8a929b');
}));
const STAR=mk(5,5,g=>{P(g,2,0,'#ffd23f');P(g,1,1,'#ffd23f',3,3);P(g,0,2,'#ffd23f',5,1);P(g,2,4,'#ffd23f');P(g,2,2,'#fff3c4');});
const GLYPH={
  bomb:{bg:'#4f6ef0',rows:[".....yy.","....y...","..xxxx..",".xxxxxx.",".xwxxxx.",".xxxxxx.",".xxxxxx.","..xxxx.."],pal:{x:'#16121e',y:'#ffd23f',w:'#ffffff'}},
  fire:{bg:'#ef5f3a',rows:["...y....","...yy...","..yyy.y.","..yoyyy.",".yyooyy.",".yoooyy.",".yoowoy.","..yooy.."],pal:{y:'#ffd23f',o:'#fff3c4',w:'#ffffff'}},
  speed:{bg:'#33b865',rows:["........","x...x...","xx..xx..",".xx..xx.","..xx..xx",".xx..xx.","xx..xx..","x...x..."],pal:{x:'#ffffff'}},
  wave:{bg:'#2a9fa6',rows:["..xxxx..",".x....x.","x..yy..x","x.y..y.x","x.y..y.x","x..yy..x",".x....x.","..xxxx.."],pal:{x:'#ffffff',y:'#b9fff8'}},
  jump:{bg:'#8f5fe0',rows:["...xx...","..xxxx..",".xxxxxx.","...xx...","yyyyyyyy",".y....y.","yyyyyyyy",".y....y."],pal:{x:'#ffffff',y:'#ffd23f'}},
  punch:{bg:'#d6453f',rows:["........",".xxxxx..","xxxxxxx.","xwxwxwx.","xxxxxxxx","xxxxxxxx",".xxxxxx.","..xxxx.."],pal:{x:'#ffe0c2',w:'#b5674a'}},
  kick:{bg:'#9a6b3a',rows:["..xxx...","..xxx...","..xxx...","..xxx...","..xxxxx.",".xxxxxxx",".xxxxxxx",".ww..www"],pal:{x:'#ffffff',w:'#ffd23f'}},
  glove:{bg:'#e2589b',rows:[".x.x.x..",".x.x.x..",".x.x.xx.",".xxxxxx.","xxxxxxx.","xxxxxxx.",".xxxxx..","..www..."],pal:{x:'#ffffff',w:'#ffd23f'}},
  remote:{bg:'#c23b3b',rows:["..x.....","...x....","....x...",".xxxxxx.",".xwxxwx.",".xxxxxx.",".xyyyyx.",".xxxxxx."],pal:{x:'#ffffff',w:'#ffd23f',y:'#ff8a8a'}},
  blind:{bg:'#1b1530',rows:["...xxx..","..xx....",".xx.....",".xx.....",".xx.....",".xx.....","..xx....","...xxx.."],pal:{x:'#cfc6ff'}},
  shadow:{bg:'#2a2342',rows:["..xxxx..",".xxxxxx.",".xyxxyx.",".xxxxxx.",".xxxxxx.",".xxxxxx.",".x.xx.x.","........"],pal:{x:'rgba(255,255,255,.6)',y:'#2a2342'}},
  slow:{bg:'#6b4a2b',rows:["........","...xxx..","..x..yx.",".x.yy.x.",".x.y..x.","..xxxx..","xxxxxxxx","........"],pal:{x:'#e9d3a8',y:'#b88a55'}},
  weak:{bg:'#3b6fb5',rows:["...x....","...x....","..xxx...",".xxxxx..",".xxyxx..","..xxx...","........","..ffff.."],pal:{x:'#bfe3ff',y:'#ffffff',f:'#ff8a2a'}},
  shield:{bg:'#2f7fd6',rows:["..xxxx..",".x....x.","x..w...x","x.w....x","x......x","x......x",".x....x.","..xxxx.."],pal:{x:'#bfe9ff',w:'#ffffff'}},
  pull:{bg:'#b8323c',rows:["x.....x.","xx...xx.","x.x.x.x.","x..x..x.","x.....x.","w.....w.","........","..yyy..."],pal:{x:'#ffffff',w:'#c9d1db',y:'#ffd23f'}},
  lock:{bg:'#5b5f6b',rows:["..xxxx..",".x....x.",".x....x.","yyyyyyyy","yyywwyyy","yyywwyyy","yyyyyyyy","........"],pal:{x:'#d8dde6',y:'#ffd23f',w:'#3a2a10'}},
  pierce:{bg:'#3d4656',rows:["........","...xxxwo",".xxxxxwo","xxxxxxwo",".xxxxxw.","..yyy...",".yy.yy..","..yyy..."],pal:{x:'#c9d1db',w:'#ffd23f',o:'#0b0810',y:'#c98a4b'}},
  rev:{bg:'#7a3fb8',rows:["..x.....",".xxxxxx.","..x.....","........","........",".....y..",".yyyyyy.",".....y.."],pal:{x:'#ffffff',y:'#ffd23f'}},
};
const ICONS={};
/* Ícone de item no estilo do logo: contorno preto com cantos recortados, fundo com luz em cima e sombra
   embaixo, desenho com sombra preta de 1 px e um brilho branco no canto */
for(const k in GLYPH){const I=GLYPH[k];ICONS[k]=mk(16,16,g=>{
  P(g,2,1,'#0b0810',12,14);P(g,1,2,'#0b0810',14,12);P(g,2,2,I.bg,12,12);
  P(g,2,2,'rgba(255,255,255,.38)',12,1);P(g,2,3,'rgba(255,255,255,.16)',1,10);P(g,2,13,'rgba(0,0,0,.35)',12,1);P(g,13,3,'rgba(0,0,0,.2)',1,10);
  I.rows.forEach((r,y)=>{for(let x=0;x<8;x++)if(I.pal[r[x]])P(g,5+x,5+y,'rgba(11,8,16,.55)');});
  I.rows.forEach((r,y)=>{for(let x=0;x<8;x++){const col=I.pal[r[x]];if(col)P(g,4+x,4+y,col);}});
  P(g,11,3,'#ffffff');P(g,12,4,'rgba(255,255,255,.6)');
});}
