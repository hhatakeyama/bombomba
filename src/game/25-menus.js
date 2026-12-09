/* ---------- Arena: avançar/voltar, miniaturas embaixo, detalhes ao lado ---------- */
/* Miniatura: no Sobrado, o térreo aparece escurecido por baixo do andar de cima */
const THUMBS=MAPS.map((M,i)=>{
  const floor=(g,z)=>{
    const L=buildLayout(i,mulberry(i*99+7+z*13),z),t=z?TILES_UP[i]:TILES[i];
    g.drawImage(bakeBg(i,L,z),0,0);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(L.grid[y][x]===2)g.drawImage(t.soft,x*T,y*T);
  };
  return mk(W*T,H*T,g=>{
    floor(g,0);
    if(M.two){g.fillStyle='rgba(8,6,14,.5)';g.fillRect(0,0,W*T,H*T);floor(g,1);}
    (M.saws||[]).forEach(s=>g.drawImage(SAW[0],s.a[0]*T,s.a[1]*T));
    SPAWNS.forEach(([x,y],k)=>g.drawImage(frames(CHAR_IDS[k],'padrao').down[0],x*T,y*T-3));
  });
});
const MAPCTX={from:'local',i:0};
const mapLabel=i=>i<0?'Aleatório':MAPS[i].name;
/* Card "Aleatório": mosaico de arenas com um ponto de interrogação */
const THUMB_RAND=mk(W*T,H*T,g=>{
  [0,2,7,9].forEach((m,k)=>g.drawImage(THUMBS[m],(k%2)*W*T/2,(k>>1)*H*T/2,W*T/2,H*T/2));
  g.fillStyle='rgba(11,8,16,.62)';g.fillRect(0,0,W*T,H*T);
  const Q=['.###.','#...#','....#','..##.','..#..','.....','..#..'];
  Q.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='#'){g.fillStyle='#3a2a10';g.fillRect(80+x*16+4,48+y*16+4,16,16);g.fillStyle='#ffd23f';g.fillRect(80+x*16,48+y*16,16,16);}}));
});
const thumbOf=i=>i<0?THUMB_RAND:THUMBS[i];
function openMap(from){MAPCTX.from=from;MAPCTX.i=from==='lobby'?NET.mi:save.map;show('map');}
function buildMapScreen(){
  const st=$('#mapStrip');st.textContent='';
[-1,...MAPS.keys()].forEach(i=>{const b=document.createElement('button');b.setAttribute('aria-label',mapLabel(i));b.append(mk(W*T,H*T,g=>g.drawImage(thumbOf(i),0,0)));const s=document.createElement('span');s.textContent=mapLabel(i).toUpperCase();b.append(s);b.addEventListener('click',()=>{sfx('click');MAPCTX.i=i;drawMapScreen();});st.append(b);});
  drawMapScreen();
}
function drawMapScreen(){
  const i=MAPCTX.i,on=MAPS.filter(M=>save.mapsOn.includes(M.id));
  const M=i<0?{name:'Aleatório',tag:'Sorteio',mech:'Cada partida sorteia uma arena entre as habilitadas em Ajustes da partida.',facts:[`${on.length} de ${MAPS.length} arenas no sorteio`,on.map(m=>m.name).join(', ')]}:MAPS[i];
  const g=$('#mapBig').getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(thumbOf(i),0,0);
  $('#mapCount').textContent=i<0?'ARENA SORTEADA':`ARENA ${i+1} DE ${MAPS.length}`;
  $('#mapName').textContent=M.name;
  const tg=$('#mapTag');tg.textContent=M.tag.toUpperCase();tg.className='chiptag'+(M.risk?' risk':M.up?' up':'');
  $('#mapDesc').textContent=M.mech;
  const fl=$('#mapFacts');fl.textContent='';M.facts.forEach(f=>{const li=document.createElement('li');li.textContent=f;fl.append(li);});
  document.querySelectorAll('#mapStrip button').forEach((b,k)=>{k--;b.setAttribute('aria-current',String(k===i));});
}
function mapStep(d){sfx('click');const n=MAPS.length+1;MAPCTX.i=(MAPCTX.i+1+d+n)%n-1;drawMapScreen();}
$('#mapPrev').addEventListener('click',()=>mapStep(-1));
$('#mapNext').addEventListener('click',()=>mapStep(1));
$('#mapBack').addEventListener('click',()=>{sfx('click');show(MAPCTX.from);});
$('#mapGo').addEventListener('click',()=>{
  ac();sfx('click');
  if(MAPCTX.from==='lobby'){NET.mi=MAPCTX.i;hostPublishLobby();show('lobby');return;}
  save.map=MAPCTX.i;persist();
  show('local');
});

/* ---------- Como jogar ---------- */
function buildHelp(){
  $('#helpCtrl').textContent=matchMedia('(pointer:coarse)').matches
    ?'Toque na metade esquerda e arraste para andar. BOMBA solta (segure com a Luva), HAB. usa a habilidade do personagem, AÇÃO usa Soco ou Mola e DETONAR explode a bomba mais antiga do Detonador. O botão de carinha no topo abre os emotes.'
    :`Teclado 1: ${profHint('k1')}. Teclado 2: ${profHint('k2')}. ${keysOf(save.keys.pause)} ou Esc pausa. Com a lista de emotes aberta, 1 a 8 escolhem. No Solo, os dois teclados funcionam.`;
  const draw=(id,fn)=>{const c=$(id);c.width=c.height=16;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,16,16);fn(g);};
  draw('#hStun',g=>{g.drawImage(frames('faisca','padrao').down[0],0,2);g.drawImage(STAR,1,0);g.drawImage(STAR,10,1);});
  draw('#hDrop',g=>{g.drawImage(ICONS.kick,-3,-3,12,12);g.drawImage(ICONS.fire,7,-1,12,12);g.drawImage(ICONS.glove,2,6,12,12);});
  draw('#hGhost',g=>{g.globalAlpha=0.6;g.drawImage(frames('vulto','padrao').down[0],0,0);g.globalAlpha=1;g.fillStyle='#ffd23f';g.fillRect(6,0,4,2);});
  draw('#hSd',g=>{g.drawImage(TILES[0].hard,2,0,12,12);P(g,7,12,'#ff5b69',2,2);P(g,6,13,'#ff5b69',4,1);});
  const box=$('#helpItems');box.textContent='';
  ITEM_IDS.forEach(k=>{const r=document.createElement('div');r.className='item';r.append(iconCopy(k));const d=document.createElement('div');const b=document.createElement('b');b.textContent=ITEMS[k].name;const s=document.createElement('span');s.textContent=ITEMS[k].tip;d.append(b,document.createElement('br'),s);r.append(d);box.append(r);});
}

/* ---------- Controles ---------- */
const KEY_NAMES={Space:'Espaço',Enter:'Enter',Tab:'Tab',Backspace:'Backspace',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',
  ShiftLeft:'Shift esq.',ShiftRight:'Shift dir.',ControlLeft:'Ctrl esq.',ControlRight:'Ctrl dir.',AltLeft:'Alt esq.',AltRight:'Alt dir.',
  Comma:',',Period:'.',Slash:';',Semicolon:'Ç',Quote:'~',BracketLeft:'´',BracketRight:'[',Backslash:']',Minus:'-',Equal:'=',IntlBackslash:'\\',IntlRo:'/',Backquote:"'"};
function keyName(c){if(!c)return '—';if(KEY_NAMES[c])return KEY_NAMES[c];if(/^Key[A-Z]$/.test(c))return c.slice(3);if(/^Digit\d$/.test(c))return c.slice(5);if(/^Numpad/.test(c))return 'Num '+c.slice(6);return c;}
function keysOf(arr){const k=arr.filter(Boolean).map(keyName);return k.length?k.join(' ou '):'(sem tecla)';}
function moveKeys(pf){const K=save.keys[pf];const sets=[0,1].map(i=>['up','left','down','right'].map(id=>K[id][i]?keyName(K[id][i]):'').filter(Boolean).join('')).filter(Boolean);return sets.join(' ou ')||'(sem tecla)';}
function profHint(pf){const K=save.keys[pf];return `${moveKeys(pf)} andam, ${keysOf(K.bomb)} bomba, ${keysOf(K.ability)} habilidade, ${keysOf(K.action)} ação, ${keysOf(K.remote)} detonar, ${keysOf(K.emote)} emotes`;}
function kbHint(pf){const K=save.keys[pf];return `${moveKeys(pf)} · ${keysOf(K.bomb)} bomba · ${keysOf(K.ability)} hab. · ${keysOf(K.action)} ação · ${keysOf(K.remote)} detonar · ${keysOf(K.emote)} emotes`;}
function updateKeyHint(){$('#keys').textContent=`Teclado 1: ${kbHint('k1')}  |  Teclado 2: ${kbHint('k2')}  |  ${keysOf(save.keys.pause)} pausa`;}
function applyTouch(){document.documentElement.style.setProperty('--bs',BTN_SIZES[save.touch.size]);document.body.classList.toggle('joy-hide',!save.touch.ghost);}
let capture=null,ctrlFrom='menu',ctrlProf='k1';
function stopCapture(){if(!capture)return;capture=null;buildBinds();}
function bindArr(pf,id){return pf==='pause'?save.keys.pause:save.keys[pf][id];}
addEventListener('keydown',e=>{
  if(!capture)return;
  e.preventDefault();e.stopImmediatePropagation();
  const {pf,id,slot}=capture;
  if(e.code==='Escape'){stopCapture();return;}
  if(e.code==='Backspace'||e.code==='Delete')bindArr(pf,id)[slot]='';
  else{
    if(!/^[A-Za-z0-9]{1,24}$/.test(e.code)){stopCapture();return;}
    for(const p of PROFS)for(const a of ACTIONS)save.keys[p][a.id]=save.keys[p][a.id].map(c=>c===e.code?'':c);
    save.keys.pause=save.keys.pause.map(c=>c===e.code?'':c);
    bindArr(pf,id)[slot]=e.code;
  }
  persist();rebuildKeys();updateKeyHint();sfx('click');stopCapture();
},true);
function buildBinds(){
  const box=$('#binds');box.textContent='';
  const rows=ACTIONS.map(a=>({pf:ctrlProf,id:a.id,name:a.name,sub:a.sub})).concat([{pf:'pause',id:'pause',name:'Pausar',sub:'Vale para os dois teclados. Esc também pausa'}]);
  for(const r of rows){
    const l=document.createElement('div');l.className='lbl';l.textContent=r.name;
    if(r.sub){const sm=document.createElement('small');sm.textContent=r.sub;l.append(sm);}
    box.append(l);
    [0,1].forEach(slot=>{
      const b=document.createElement('button'),c=bindArr(r.pf,r.id)[slot];
      b.className='kbtn'+(c?'':' empty');b.id=`k-${r.pf}-${r.id}-${slot}`;b.textContent=keyName(c);
      b.setAttribute('aria-label',`${r.name}, tecla ${slot+1}: ${c?keyName(c):'vazia'}`);
      b.addEventListener('click',()=>{stopCapture();capture={pf:r.pf,id:r.id,slot};const nb=$('#'+b.id);nb.classList.add('wait');nb.textContent='APERTE…';});
      box.append(b);
    });
  }
}
function seg(el,opts,cur,onPick){
  el.textContent='';
  opts.forEach(([v,label])=>{const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(v===cur));b.addEventListener('click',()=>{onPick(v);sfx('click');});el.append(b);});
}
/* Abas: Teclado 1, Teclado 2, Controle e Toque (no celular abre direto em Toque) */
let ctrlTab=null;
function buildCtrl(){
  if(!ctrlTab)ctrlTab=matchMedia('(pointer:coarse)').matches?'touch':'k1';
  seg($('#ctrlTabs'),[['k1','TECLADO 1'],['k2','TECLADO 2'],['pad','CONTROLE'],['touch','TOQUE']],ctrlTab,v=>{stopCapture();ctrlTab=v;if(v==='k1'||v==='k2')ctrlProf=v;buildCtrl();});
  const pane=ctrlTab==='k1'||ctrlTab==='k2'?'kb':ctrlTab;
  document.querySelectorAll('#scrCtrl .ctab').forEach(el=>el.hidden=el.dataset.ctab!==pane);
  if(pane==='kb'){ctrlProf=ctrlTab;buildBinds();}
  seg($('#segSize'),[['p','P'],['m','M'],['g','G']],save.touch.size,v=>{save.touch.size=v;persist();applyTouch();buildCtrl();});
  seg($('#segGhost'),[[true,'MOSTRAR'],[false,'ESCONDER']],save.touch.ghost,v=>{save.touch.ghost=v;persist();applyTouch();buildCtrl();});
  $('#rDead').value=save.touch.dead;$('#vDead').textContent=save.touch.dead+' px';
}
$('#rDead').addEventListener('input',e=>{const v=Math.max(6,Math.min(28,parseInt(e.target.value,10)||12));save.touch.dead=v;$('#vDead').textContent=v+' px';persist();});
function ctrlBack(){stopCapture();sfx('click');show(ctrlFrom);}
$('#cBack').addEventListener('click',ctrlBack);
$('#cReset').addEventListener('click',()=>{stopCapture();save.keys=JSON.parse(JSON.stringify(DEFAULT_KEYS));save.touch=Object.assign({},DEFAULT_TOUCH);persist();rebuildKeys();updateKeyHint();applyTouch();buildCtrl();toast('Controles restaurados.');});
$('#mCtrl').addEventListener('click',()=>{ctrlFrom='menu';sfx('click');show('ctrl');});
$('#pCtrl').addEventListener('click',()=>{ctrlFrom='pause';sfx('click');show('ctrl');});

/* ---------- Loja e personagens ---------- */
/* Compra com uma das moedas: kind = 'coin' (moedas) ou 'tok' (tokens) */
function tryPay(kind,amt,onOk){
  const have=kind==='tok'?save.tokens:save.coins;
  if(have<amt){toast(`Faltam ${amt-have} ${kind==='tok'?'tokens':'moedas'}. Pegue um pacote na Loja.`);return false;}
  if(kind==='tok')save.tokens-=amt;else save.coins-=amt;
  onOk();persist();sfx('coin');refreshCoins();return true;
}
/* Preço mostrado: moedas e, se o item aceitar tokens, a alternativa em tokens */
function costNodes(price,tok){const c=document.createElement('i');c.className='coin';const out=[c,document.createTextNode(String(price))];if(tok){const t=document.createElement('i');t.className='tok';out.push(document.createTextNode(' / '),t,document.createTextNode(String(tok)));}return out;}
const costText=(price,tok)=>`${price} moedas${tok?` ou ${tok} tokens`:''}`;
/* Botões de compra só com o valor: um em moedas e, quando houver, outro em tokens */
function payBtns(item,onOk,after){
  const box=document.createElement('div');box.className='pay';
  const mk1=(kind,amt)=>{const b=document.createElement('button');b.className='btn small hot';const i=document.createElement('i');i.className=kind==='tok'?'tok':'coin';b.append(i,document.createTextNode(String(amt)));
    b.setAttribute('aria-label',`Comprar ${item.name} por ${amt} ${kind==='tok'?'tokens':'moedas'}`);b.addEventListener('click',()=>{tryPay(kind,amt,onOk);after();});return b;};
  box.append(mk1('coin',item.price));if(item.tok)box.append(mk1('tok',item.tok));
  return box;
}
/* Peça clicável das grades (personagens e visuais): sprite, nome e preço se ainda não for seu */
function tile(cv,name,{sel,locked,price,tok,onPick}){
  const b=document.createElement('button');b.className='tile'+(locked?' locked':'');b.setAttribute('aria-pressed',String(!!sel));
  cv.className='spr';b.append(cv);
  const n=document.createElement('span');n.className='tn';n.textContent=name;b.append(n);
  if(locked){const pt=document.createElement('span');pt.className='tp';pt.append(...costNodes(price,tok));b.append(pt);}
  b.setAttribute('aria-label',name+(locked?`, bloqueado, ${costText(price,tok)}`:''));
  b.addEventListener('click',()=>{sfx('click');onPick();});return b;
}
/* Escolha de personagem: prévia grande em cima, grades de personagens e de visuais embaixo.
   Tocar num item bloqueado mostra a prévia e o botão de compra */
/* A mesma tela serve ao Solo, ao Local (vaga slot) e à sala online. Personagem e visual escolhidos vão
   para o save (Solo e online) ou para a vaga do Local. CONFIRMAR e VOLTAR voltam para a sala de origem */
const PICK={ch:null,sk:null,tr:null,tab:'char',from:'solo',slot:0};
const pickTarget=()=>PICK.from==='local'?LOCAL.slots[PICK.slot]:{get ch(){return save.char;},set ch(v){save.char=v;},get sk(){return save.skin;},set sk(v){save.skin=v;},get tr(){return save.trail;},set tr(v){save.trail=v;}};
function openPick(from,slot){
  PICK.from=from;PICK.slot=slot|0;PICK.ch=PICK.sk=PICK.tr=null;PICK.tab='char';show('char');$('#scrChar').scrollTop=0;
  if(from==='lobby'&&NET.role==='guest'&&NET.room)NET.room.presence({pk:1}).catch(()=>{}); // avisa a sala: ninguém começa a partida enquanto isso
}
/* Escolha em abas (personagem, visual, rastro): uma grade por vez. A barra de compra fica presa embaixo
   da tela (.pick-bar), então o botão de compra do que está na prévia aparece mesmo com a grade rolada */
const PICK_TABS=[['char','PERSONAGEM'],['skin','VISUAL'],['trail','RASTRO']];
function buildCharGrid(){
  const tg=pickTarget();
  if(!PICK.ch)PICK.ch=tg.ch;if(!PICK.sk)PICK.sk=tg.sk;if(!PICK.tr)PICK.tr=tg.tr||'none';
  const C=CHARS[PICK.ch],S=SKINS[PICK.sk],Tr=TRAILS[PICK.tr],ownC=save.chars.includes(PICK.ch),ownS=save.skins.includes(PICK.sk),ownT=save.trails.includes(PICK.tr);
  $('#pkName').textContent=C.name;
  $('#pkAb').textContent=`${C.ab} · recarga de ${C.cd} s`;
  $('#pkDesc').textContent=C.desc;
  $('#pkSkin').textContent='Visual: '+S.name+' · Rastro: '+Tr.name;
  // abas: um ponto laranja na aba que tem algo bloqueado na prévia
  const lockedIn={char:!ownC,skin:!ownS,trail:!ownT};
  seg($('#pickTabs'),PICK_TABS.map(([k,n])=>[k,lockedIn[k]?n+' •':n]),PICK.tab,v=>{PICK.tab=v;buildCharGrid();$('#pickTabs').scrollIntoView({block:'nearest'});});
  const grid=$('#pickTiles');grid.textContent='';
  if(PICK.tab==='char')CHAR_IDS.forEach(id=>{const own=save.chars.includes(id);grid.append(tile(miniFace(id,'padrao'), // cada personagem com a cara dele (o visual escolhido aparece só na prévia)
CHARS[id].name,{sel:id===PICK.ch,locked:!own,price:CHARS[id].price,tok:CHARS[id].tok,onPick:()=>{PICK.ch=id;if(own){tg.ch=id;persist();}buildCharGrid();}}));});
  if(PICK.tab==='skin')SKIN_IDS.forEach(k=>{const own=save.skins.includes(k);grid.append(tile(miniFace(PICK.ch,k),SKINS[k].name,{sel:k===PICK.sk,locked:!own,price:SKINS[k].price,tok:SKINS[k].tok,onPick:()=>{PICK.sk=k;if(own){tg.sk=k;persist();}buildCharGrid();}}));});
  if(PICK.tab==='trail')TRAIL_IDS.forEach(k=>{const own=save.trails.includes(k);grid.append(tile(trailIcon(k),TRAILS[k].name,{sel:k===PICK.tr,locked:!own,price:TRAILS[k].price,tok:TRAILS[k].tok,onPick:()=>{PICK.tr=k;if(own){tg.tr=k;persist();}buildCharGrid();}}));});
  // barra de compra: o que estiver bloqueado na prévia, com o preço em moedas e (se houver) em tokens
  const buy=$('#pkBuy');buy.textContent='';
  const row=(lbl,el)=>{const r=document.createElement('div');r.className='buyrow';const l=document.createElement('span');l.className='lbl';l.textContent=lbl;r.append(l,el);return r;};
  if(!ownC)buy.append(row('Personagem '+C.name,payBtns(C,()=>{save.chars.push(PICK.ch);tg.ch=PICK.ch;toast(`${C.name} liberado!`);},buildCharGrid)));
  if(!ownS)buy.append(row('Visual '+S.name,payBtns(S,()=>{save.skins.push(PICK.sk);tg.sk=PICK.sk;toast(`Visual ${S.name} comprado.`);},buildCharGrid)));
  if(!ownT)buy.append(row('Rastro '+Tr.name,payBtns(Tr,()=>{save.trails.push(PICK.tr);tg.tr=PICK.tr;toast(`Rastro ${Tr.name} comprado.`);},buildCharGrid)));
  const all=ownC&&ownS&&ownT;
  $('#toMap').disabled=!all;
  $('.pick-bar').classList.toggle('buying',!all);
  refreshCoins();
}
function drawPick(t){
  const c=$('#pkBig'),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,16,16);
  const dirs=['down','right','up','left'],d=dirs[Math.floor(t/1400)%4];
  const tg=pickTarget();g.drawImage(frames(PICK.ch||tg.ch,PICK.sk||tg.sk)[d][Math.floor(t/220)%2],0,0);
}
function pickDone(){
  const tg=pickTarget();if(!save.chars.includes(tg.ch))tg.ch='faisca';if(!save.skins.includes(tg.sk))tg.sk='padrao';if(!save.trails.includes(tg.tr))tg.tr='none';PICK.ch=PICK.sk=PICK.tr=null;persist();sfx('click');
  if(PICK.from==='lobby'){if(NET.room){show('lobby');pushMe();}else show('online');}else show('local');
}
$('#toMap').addEventListener('click',pickDone);
$('#charBack').addEventListener('click',pickDone);
/* Loja em abas, cada uma com uma grade compacta */
let shopTab='coins';
function shopCard(cv,name,meta,btn,sel){
  const c=document.createElement('div');c.className='scard'+(sel?' sel':'');
  if(cv){cv.className='spr';c.append(cv);}
  const n=document.createElement('div');n.className='nm';n.textContent=name;c.append(n);
  if(meta){const m=document.createElement('p');m.className='meta';m.textContent=meta;c.append(m);}
  c.append(btn);return c;
}
function buildShop(){
  seg($('#shopTabs'),[['coins','MOEDAS E TOKENS'],['skins','VISUAIS'],['chars','PERSONAGENS'],['trails','RASTROS']],shopTab,v=>{shopTab=v;buildShop();});
  const body=$('#shopBody');body.textContent='';
  if(shopTab==='coins')[...PACKS,...TOKEN_PACKS].forEach(pk=>{
    const tok=!!pk.tokens,list=tok?TOKEN_PACKS:PACKS,i=list.indexOf(pk);
    const st=document.createElement('span');st.className='stack';for(let k=0;k<=i;k++){const ci=document.createElement('i');ci.className=tok?'tok':'coin';st.append(ci);}
    const b=document.createElement('button');b.className='btn small hot';b.textContent=pk.price;b.addEventListener('click',()=>openPack(pk));
    const c=shopCard(null,tok?pk.tokens+' tokens':pk.coins+' moedas',pk.tag||(tok?'Tokens: para itens especiais':'Pacote inicial'),b);c.prepend(st);body.append(c);
  });
  if(shopTab==='skins')SKIN_IDS.forEach(k=>{
    const S=SKINS[k],owned=save.skins.includes(k);let b=document.createElement('button');b.className='btn small';
    if(save.skin===k){b.textContent='EM USO';b.disabled=true;}
    else if(owned){b.textContent='USAR';b.addEventListener('click',()=>{save.skin=k;persist();sfx('click');buildShop();});}
    else b=payBtns(S,()=>{save.skins.push(k);save.skin=k;toast(`Visual ${S.name} comprado.`);},buildShop);
    body.append(shopCard(miniFace(save.char,k),S.name,'',b,save.skin===k));
  });
  if(shopTab==='trails')TRAIL_IDS.forEach(k=>{
    const Tr=TRAILS[k],owned=save.trails.includes(k);let b=document.createElement('button');b.className='btn small';
    if(save.trail===k){b.textContent='EM USO';b.disabled=true;}
    else if(owned){b.textContent='USAR';b.addEventListener('click',()=>{save.trail=k;persist();sfx('click');buildShop();});}
    else b=payBtns(Tr,()=>{save.trails.push(k);save.trail=k;toast(`Rastro ${Tr.name} comprado.`);},buildShop);
    body.append(shopCard(trailIcon(k),Tr.name,'Marcas que ficam no chão quando você anda',b,save.trail===k));
  });
  if(shopTab==='chars')CHAR_IDS.forEach(id=>{
    const C=CHARS[id],owned=save.chars.includes(id);let b;
    if(owned){b=document.createElement('span');b.className='meta ok';b.textContent='Já é seu';}
    else b=payBtns(C,()=>{save.chars.push(id);toast(`${C.name} liberado!`);},buildShop);
    body.append(shopCard(miniFace(id,save.skin),C.name,`${C.ab} · ${C.cd} s. ${C.desc}`,b));
  });
  refreshCoins();
}
function openPack(pk){
  const m=$('#modal');m.textContent='';m.hidden=false;
  const c=document.createElement('div');c.className='card';
  const tok=!!pk.tokens,amt=tok?pk.tokens:pk.coins,unit=tok?'tokens':'moedas';
  const h=document.createElement('h2');h.textContent=`${amt} ${unit}`;
  const n=document.createElement('p');n.className='note';n.textContent=`Modo de teste: nenhum valor é cobrado. Na versão publicada este botão abre o pagamento de ${pk.price}.`;
  const row=document.createElement('div');row.className='row between';
  const no=document.createElement('button');no.className='btn small';no.textContent='CANCELAR';no.addEventListener('click',()=>m.hidden=true);
  const ok=document.createElement('button');ok.className='btn small hot';ok.textContent='CREDITAR';ok.addEventListener('click',()=>{if(tok)save.tokens=Math.min(9999999,save.tokens+amt);else save.coins=Math.min(9999999,save.coins+amt);persist();sfx('coin');m.hidden=true;refreshCoins();if(visible('shop'))buildShop();toast(`+${amt} ${unit} na conta.`);});
  row.append(no,ok);c.append(h,n,row);m.append(c);
}
