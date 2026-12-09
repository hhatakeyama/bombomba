/* ---------- Tiles por mapa ---------- */
function drawFloor(g,M,v){
  const [a,b,c]=M.floor;P(g,0,0,a,16,16);
  const s=v*37+M.id.length*11;
  switch(M.style){
    case 'feno':
      for(let i=0;i<4;i++){const x=(rnd(s+i)*13)|0,y=(rnd(s+i*5+2)*13)|0;P(g,x,y+1,b);P(g,x+1,y,b);P(g,x+2,y+1,b);}
      if(v===2){P(g,4,5,'#f6e27a');P(g,11,10,'#ffffff');P(g,10,11,'#ffffff');}
      if(v===3){P(g,6,9,c,2,1);P(g,12,3,c);}
      break;
    case 'neve':
      for(let i=0;i<5;i++)P(g,(rnd(s+i)*15)|0,(rnd(s+i*3+1)*15)|0,b);
      if(v%2)P(g,2,11,b,5,1);if(v===2)P(g,9,4,c,2,1);
      break;
    case 'rocha':
      P(g,0,0,b,16,1);P(g,0,0,b,1,16);
      for(let i=0;i<3;i++)P(g,(rnd(s+i)*14)|0,(rnd(s+i*7)*14)|0,b,2,1);
      if(v===1){P(g,4,6,c);P(g,5,7,c);P(g,6,7,c);P(g,7,8,'#a8401f');}
      if(v===3){P(g,10,3,c);P(g,11,4,c);}
      break;
    case 'caixa':
      P(g,0,0,b,16,1);P(g,0,0,b,1,16);
      [[2,2],[13,2],[2,13],[13,13]].forEach(([x,y])=>{P(g,x,y,c);P(g,x+1,y+1,b);});
      if(v===3){for(let i=0;i<16;i+=4){P(g,i,7,'#c9a227',2,2);P(g,i+2,7,'#2b2f38',2,2);}}
      if(v===1)P(g,5,9,c,6,1);
      break;
    case 'praia':if(v===3){P(g,3,11,'#7fd6e8',10,1);P(g,5,12,'#bfeaf2',6,1);} // espuma de onda chegando
    case 'areia':
      for(let i=0;i<6;i++)P(g,(rnd(s+i)*15)|0,(rnd(s+i*3+1)*15)|0,b);
      if(v===1){P(g,5,9,c,2,1);P(g,6,10,b);}
      if(v===2){P(g,10,4,c);P(g,11,4,b);P(g,3,12,c,2,1);}
      if(v===3){for(let x=1;x<15;x+=3)P(g,x,7+(x%2),b);}
      break;
    case 'doce':
      for(let i=0;i<5;i++){const cs=['#ffffff','#7fd3ff','#ffe066','#9be37b','#c58bff'];P(g,(rnd(s+i)*14)|0,(rnd(s+i*3+1)*15)|0,cs[(i+v)%5],2,1);}
      if(v===1)P(g,2,12,b,5,1);if(v===3){P(g,9,3,c,3,1);P(g,10,4,c);}
      break;
    case 'lajota':case 'porao':
      P(g,0,0,b,16,1);P(g,0,8,b,16,1);P(g,0,0,b,1,8);P(g,8,8,b,1,8);
      P(g,1,1,c,7,1);P(g,9,9,c,6,1);
      if(v===1){P(g,4,3,b,2,1);P(g,5,4,b);}
      if(v===2){P(g,11,12,'#6f8f5a',2,1);P(g,12,11,'#6f8f5a');}
      if(v===3)P(g,3,11,b,3,1);
      break;
    case 'navio':P(g,0,0,'rgba(0,0,0,.12)',1,16);if(v===1){P(g,6,6,c,1,1);P(g,9,6,c,1,1);} // convés: tábuas com pregos
    case 'tabua':case 'assoalho':{
      for(const y of [3,8,13])P(g,0,y,b,16,1);
      const o=(v*5)%16;P(g,o,0,b,1,3);P(g,(o+7)%16,4,b,1,4);P(g,(o+3)%16,9,b,1,4);P(g,(o+11)%16,14,b,1,2);
      P(g,(o+2)%16,1,c);P(g,(o+9)%16,6,c);P(g,(o+5)%16,11,c);
      break;}
    case 'cova': // grama escura com folhinhas secas e terra de cova
      for(let i=0;i<5;i++){const x=(rnd(s+i)*15)|0,y=(rnd(s+i*5+2)*14)|0;P(g,x,y,c,1,2);}
      if(v===1){P(g,3,9,'#3a2c1e',10,4);P(g,4,8,'#4a3826',8,1);P(g,4,10,'#2a1f14',3,1);}
      if(v===2){P(g,10,4,'#7a5a2a',2,1);P(g,4,12,'#7a5a2a');}
      if(v===3){for(let x=1;x<15;x+=4)P(g,x,6+(x%3),b,2,1);}
      break;
    case 'horta': // terra com sulcos
      P(g,0,4,b,16,2);P(g,0,11,b,16,2);P(g,0,6,c,16,1);P(g,0,13,c,16,1);
      for(let i=0;i<3;i++)P(g,(rnd(s+i)*15)|0,7+((rnd(s+i*3)*3)|0),c,1,1);
      if(v===2){P(g,5,3,'#72dd8f');P(g,6,2,'#4f7f42');}
      break;
    default:
      for(let i=0;i<4;i++)P(g,(rnd(s+i)*14)|0,(rnd(s+i*5+2)*15)|0,b,2,1);
      if(v===1){P(g,4,4,b);P(g,5,5,b);P(g,6,5,b);P(g,7,6,b);}
      if(v===2){P(g,11,10,c);P(g,12,9,'#b78cff');}
      if(v===3)P(g,2,12,c,2,1);
  }
}
function drawHard(g,M){
  const [l,m,d]=M.hard;
  if(M.style==='navio'){ // barril com aros de ferro sobre o convés
    P(g,0,0,M.floor[1],16,16);ell(g,8,9,7,6.8,'#3a2412');ell(g,8,8.7,6.2,6,'#8a5a2e');ell(g,7,7.6,4.2,4.4,'#a8723c');
    P(g,2,5,m,12,2);P(g,2,11,m,12,2);P(g,2,5,l,12,1);P(g,2,11,l,12,1);P(g,5,3,'#c48a4c',2,1);P(g,0,15,'rgba(0,0,0,.25)',16,1);return;
  }
  if(M.style==='praia'){ // pedra arredondada com musgo sobre a areia
    P(g,0,0,M.floor[0],16,16);ell(g,8,10,7.4,5.8,'#2f343b');ell(g,8,9.6,6.6,5.2,m);ell(g,6.8,8,4.4,3.4,l);
    P(g,5,6,'#e9eef3',2,1);P(g,10,12,d,3,1);P(g,3,11,'#6f9b4a',3,1);P(g,4,10,'#6f9b4a');P(g,0,15,'rgba(0,0,0,.22)',16,1);return;
  }
  if(M.style==='cova'){ // lápide arredondada com cruz gravada
    P(g,0,0,M.floor[0],16,16);ell(g,8,6.5,6.2,5.6,'#0b0810');P(g,2,6,'#0b0810',12,9);ell(g,8,6.5,5.2,4.6,m);P(g,3,6,m,10,8);
    P(g,4,3,l,4,1);P(g,3,5,l,1,8);P(g,12,6,d,1,8);P(g,7,4,d,2,7);P(g,5,6,d,6,2);P(g,7,4,l,1,1);
    P(g,1,13,d,14,3);P(g,1,13,l,14,1);P(g,1,12,'#5f8a4a',2,1);P(g,12,12,'#5f8a4a',3,1);P(g,4,11,'#5f8a4a',2,1);return;
  }
  if(M.style==='horta'){ // mourão de cerca com arame
    P(g,0,0,M.floor[0],16,16);P(g,5,2,'#2a1a0c',6,13);P(g,6,3,m,4,11);P(g,6,3,l,1,11);P(g,9,3,d,1,11);P(g,5,1,'#2a1a0c',6,2);P(g,6,1,l,4,1);
    P(g,0,6,'#c7ccdf',16,1);P(g,0,10,'#c7ccdf',16,1);P(g,0,7,'rgba(0,0,0,.25)',16,1);P(g,0,11,'rgba(0,0,0,.25)',16,1);return;
  }
  if(M.style==='doce'){ // marshmallow tostado sobre o glacê
    P(g,0,0,M.floor[1],16,16);ell(g,8,11,7.4,4.6,d);P(g,1,5,m,14,6);ell(g,8,10.5,7,3.6,m);ell(g,8,5,7,3.4,l);
    P(g,4,3,'#ffffff',3,1);P(g,2,8,d,2,1);P(g,11,9,d,3,1);P(g,6,11,d,2,1);P(g,0,15,'rgba(0,0,0,.25)',16,1);return;
  }
  P(g,0,0,m,16,16);P(g,0,0,l,16,2);P(g,0,0,l,2,16);P(g,0,14,d,16,2);P(g,14,0,d,2,16);P(g,1,1,l,1,1);
  switch(M.style){
    case 'feno':P(g,5,5,d,3,1);P(g,7,6,d,1,2);P(g,9,10,d,2,1);P(g,2,12,'#4c8a35',3,2);P(g,11,2,'#4c8a35',2,1);break;
    case 'neve':P(g,0,0,'#f4fbff',16,3);P(g,2,3,'#f4fbff',3,1);P(g,9,3,'#f4fbff',4,1);P(g,6,8,l,3,1);P(g,10,10,d,2,1);break;
    case 'rocha':P(g,4,4,l,2,2);P(g,6,6,l,1,1);P(g,9,8,'#8f7fb8',3,1);P(g,10,9,'#8f7fb8',1,2);break;
    case 'caixa':[[3,3],[11,3],[3,11],[11,11]].forEach(([x,y])=>{P(g,x,y,d,2,2);P(g,x,y,l);});P(g,6,6,d,4,4);P(g,6,6,l,3,3);P(g,7,7,m,2,2);break;
    case 'areia':P(g,2,5,d,12,1);P(g,2,10,d,12,1);P(g,4,6,l,3,1);P(g,9,11,l,4,1);P(g,6,3,d,2,1);break;
    case 'lajota':P(g,2,5,d,12,1);P(g,2,9,d,12,1);P(g,7,2,d,1,3);P(g,4,6,d,1,3);P(g,10,6,d,1,3);P(g,7,10,d,1,4);break;
    case 'porao':P(g,4,4,l,2,2);P(g,9,9,d,3,1);P(g,10,10,d,1,2);P(g,3,10,d,2,1);break;
    case 'assoalho':P(g,2,5,d,12,1);P(g,2,10,d,12,1);P(g,4,6,l,3,1);P(g,9,11,l,4,1);break;
    case 'tabua':[[3,3],[11,3],[3,11],[11,11]].forEach(([x,y])=>{P(g,x,y,d,2,2);P(g,x,y,l);});P(g,2,7,d,12,2);for(let x=2;x<14;x+=4)P(g,x,7,'#e0b23a',2,2);break;
    default:P(g,5,4,'#b46cff');P(g,6,5,'#b46cff');P(g,6,6,'#b46cff');P(g,7,7,'#8a4fd6');P(g,8,8,'#b46cff');P(g,10,9,'#8a4fd6');P(g,3,3,l,2,1);
  }
}
function drawSoft(g,M){
  const [a,b,c]=M.soft;
  switch(M.style){
    case 'feno':
      P(g,1,2,c,14,13);P(g,2,3,a,12,11);P(g,2,3,'#ecca6e',12,1);
      for(const y of [6,9,12])P(g,2,y,b,12,1);
      P(g,5,3,c,1,11);P(g,10,3,c,1,11);P(g,3,5,'#ecca6e');P(g,12,8,'#ecca6e');break;
    case 'neve':
      P(g,1,4,c,14,11);P(g,3,2,c,10,2);P(g,2,3,c,12,1);
      P(g,2,4,a,12,10);P(g,4,3,a,8,1);P(g,3,12,b,11,2);P(g,12,6,b,2,7);P(g,5,5,'#ffffff',2,1);P(g,9,8,b,1,1);break;
    case 'rocha':
      ell(g,8,9,7.2,6.4,c);ell(g,7.7,8.6,6.2,5.4,a);ell(g,9.5,10.5,4,3,b);
      P(g,5,5,'#e0915e',2,1);P(g,4,6,'#e0915e');
      P(g,8,6,c);P(g,9,7,c);P(g,9,8,c);P(g,10,9,'#ff9a3a');P(g,6,10,c);P(g,7,11,c);break;
    case 'praia': // castelo de areia com bandeirinha
      P(g,2,6,c,12,9);P(g,3,7,a,10,7);P(g,2,4,c,3,3);P(g,6,4,c,4,3);P(g,11,4,c,3,3);P(g,3,5,a,1,2);P(g,7,5,a,2,2);P(g,12,5,a,1,2);
      P(g,7,1,'#3a2a18',1,4);P(g,8,1,'#ff5b69',3,2);P(g,6,10,c,4,4);P(g,7,11,'#3a2a18',2,3);P(g,4,8,b,1,1);P(g,11,9,b,1,1);break;
    case 'cova': // caixão de madeira com cruz
      P(g,5,1,a,6,1);P(g,4,2,a,8,1);P(g,3,3,a,10,4);P(g,4,7,a,8,4);P(g,5,11,a,6,3);P(g,6,14,a,4,1);
      P(g,5,2,'#c48a52',3,1);P(g,4,3,'#a8743f',1,3);P(g,4,9,b,1,3);P(g,11,4,b,1,4);P(g,6,13,b,4,1);
      P(g,7,4,'#e8d9b0',2,7);P(g,5,6,'#e8d9b0',6,2);P(g,9,5,'rgba(0,0,0,.25)',1,6);break;
    case 'horta': // abóbora com gomos, talo e folha
      ell(g,8,9.5,7.2,5.8,c);ell(g,8,9.3,6.3,5,a);P(g,5,5,b,1,9);P(g,10,5,b,1,9);P(g,4,6,'#ffb25e',1,3);P(g,7,6,'#ffb25e',1,2);
      P(g,7,2,'#2a1a0c',2,3);P(g,7,2,'#4f7f42',2,2);P(g,9,2,'#72dd8f',3,2);P(g,10,1,'#72dd8f',2,1);break;
    case 'navio':
    case 'caixa':
      P(g,1,1,c,14,14);P(g,2,2,a,12,12);
      P(g,2,2,b,12,2);P(g,2,12,b,12,2);P(g,2,2,b,2,12);P(g,12,2,b,2,12);
      for(let i=0;i<8;i++)P(g,4+i,11-i,b,2,1);
      [[3,3],[12,3],[3,12],[12,12]].forEach(([x,y])=>P(g,x,y,c));break;
    case 'areia':
      ell(g,8,10,6.4,5.4,c);ell(g,8,10,5.4,4.4,a);P(g,5,3,c,6,3);P(g,6,3,a,4,3);P(g,4,2,c,8,1);P(g,5,2,'#e08a5c',6,1);
      P(g,3,10,b,10,1);P(g,4,7,'#e08a5c',2,2);P(g,9,13,b,3,1);break;
    case 'doce': // biscoito com gotas de chocolate
      ell(g,8,8.5,7.2,6.6,'#5e3416');ell(g,8,8.2,6.3,5.8,a);ell(g,7.4,7.4,4.5,3.8,'#e6b072');
      [[5,6],[9,5],[10,9],[6,10],[8,8]].forEach(([x,y])=>P(g,x,y,c,2,2));P(g,4,12,b,8,1);break;
    case 'porao': // barril
      ell(g,8,8.5,6,7,c);ell(g,8,8.5,5,6.2,a);P(g,3,4,c,10,1);P(g,3,12,c,10,1);P(g,3,8,b,10,1);P(g,6,2,'#d9a868',4,1);P(g,5,5,'#d9a868',1,6);break;
    case 'assoalho': // caixa de papelão
      P(g,1,2,c,14,13);P(g,2,3,a,12,11);P(g,2,3,'#e0c08a',12,2);P(g,7,3,c,2,11);P(g,3,9,'#5a4224',3,1);P(g,10,6,b,2,1);break;
    case 'lajota':
      ell(g,5,11.5,4.2,3.6,c);ell(g,5,11.3,3.3,2.7,a);ell(g,11,11.5,4.2,3.6,c);ell(g,11,11.3,3.3,2.7,a);
      ell(g,8,6.5,4.7,4,c);ell(g,8,6.3,3.8,3.1,a);P(g,7,4,'#cdd2d5',2,1);P(g,3,10,'#cdd2d5');
      P(g,6,2,'#6f9b4a',4,1);P(g,3,8,'#6f9b4a',2,1);P(g,11,9,'#6f9b4a',2,1);P(g,4,13,b,3,1);P(g,10,13,b,3,1);break;
    case 'tabua':
      for(const [y,x0] of [[2,1],[7,2],[12,1]]){P(g,x0,y,b,12,4);P(g,x0,y+1,a,12,2);P(g,x0+3,y+1,b,3,1);P(g,x0+11,y,'#3e2a14',3,4);P(g,x0+11,y+1,c,3,2);P(g,x0+12,y+1,'#b98a4e');}
      break;
    default:
      P(g,3,14,'#221d38',11,2);
      P(g,4,7,c,3,8);P(g,5,5,c,1,2);P(g,5,8,a,1,6);
      P(g,7,3,c,4,12);P(g,8,1,c,2,2);P(g,8,4,a,1,10);P(g,9,3,b,1,5);
      P(g,11,8,c,3,7);P(g,12,6,c,1,2);P(g,12,9,a,1,5);P(g,8,2,'#ffffff');
  }
}
function rampTile(M){
  const [a,b,c]=M.floor;
  return mk(16,16,g=>{
    P(g,1,0,M.cliff,14,16);
    for(let y=0;y<16;y++){const k=y/15;P(g,2,y,k<0.34?c:k<0.67?a:b,12,1);}
    for(let y=2;y<16;y+=3)P(g,2,y,'rgba(0,0,0,.16)',12,1);
    P(g,7,3,'rgba(255,255,255,.75)',2,1);P(g,6,4,'rgba(255,255,255,.75)');P(g,9,4,'rgba(255,255,255,.75)');P(g,5,5,'rgba(255,255,255,.5)');P(g,10,5,'rgba(255,255,255,.5)');
    P(g,0,0,'rgba(0,0,0,.35)',1,16);P(g,15,0,'rgba(0,0,0,.35)',1,16);
  });
}
/* ---------- Acabamento dos tiles (vale para todas as arenas) ---------- */
/* Granulado: pontinhos claros e escuros espalhados, para o chão não parecer liso */
function grain(g,seed,n,alpha){for(let i=0;i<n;i++){const x=(rnd(seed+i*3.1)*16)|0,y=(rnd(seed+i*7.7+1)*16)|0;P(g,x,y,rnd(seed+i)<0.5?`rgba(0,0,0,${alpha})`:`rgba(255,255,255,${alpha*0.8})`);}}
/* Contorno escuro em volta do desenho e luz na borda de cima (pixel art com volume) */
function rim(g,dark,light){
  let d;try{d=g.getImageData(0,0,16,16).data;}catch(e){return;}
  if(!d||d.length<1024)return;
  const a=(x,y)=>x>=0&&y>=0&&x<16&&y<16&&d[(y*16+x)*4+3]>40;
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    if(!a(x,y)){if(a(x-1,y)||a(x+1,y)||a(x,y-1)||a(x,y+1))P(g,x,y,dark);}
    else if(light&&!a(x,y-1))P(g,x,y,light);
  }
}
/* Parede com volume: luz em cima, face da frente mais escura embaixo, contorno e textura */
function wallFinish(g,seed){
  P(g,0,0,'rgba(255,255,255,.22)',16,1);P(g,0,1,'rgba(255,255,255,.08)',16,1);
  P(g,0,12,'rgba(0,0,0,.18)',16,2);P(g,0,14,'rgba(0,0,0,.32)',16,2);
  P(g,0,13,'rgba(255,255,255,.07)',16,1);
  grain(g,seed,10,0.10);
  P(g,15,0,'rgba(0,0,0,.18)',1,14);
  P(g,0,15,'rgba(11,8,16,.6)',16,1); // linha escura embaixo: separa a parede do chão, como o contorno do logo
}
/* Decorações soltas no chão, sorteadas por casa (uma em cada ~7 casas), no estilo de cada arena */
function decal(g,M,px,py,seed){
  const r=k=>rnd(seed*13.7+k),x=px+2+((r(1)*10)|0),y=py+2+((r(2)*10)|0),[a,b,c]=M.floor;
  switch(M.style){
    case 'feno':{const f=['#ffffff','#ffe066','#ff8fb1','#b78cff'][(r(3)*4)|0];P(g,x,y+2,'#3f7d2c',1,2);P(g,x-1,y+1,f);P(g,x+1,y+1,f);P(g,x,y,f);P(g,x,y+1,'#ffd23f');break;}
    case 'neve':P(g,x,y,'#ffffff');P(g,x-1,y,'rgba(255,255,255,.6)');P(g,x+1,y,'rgba(255,255,255,.6)');P(g,x,y-1,'rgba(255,255,255,.6)');P(g,x,y+1,'rgba(255,255,255,.6)');break;
    case 'rocha':P(g,x,y,'#ff7a2a',2,1);P(g,x+1,y+1,'#ff7a2a');P(g,x+2,y+1,'#c2410c');P(g,x-1,y-1,'#c2410c');break;
    case 'caixa':P(g,x,y,'rgba(0,0,0,.35)',4,2);P(g,x+1,y-1,'rgba(0,0,0,.25)',2,1);P(g,x+1,y,'rgba(120,140,255,.25)',1,1);break;
    case 'areia':P(g,x,y,'#f6efe0',3,2);P(g,x+1,y-1,'#e6c9a0');P(g,x,y+2,'rgba(0,0,0,.18)',3,1);break;
    case 'doce':P(g,x,y,'#ff5b9a',3,3);P(g,x+1,y+1,'#ffffff');P(g,x,y+3,'rgba(0,0,0,.15)',3,1);break;
    case 'lajota':case 'porao':P(g,x,y,'#6f8f5a',2,1);P(g,x+1,y+1,'#5a7a48',2,1);P(g,x-1,y+1,'#6f8f5a');break;
    case 'cova':if(r(3)<0.5){P(g,x,y,'#ece6d2',4,1);P(g,x-1,y-1,'#ece6d2');P(g,x-1,y+1,'#ece6d2');P(g,x+4,y-1,'#ece6d2');P(g,x+4,y+1,'#ece6d2');} // osso
      else{P(g,x,y,'#e8e2cc',2,3);P(g,x,y+3,'rgba(0,0,0,.3)',2,1);P(g,x,y-1,'#ffd23f');P(g,x+1,y-2,'#ff8a2a');}break; // vela
    case 'horta':P(g,x,y+1,'#4f7f42');P(g,x-1,y,'#72dd8f');P(g,x+1,y,'#72dd8f');break; // brotinho
    case 'praia':P(g,x,y,'#f6efe0',3,2);P(g,x+1,y-1,'#ffb3c7');break; // concha
    case 'navio':case 'tabua':case 'assoalho':P(g,x,y,'#3a2a18');P(g,x+4,y,'#3a2a18');P(g,x,y+3,'rgba(0,0,0,.2)',5,1);break;
    default:P(g,x,y,'#b78cff');P(g,x+1,y+1,'#6a3fb8');P(g,x-1,y+1,'#6a3fb8');
  }
}
function makeTiles(M){
  const t={},sd=M.id.length*31+M.id.charCodeAt(0);
  t.floor=[0,1,2,3].map(v=>mk(16,16,g=>{drawFloor(g,M,v);grain(g,sd+v*97,14,0.07);}));
  t.hard=mk(16,16,g=>{drawHard(g,M);wallFinish(g,sd+5);});
  t.soft=mk(16,16,g=>{drawSoft(g,M);rim(g,'rgba(11,8,16,.9)','rgba(255,255,255,.26)');}); // contorno quase preto, como o do logo
  if(M.ice)t.ice=[0,1].map(v=>mk(16,16,g=>{P(g,0,0,M.ice[0],16,16);for(let i=0;i<4;i++)P(g,(3+i*4+v*2)%16,(2+i*3)%16,M.ice[1],3,1);P(g,0,15,'#8ccbe6',16,1);}));
  if(M.vents)t.vent=mk(16,16,g=>{drawFloor(g,M,0);ell(g,8,8,6.5,5.5,'#1a0f0f');ell(g,8,8,5,4,'#4a160c');ell(g,8,8,3,2.4,'#9b2f0f');});
  if(M.pads)t.pad=mk(16,16,g=>{drawFloor(g,M,1);ell(g,8,8,6.5,6.5,'#1b2a33');ell(g,8,8,5.5,5.5,'#8a93a3');ell(g,8,8,4.2,4.2,'#123440');}); // a cor do par é desenhada na hora (muda a cada 15 s)
  // borda própria: casco com amurada no navio, mar com espuma na praia
  if(M.style==='navio')t.edge=mk(16,16,g=>{P(g,0,0,'#4a2c16',16,16);for(const y of [3,8,13])P(g,0,y,'#2e1a0c',16,1);P(g,0,0,'#7a4a24',16,2);P(g,0,1,'#a8723c',16,1);P(g,3,4,'#c9a26a',2,2);P(g,11,9,'#c9a26a',2,2);P(g,0,15,'#1a0f06',16,1);});
  if(M.style==='cova')t.edge=mk(16,16,g=>{P(g,0,0,'#1c2a1a',16,16);P(g,0,11,'#5b606a',16,5);P(g,0,11,'#8a909a',16,1);P(g,0,15,'#2e3138',16,1);P(g,0,3,'#14141b',16,1);P(g,0,8,'#14141b',16,1);for(const x of [1,5,9,13]){P(g,x,1,'#14141b',2,10);P(g,x,0,'#3d3d4a',2,1);P(g,x,1,'#3d3d4a',1,9);}});
  // cripta: mausoléu de pedra com cruz no topo e porta escura (a porta brilha antes de sair um esqueleto)
  if(M.crypts)t.crypt=mk(16,16,g=>{const [l,m,d]=M.hard,o='#0b0810';drawFloor(g,M,0);
    P(g,6,0,o,4,4);P(g,7,0,'#d8d2bf',2,3);P(g,5,1,o,6,2);P(g,6,1,'#d8d2bf',4,1);
    P(g,1,3,o,14,13);P(g,2,4,l,12,2);P(g,2,6,m,12,9);P(g,2,6,'rgba(255,255,255,.18)',12,1);P(g,3,7,l,1,8);P(g,12,7,d,1,8);
    P(g,5,8,d,6,7);P(g,6,9,'#120a1c',4,6);P(g,7,8,'#120a1c',2,1);P(g,6,9,'#2a1d3a',1,6);P(g,3,13,'#5f8a4a',2,1);P(g,11,12,'#5f8a4a',2,1);P(g,1,15,'rgba(11,8,16,.8)',14,1);});
  if(M.style==='praia')t.edge=mk(16,16,g=>{P(g,0,0,'#2f86b8',16,16);P(g,0,0,'#3fa3d6',16,6);P(g,2,3,'#bfeaf2',5,1);P(g,9,9,'#bfeaf2',4,1);P(g,4,12,'#7fd6e8',6,1);P(g,0,7,'#5ab8e0',16,1);});
  if(M.belts)t.belt=mk(16,16,g=>{P(g,0,0,'#23262e',16,16);P(g,0,0,'#3a3f4b',16,1);P(g,0,15,'#14161b',16,1);P(g,0,1,'#2c3039',1,14);P(g,15,1,'#14161b',1,14);for(let i=2;i<14;i+=4)P(g,i,7,'#4a505d',2,2);});
  if(M.ramps){const up=rampTile(M);t.ramp={up,down:rot(up,'down'),left:rot(up,'left'),right:rot(up,'right')};}
  return t;
}
/* Escada entre pisos: degraus com seta (para cima no térreo, para baixo no andar de cima) */
function stairTile(M,up){
  const [a,b,c]=M.floor;
  return mk(16,16,g=>{
    P(g,1,1,'#2a2230',14,14);
    for(let i=0;i<4;i++){P(g,2,2+i*3,i%2?a:c,12,2);P(g,2,4+i*3,'rgba(0,0,0,.35)',12,1);}
    const ar='#ffd23f';if(up){P(g,7,3,ar,2,1);P(g,6,4,ar,4,1);P(g,7,5,ar,2,5);}else{P(g,7,6,ar,2,5);P(g,6,10,ar,4,1);P(g,7,11,ar,2,1);}
  });
}
const TILES=MAPS.map(makeTiles);
/* Visual do mapa depois da troca (Naufrágio: praia) */
const TILES_ALT=MAPS.map(M=>M.alt?makeTiles(Object.assign({},M,M.alt)):null);
const TILES_UP=MAPS.map(M=>M.upper?makeTiles(Object.assign({cliff:'#3a2a18'},M.upper)):null);
/* Ímã (ferradura) apontando para cima; as outras direções são o mesmo desenho girado */
const MAG_UP=mk(16,16,g=>{
  P(g,2,2,'#2a2230',12,13);P(g,3,3,'#d8323c',3,10);P(g,10,3,'#d8323c',3,10);P(g,3,10,'#d8323c',10,3);
  P(g,3,3,'#f0f0f6',3,3);P(g,10,3,'#f0f0f6',3,3);P(g,4,7,'#ff6b6b',1,4);P(g,11,7,'#ff6b6b',1,4);P(g,5,12,'#8f1d26',7,1);
});
const MAG={up:MAG_UP};
['right','down','left'].forEach((d,i)=>MAG[d]=mk(16,16,g=>{g.translate(8,8);g.rotate((i+1)*Math.PI/2);g.drawImage(MAG_UP,-8,-8);}));
/* Ondinha da Correnteza (apontando para a direita; as outras direções são o mesmo desenho girado) */
const WAVE_R=mk(16,16,g=>{
  P(g,1,9,'#1f6fa3',13,5);P(g,3,6,'#2f8fc4',10,4);P(g,6,3,'#3fa7d6',7,4);P(g,9,2,'#58b8e6',4,3);
  P(g,11,2,'#e9f8ff',3,2);P(g,13,4,'#e9f8ff',2,3);P(g,12,7,'#bfe9ff',2,2);P(g,2,13,'#8fd4f5',11,1);P(g,4,8,'#58b8e6',3,1);
});
const WAVE={right:WAVE_R};
['down','left','up'].forEach((d,i)=>WAVE[d]=mk(16,16,g=>{g.translate(8,8);g.rotate((i+1)*Math.PI/2);if(d==='left'){g.scale(1,-1);}g.drawImage(WAVE_R,-8,-8);}));
/* Trampolim: aro escuro e lona elástica */
const TRAMP=mk(16,16,g=>{
  P(g,2,1,'#2b2433',12,14);P(g,1,2,'#2b2433',14,12);P(g,3,3,'#4bd6c4',10,10);P(g,4,4,'#2fae9f',8,8);P(g,5,5,'#4bd6c4',6,6);P(g,7,7,'#ffffff',2,2);
  P(g,2,2,'#f7d24a');P(g,13,2,'#f7d24a');P(g,2,13,'#f7d24a');P(g,13,13,'#f7d24a');
});
TILES.forEach((t,i)=>{const M=MAPS[i];if(M.two){t.stair=stairTile(M,true);TILES_UP[i].stair=stairTile(M.upper,false);}});
