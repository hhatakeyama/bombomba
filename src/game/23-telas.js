/* ---------- Fluxo de telas ---------- */
/* Deslizantes: a parte preenchida (em fogo) acompanha o valor, pela variável --p do CSS */
function fillRange(el){const mn=+el.min||0,mx=+el.max||100;el.style.setProperty('--p',((+el.value-mn)/(mx-mn)*100)+'%');}
addEventListener('input',e=>{if(e.target.type==='range')fillRange(e.target);});
/* body.menu: menus opacos escondem a partida que fica atrás (a moldura da arena passava da borda) */
/* Com qualquer tela aberta, a partida atrás fica inerte: nada dela recebe toque, clique ou foco (pausa, botões de toque, emotes) */
const GAME_PARTS=['#hud','#stage','#feed','#abbar','#controls','#joyZone','#keys'].map(s=>$(s));
function show(name){
  GAME_PARTS.forEach(el=>{el.inert=!!name;});
  Object.values(SCR).forEach(s=>$(s).hidden=true);if(name){$(SCR[name]).hidden=false;emoOpen(false);}
  document.body.classList.toggle('playing',!name);document.body.classList.toggle('menu',!!name&&!$(SCR[name]).classList.contains('dim'));document.documentElement.classList.toggle('playing',!name);if(name)releaseAll();
  if(!name)resetZoom();
  $('#netbadge').hidden=!NET.role;
  {const sc=emoScreen();if(sc)emoScopeEnter(sc[0]);else ROWEMO.scope=null;}
  ({opts:buildOpts,menu:buildMenu,rules:buildRules,char:buildCharGrid,map:buildMapScreen,shop:buildShop,help:buildHelp,ctrl:buildCtrl,local:renderLocal,lobby:renderLobby,online:buildOnline,pause:buildPause})[name]?.();
  document.querySelectorAll('input[type=range]').forEach(fillRange);
  refreshCoins();
}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{sfx('click');show(b.dataset.go);}));
/* Avisos curtos. Nas telas de menu aparecem como balão; durante a partida vão para a linha
   de mensagens embaixo da arena, para nada cobrir o mapa */
function toastShow(fill,ms){const t=$('#toast');t.textContent='';fill(t);t.hidden=false;clearTimeout(toastShow.h);toastShow.h=setTimeout(()=>t.hidden=true,ms||2200);}
function toast(msg){if(G&&!G.over&&!anyScreen()){feedPush(msg);return;}toastShow(t=>t.textContent=msg);}
function feedClear(){const f=$('#feed');f.textContent='';f.className='';clearTimeout(feedPush.h);}
/* ms=0 deixa a mensagem até a próxima */
function feedPush(msg,cls,ms,icon){
  const f=$('#feed');f.textContent='';f.className=cls?'is-'+cls:'';
  if(icon)f.append(iconCopy(icon));
  const sp=document.createElement('span');sp.textContent=msg;f.append(sp);
  clearTimeout(feedPush.h);
  if(ms!==0)feedPush.h=setTimeout(()=>{f.textContent='';f.className='';if(HUDS.dead&&G&&!G.over){HUDS.dead=HUDS.spirit=false;}},ms||4200);
}
function notify(msg){feedPush(msg,'item',4200);}
function itemTip(k,p){feedPush((G&&G.mode==='local'?p.tag+' · ':'')+ITEMS[k].name+': '+ITEMS[k].tip,ITEMS[k].bad?'bad':'item',5200,k);}

function buildMenu(){
  $('#menuStats').textContent=`Vitórias ${save.wins} · Partidas ${save.games}`;
}
$('#mPlay').addEventListener('click',()=>{ac();syncMusic();sfx('click');show('mode');});
$('#mHelp').addEventListener('click',()=>{sfx('click');show('help');});
$('#mShop').addEventListener('click',()=>{ac();sfx('click');show('shop');});
$('#mOpts').addEventListener('click',()=>{ac();sfx('click');show('opts');});
/* ---------- Opções: som e servidor online ---------- */
function buildOpts(){
  seg($('#segMusic'),[[true,'SIM'],[false,'NÃO']],save.music,v=>{ac();save.music=v;persist();syncMusic();musicBtn();buildOpts();});
  seg($('#segSfx'),[[true,'SIM'],[false,'NÃO']],save.sfx,v=>{save.sfx=v;persist();sfx('click');buildOpts();});
  $('#rVolMus').value=save.vol.mus;$('#vVolMus').textContent=save.vol.mus+'%';
  $('#rVolSfx').value=save.vol.sfx;$('#vVolSfx').textContent=save.vol.sfx+'%';
  const S=window.BOMBOMBA_SERVERS,site=!!S&&S.list.length>0;
  $('#srvSite').hidden=!site;
  if(!site){$('#srvNote').textContent='Dentro do Claude, o online usa as salas do próprio Claude. A escolha de servidor vale na versão do site.';return;}
  $('#srvNote').textContent='Automático mede os servidores ao entrar no online e usa o que responder mais rápido. Para entrar numa sala, o jogo procura o código em todos os servidores, então cada pessoa pode usar um diferente.'+(NET.room?' Você está numa sala: a troca vale depois de sair dela.':'');
  seg($('#segSrv'),[['auto','AUTOMÁTICO'],...S.list.map(p=>[p,SERVER_NAMES[p].toUpperCase()])],save.server,v=>{save.server=v;persist();if(!NET.room)checkOnline();buildOpts();});
  const ul=$('#srvPing');ul.textContent='';
  const vals=S.list.map(p=>NET.pings&&NET.pings[p]).filter(v=>v!=null),best=vals.length?Math.min(...vals):null;
  S.list.forEach(p=>{
    const li=document.createElement('li'),v=NET.pings&&NET.pings[p];
    li.textContent=`${SERVER_NAMES[p]}: ${NET.pinging?'medindo…':v==null?(NET.pings?(S.up&&!S.up(p)?'fora do ar agora (tenta de novo em 1 min)':'sem resposta'):'—'):`~${v} ms`}${!NET.pinging&&v!=null&&v===best&&vals.length>1?' (mais rápido)':''}${NET.provider===p&&NET.api?' · em uso':''}`;
    ul.append(li);
  });
  $('#srvTest').disabled=!!NET.pinging;
  if(!NET.pinging&&(!NET.pingAt||Date.now()-NET.pingAt>60000))runPings();
}
function volInput(k,el,out){el.addEventListener('input',()=>{const v=Math.max(0,Math.min(100,parseInt(el.value,10)||0));save.vol[k]=v;$(out).textContent=v+'%';ac();applyVolume();persist();});}
volInput('mus',$('#rVolMus'),'#vVolMus');volInput('sfx',$('#rVolSfx'),'#vVolSfx');
$('#rVolSfx').addEventListener('change',()=>sfx('coin')); // amostra do volume ao soltar
/* Sem foco (outra aba, outro app ou clique fora da janela): música e efeitos param; voltam ao voltar o foco */
function audioFocus(){
  const on=document.visibilityState==='visible'&&document.hasFocus();AUDIO_AWAY=!on;if(!AC)return;
  if(on){if(AC.state==='suspended')AC.resume();}else if(AC.state==='running')AC.suspend();
}
addEventListener('blur',audioFocus);addEventListener('focus',audioFocus);document.addEventListener('visibilitychange',audioFocus);
/* O navegador só libera o som depois de um toque ou tecla: a intro começa no primeiro gesto */
['pointerdown','keydown'].forEach(n=>addEventListener(n,()=>{ac();syncMusic();},{once:true,capture:true}));
$('#srvTest').addEventListener('click',()=>{sfx('click');runPings(true).then(()=>{if(save.server==='auto'&&!NET.room)checkOnline();});});
/* Música liga/desliga durante a partida (vale só para este aparelho) */
function musicBtn(){const b=$('#btnMusic');b.classList.toggle('off',!save.music);b.setAttribute('aria-pressed',String(save.music));b.setAttribute('aria-label',save.music?'Desligar música':'Ligar música');}
$('#btnMusic').addEventListener('click',()=>{ac();save.music=!save.music;persist();syncMusic();musicBtn();});
musicBtn();
$('#modeSolo').addEventListener('click',()=>{sfx('click');scoreReset();localInit('solo');show('local');});
$('#modeLocal').addEventListener('click',()=>{sfx('click');scoreReset();localInit('local');show('local');});
$('#modeOnline').addEventListener('click',()=>{sfx('click');show('online');});
$('#modeRules').addEventListener('click',()=>{sfx('click');openRules('mode');});

/* ---------- Ajustes da partida: dificuldade da CPU e quantos itens ficam escondidos nos blocos ---------- */
let rulesFrom='mode';
function openRules(from){rulesFrom=from;show('rules');}
function itemsTotal(){return ITEM_IDS.reduce((t,k)=>t+(save.items[k]|0),0);}
function rulesSummary(cpu,n){return `CPU ${CPU_LEVELS[cpu].name} · ${n} ${n===1?'item':'itens'}`;}
function setItems(it){save.items=clampItems(it);persist();if(NET.role==='host'&&NET.phase==='lobby')hostPublishLobby();buildRules();}
let rulesTab='cpu';
function buildRules(){
  seg($('#rulesTabs'),[['cpu','CPU'],['items','ITENS'],['maps','ARENAS'],['game','PARTIDA']],rulesTab,v=>{rulesTab=v;buildRules();});
  document.querySelectorAll('#scrRules .rtab').forEach(el=>el.hidden=el.dataset.rtab!==rulesTab);
  seg($('#segCpu'),Object.keys(CPU_LEVELS).map(k=>[k,CPU_LEVELS[k].name.toUpperCase()]),save.cpu,v=>{save.cpu=v;persist();if(NET.role==='host'&&NET.phase==='lobby')hostPublishLobby();buildRules();});
  $('#cpuDesc').textContent=CPU_LEVELS[save.cpu].desc;
  const box=$('#ruleItems');box.textContent='';
  const tot=itemsTotal();
  ITEM_IDS.forEach(k=>{
    const I=ITEMS[k],n=save.items[k]|0;
    const r=document.createElement('div');r.className='qty'+(I.bad?' bad':'');
    const nm=document.createElement('div');nm.className='lbl';nm.textContent=I.name;
    const sm=document.createElement('small');sm.textContent=(I.bad?'Atrapalha quem pega · ':'')+'até '+I.max;nm.append(sm);
    const minus=miniBtn('−',()=>setItems(Object.assign({},save.items,{[k]:n-1})),n<=0);minus.setAttribute('aria-label','Menos '+I.name);
    const v=document.createElement('span');v.className='val';v.textContent=n;
    const plus=miniBtn('+',()=>setItems(Object.assign({},save.items,{[k]:n+1})),n>=I.max||tot>=ITEMS_TOTAL_MAX);plus.setAttribute('aria-label','Mais '+I.name);
    r.append(iconCopy(k),nm,minus,v,plus);box.append(r);
  });
  $('#ruleTotal').textContent=`${tot} de ${ITEMS_TOTAL_MAX} itens no total.`;
  seg($('#segGhosts'),[[true,'SIM'],[false,'NÃO']],save.ghosts,v=>{save.ghosts=v;persist();buildRules();});
  seg($('#segShake'),[[true,'SIM'],[false,'NÃO']],save.shake,v=>{save.shake=v;persist();buildRules();});
  const mb=$('#ruleMaps');mb.textContent='';
  MAPS.forEach(M=>{
    const on=save.mapsOn.includes(M.id),cv=mk(W*T,H*T,g=>g.drawImage(THUMBS[MAPS.indexOf(M)],0,0));
    mb.append(tile(cv,M.name,{sel:on,onPick:()=>{
      if(on&&save.mapsOn.length<=1){toast('Deixe pelo menos uma arena no sorteio.');return;}
      save.mapsOn=on?save.mapsOn.filter(id=>id!==M.id):MAPS.map(m=>m.id).filter(id=>id===M.id||save.mapsOn.includes(id));
      persist();buildRules();}}));
  });
  $('#ruleMapsN').textContent=`${save.mapsOn.length} de ${MAPS.length} arenas no sorteio.`;
}
$('#rDefault').addEventListener('click',()=>{sfx('click');setItems(Object.assign({},DEFAULT_ITEMS));});
$('#rNone').addEventListener('click',()=>{sfx('click');const z={};ITEM_IDS.forEach(k=>z[k]=0);setItems(z);});
$('#rBack').addEventListener('click',()=>{sfx('click');show(rulesFrom);});

/* Solo */
function cpuChars(exclude,n){const pool=CHAR_IDS.filter(c=>!exclude.includes(c)).sort(()=>Math.random()-0.5);while(pool.length<n)pool.push(CHAR_IDS[(Math.random()*CHAR_IDS.length)|0]);return pool.slice(0,n);}
/* Vitórias acumuladas enquanto a pessoa fica no mesmo modo ou na mesma sala (chave = vaga ou convidado) */
const SCORE={w:{}};
function scoreReset(){SCORE.w={};}
const winsOf=key=>SCORE.w[key]||0;
/* Ajustes comuns a todas as partidas; mi<0 = arena sorteada a cada partida */
function setupBase(mode,mi){return {mode,mi:mi<0?pickMap():mi,rand:mi<0,cpu:save.cpu,items:save.items,ghosts:save.ghosts};}
/* Times: toda partida começa com cada um por si (sem cor). Cada vaga pode escolher a cor de um time na bandeira
   (Vermelho, Azul, Verde e de volta para sem time); quem escolhe a mesma cor joga junto */
const slotTeam=s=>Number.isInteger(s.team)&&TEAMS[s.team]?s.team:null;
const nextTeam=t=>t==null?0:t+1<TEAMS.length?t+1:null;
function cycleTeam(s){s.team=nextTeam(slotTeam(s));}
/* Lados da partida: cada time conta como um, e cada jogador sem time também. Precisa de pelo menos 2 */
const teamsOk=list=>new Set(list.map((t,i)=>t!=null?'t'+t:'p'+i)).size>=2;
const teamName=t=>t==null?'Sem time (cada um por si)':'Time '+TEAMS[t].name;
const teamLabel=t=>t==null?'':' · Time '+TEAMS[t].name;
/* Ícone de prévia de cada rastro */
function trailIcon(k){return mk(16,16,g=>{
  P(g,0,0,'#2a2238',16,16);const c={none:'#5a5068',poeira:'#d9cdb8',estrelas:'#ffd23f',bolhas:'#bfe9ff',coracoes:'#ff6fa8',fogo:'#ff9f1c',arcoiris:null}[k];
  if(k==='none'){P(g,4,7,c,8,2);return;}
  [[3,11],[7,8],[11,5]].forEach(([x,y],i)=>{const col=c||RAINBOW[i*2];if(k==='estrelas'){P(g,x-1,y,col,3,1);P(g,x,y-1,col,1,3);}else if(k==='coracoes'){P(g,x-1,y,col,1,1);P(g,x+1,y,col,1,1);P(g,x-1,y+1,col,3,1);P(g,x,y+2,col);}else if(k==='bolhas'){g.strokeStyle=col;g.strokeRect(x-1.5,y-1.5,3,3);}else P(g,x-1,y,col,2+i%2,2);});
});}
/* Sala do Solo e do Local: mesma tela e mesmo jeito da sala online (vagas, arena, ajustes, COMEÇAR).
   No Solo, a vaga 1 é você (todos os controles) e as outras alternam entre CPU e fechada */
const LOCAL={mode:'local',sets:{},get slots(){return this.sets[this.mode];}};
const DEV_OPTS=[['all','Você'],['kb1','Teclado 1'],['kb2','Teclado 2'],['pad0','Controle 1'],['pad1','Controle 2'],['pad2','Controle 3'],['pad3','Controle 4'],['touch','Toque'],['cpu','CPU'],['off','Fechada']];
const devLabel=d=>(DEV_OPTS.find(o=>o[0]===d)||['', '?'])[1];
function localInit(mode){
  LOCAL.mode=mode;if(LOCAL.slots)return;
  const others=cpuChars([save.char],3);
  LOCAL.sets[mode]=mode==='solo'
    ?[{dev:'all',ch:save.char,sk:save.skin},...others.map(ch=>({dev:'cpu',ch,sk:'padrao'}))]
    :[{dev:'kb1',ch:save.char,sk:save.skin,tr:save.trail},{dev:'kb2',ch:others[0],sk:'padrao'},{dev:'cpu',ch:others[1],sk:'padrao'},{dev:'cpu',ch:others[2],sk:'padrao'}];
}
function cycleDev(i){
  const coarse=matchMedia('(pointer:coarse)').matches;
  const opts=LOCAL.mode==='solo'?['cpu','off']:DEV_OPTS.map(o=>o[0]).filter(d=>d!=='all'&&(d!=='touch'||coarse));
  let k=opts.indexOf(LOCAL.slots[i].dev);
  for(let n=0;n<opts.length;n++){k=(k+1)%opts.length;const d=opts[k];if(d==='cpu'||d==='off'||!LOCAL.slots.some((s,j)=>j!==i&&s.dev===d))break;}
  LOCAL.slots[i].dev=opts[k];
}
function charCycle(cur,dir,list){const i=list.indexOf(cur);return list[((i<0?0:i)+dir+list.length)%list.length];}
function slotRow({badge,col,ch,sk,title,sub,mine,off,ctl,emo}){
  const r=document.createElement('div');r.className='slot'+(mine?' mine':'')+(off?' off':'');r.style.setProperty('--slot',col);
  const b=document.createElement('span');b.className='badge';b.textContent=badge;b.style.background=col;
  const c=ch?miniFace(ch,sk||'padrao'):mk(16,16);
  const w=document.createElement('div');w.className='who';const tx=document.createElement('div');tx.className='whotxt';const t=document.createElement('b');t.textContent=title;const s=document.createElement('small');s.textContent=sub||'';tx.append(t,s);w.append(tx);if(emo)w.append(emoSlot(emo[0],emo[1])); // emote centralizado na altura, logo depois do nome
  const k=document.createElement('div');k.className='ctl';(ctl||[]).forEach(x=>k.append(x));
  r.append(b,c,w,k);return r;
}
/* Botão pequeno só com ícone (economiza espaço nas vagas); o nome vai no aria-label e no title */
function iconBtn(icon,label,fn){const b=document.createElement('button');b.className='mini ico';b.setAttribute('aria-label',label);b.title=label;b.append(icon);b.addEventListener('click',()=>{sfx('click');fn();});return b;}
/* Ícone de guarda-roupa (personagem, visual e rastro): cabide com camiseta */
const ICO_WARDROBE=()=>mk(12,12,g=>{
  P(g,5,0,'#c7ccdf',2,1);P(g,6,1,'#c7ccdf');P(g,2,2,'#c7ccdf',8,1);
  P(g,1,3,'#0b0810',10,1);P(g,0,4,'#0b0810',12,3);P(g,2,7,'#0b0810',8,5);
  P(g,1,4,'#ffd23f',3,2);P(g,8,4,'#ffd23f',3,2);P(g,3,4,'#ffa62b',6,7);P(g,4,4,'#fff27a',2,1);P(g,5,4,'#c4410d',2,1);
});
/* Ícone de time: bandeira na cor do time, ou bandeira listrada quando é cada um por si */
const ICO_FLAG=t=>mk(12,12,g=>{
  P(g,1,0,'#0b0810',3,12);P(g,2,0,'#c7ccdf',1,12);
  P(g,3,1,'#0b0810',8,6);
  if(t==null){P(g,4,2,'#ffffff',6,4);P(g,4,3,'#7a6fa0',6,1);P(g,4,5,'#7a6fa0',6,1);}
  else{P(g,4,2,TEAMS[t].col,6,4);P(g,4,2,'rgba(255,255,255,.4)',6,1);}
});
/* Ícone de lápis (mudar o nome) */
const ICO_PEN=()=>mk(12,12,g=>{for(let i=0;i<7;i++){P(g,2+i,9-i,'#0b0810',3,3);}for(let i=0;i<6;i++)P(g,3+i,9-i,'#ffd23f',1,1),P(g,4+i,9-i,'#ffa62b',1,1);P(g,9,2,'#ff6fa8',2,2);P(g,2,10,'#fff3c4',1,1);});
/* Muda o nome dentro da sala: vale na hora para todos (o anfitrião republica a sala, o convidado manda na presença) */
function askName(){
  const m=$('#modal');m.textContent='';m.hidden=false;
  const c=document.createElement('div');c.className='card';
  const h=document.createElement('h2');h.textContent='Seu nome na sala';
  const inp=document.createElement('input');inp.className='txt';inp.maxLength=12;inp.value=save.nick;inp.autocomplete='off';inp.spellcheck=false;inp.setAttribute('aria-label','Seu nome');
  const n=document.createElement('p');n.className='note';n.textContent='Até 12 letras ou números. Aparece para todos na sala.';
  const row=document.createElement('div');row.className='row between';
  const no=document.createElement('button');no.className='btn small';no.textContent='CANCELAR';no.addEventListener('click',()=>{sfx('click');m.hidden=true;});
  const ok=document.createElement('button');ok.className='btn small hot';ok.textContent='SALVAR';
  const done=()=>{save.nick=cleanName(inp.value,save.nick);persist();m.hidden=true;sfx('click');if(NET.role==='host')hostPublishLobby();else if(NET.room)NET.room.presence({nick:save.nick}).catch(()=>{});if(visible('lobby'))renderLobby();};
  ok.addEventListener('click',done);inp.addEventListener('keydown',e=>{if(e.key==='Enter')done();});
  row.append(no,ok);c.append(h,inp,n,row);m.append(c);inp.focus();inp.select();
}
function miniBtn(label,fn,dis){const b=document.createElement('button');b.className='mini';b.textContent=label;b.disabled=!!dis;b.addEventListener('click',()=>{sfx('click');fn();});return b;}
function renderLocal(){
  const solo=LOCAL.mode==='solo';
  $('#localTitle').textContent=solo?'Partida solo':'Partida local';
  $('#localNote').textContent=solo?'Você contra até 3 CPUs, cada um por si. Toque na bandeira para formar times por cor e no cabide para trocar personagem, visual e rastro.':'Escolha como cada vaga joga: Teclado 1, Teclado 2, um controle conectado, CPU ou fechada. Todos começam cada um por si; a bandeira escolhe a cor do time.';
  if(solo){LOCAL.slots[0].ch=save.char;LOCAL.slots[0].sk=save.skin;}
  const box=$('#localSlots');box.textContent='';
  LOCAL.slots.forEach((s,i)=>{
    const human=s.dev!=='cpu'&&s.dev!=='off',isPad=/^pad/.test(s.dev);
    const list=human?save.chars:CHAR_IDS;
    if(human&&!list.includes(s.ch))s.ch=list[0];
    if(!save.skins.includes(s.sk))s.sk='padrao';
    const sub=s.dev==='off'?'Vaga sem jogador':`${CHARS[s.ch].name}${teamLabel(slotTeam(s))}${isPad?(padConnected(+s.dev.slice(3))?' · controle conectado':' · aperte um botão no controle'):''}`;
    const set=v=>{s.ch=v;if(solo&&i===0)save.char=v;persist();renderLocal();};
    const ctl=[miniBtn('◀',()=>set(charCycle(s.ch,-1,list)),s.dev==='off'),miniBtn('▶',()=>set(charCycle(s.ch,1,list)),s.dev==='off')];
    if(human)ctl.push(iconBtn(ICO_WARDROBE(),'Personagem, visual e rastro',()=>openPick(solo?'solo':'local',i)));
    if(!(solo&&i===0))ctl.push(miniBtn(solo?(s.dev==='cpu'?'CPU':'FECHADA'):'TROCAR',()=>{cycleDev(i);renderLocal();}));
    const tm=s.dev==='off'?null:slotTeam(s);
    if(s.dev!=='off')ctl.push(iconBtn(ICO_FLAG(tm),teamName(tm)+'. Toque para trocar',()=>{cycleTeam(s);renderLocal();}));
    box.append(slotRow({badge:s.dev==='cpu'?'CPU':'P'+(i+1),col:tm!=null?TEAMS[tm].col:human?SLOT_COL[i]:CPU_COL,ch:s.dev==='off'?null:s.ch,sk:human?s.sk:'padrao',title:solo&&i===0?'Você':devLabel(s.dev),sub,off:s.dev==='off',ctl,mine:solo&&i===0,emo:['lemo',i]}));
  });
  $('#localMap').textContent=mapLabel(save.map);
  $('#localRules').textContent=rulesSummary(save.cpu,itemsTotal());
  const n=LOCAL.slots.filter(s=>s.dev!=='off').length,h=LOCAL.slots.filter(s=>s.dev!=='off'&&s.dev!=='cpu').length;
  const tOk=teamsOk(LOCAL.slots.filter(s=>s.dev!=='off').map(slotTeam));
  $('#localGo').disabled=n<2||h<1||!tOk;
  paintEmotes();
  if(n>=2&&!tOk){setStatus('#localStatus','Todos estão no mesmo time: troque a cor de alguém.',true);return;}
  if(solo){setStatus('#localStatus',n<2?'Deixe pelo menos uma CPU na partida.':`Você contra ${n-1} CPU${n-1===1?'':'s'}.`);return;}
  setStatus('#localStatus',n<2?'Precisa de pelo menos 2 jogadores.':h<1?'Coloque pelo menos uma pessoa numa vaga.':`${h} ${h===1?'pessoa':'pessoas'} e ${n-h} CPU${n-h===1?'':'s'}.`);
}
$('#localMapBtn').addEventListener('click',()=>{sfx('click');openMap('local');});
$('#localRulesBtn').addEventListener('click',()=>{sfx('click');openRules('local');});
$('#localGo').addEventListener('click',()=>{
  const solo=LOCAL.mode==='solo';
  const slots=LOCAL.slots.map((s,i)=>s.dev==='off'?null:s.dev==='cpu'?{kind:'cpu',ch:s.ch,sk:'padrao',nm:CHARS[s.ch].name}:{kind:'human',dev:s.dev,ch:s.ch,sk:s.sk,nm:solo?'Você':'P'+(i+1),tr:solo&&i===0?save.trail:(s.tr||'none')});
  slots.forEach((x,i)=>{if(x){x.key=(solo?'s':'l')+i;x.team=slotTeam(LOCAL.slots[i]);}});
  newGame(Object.assign(setupBase(LOCAL.mode,save.map),{slots}));show(null);requestAnimationFrame(fit);
});

/* Online: telas */
const BLOCK={
  server:['Servidor de salas indisponível','Este site não conseguiu ligar o servidor de salas.',['Confira sua internet.','Toque em TENTAR DE NOVO.','Se continuar, avise quem mantém o site: as chaves do servidor de salas (Firebase ou Supabase) podem não estar configuradas na Vercel.']],
  checking:['Verificando a conexão…','Aguarde um instante enquanto o jogo se conecta ao servidor de salas.',[]],
  noclaude:['Abra o jogo pelo Claude','O online só funciona com o jogo aberto dentro do Claude, na sua conta. Uma cópia salva ou aberta fora dele não conecta.',['Entre na sua conta em claude.ai.','Abra o link do jogo que recebeu.','Toque em TENTAR DE NOVO.']],
  denied:['Permissão recusada','Você recusou a conexão com salas neste jogo. Libere nas permissões para jogar online.',['Toque em ABRIR PERMISSÕES e ative as salas.','Ou use o menu Permissões do jogo, no topo da tela.','Depois toque em TENTAR DE NOVO.']],
  unavailable:['Sua conta ainda não tem acesso às salas','Abrir pelo link público mostra o jogo, mas não libera o online. Quem criou o jogo precisa convidar a sua conta.',['Quem criou o jogo abre o menu Compartilhar e convida o seu e-mail da conta Claude.','Você abre o jogo pelo convite, já conectado nessa conta.','Se sua conta for de uma empresa, o administrador dela pode estar bloqueando convites de fora.','Toque em TENTAR DE NOVO.']],
};
function buildOnline(){
  $('#nick').value=save.nick;{const g=$('#nickFace').getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,16,16);g.drawImage(miniFace(save.char,save.skin),0,0);}refreshOnlineAvail();
  $('#onInfo').textContent=NET.ext?'Qualquer pessoa com o link do site e o código da sala entra. Quem cria a sala roda a partida: se ele sair, a sala acaba.':'Todos precisam estar conectados ao Claude e ter acesso a este jogo. Quem cria a sala roda a partida: se ele sair, a sala acaba.';
  const ok=!!NET.api,why=NET.why||'checking';
  $('#onForm').hidden=!ok;$('#onBlock').hidden=ok;
  if(!ok){
    const [t,p,steps]=BLOCK[why]||BLOCK.unavailable;
    $('#onBlockTitle').textContent=t;$('#onBlockText').textContent=p;
    const ol=$('#onBlockSteps');ol.textContent='';steps.forEach(s=>{const li=document.createElement('li');li.textContent=s;ol.append(li);});
    $('#onRetry').disabled=why==='checking';$('#onPerm').hidden=!(why==='denied'&&NET.perm);
  }
}
$('#onRetry').addEventListener('click',()=>{sfx('click');checkOnline();});
$('#onPerm').addEventListener('click',async()=>{try{await NET.perm.manage();}catch(e){toast('Abra o menu Permissões do jogo, no topo da tela.');}checkOnline();});
$('#nick').addEventListener('change',e=>{save.nick=cleanName(e.target.value,'Jogador');e.target.value=save.nick;persist();});
$('#codeIn').addEventListener('input',e=>{const v=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);if(v!==e.target.value)e.target.value=v;});
$('#codeIn').addEventListener('keydown',e=>{if(e.key==='Enter')joinRoom();});
$('#onCreate').addEventListener('click',()=>{save.nick=cleanName($('#nick').value,'Jogador');persist();ac();sfx('click');createRoom();});
$('#onJoin').addEventListener('click',()=>{save.nick=cleanName($('#nick').value,'Jogador');persist();ac();sfx('click');joinRoom();});
function renderLobby(){
  if(!NET.room){show('online');return;}
  const L=readLobby(),host=NET.role==='host',me=myPeer();
  $('#lobCode').textContent=NET.code.toUpperCase();
  $('#lobServer').textContent=NET.ext&&NET.provider?'Servidor: '+SERVER_NAMES[NET.provider]:'';
  const box=$('#lobSlots');box.textContent='';
  if(!L){setStatus('#lobStatus','Conectando à sala…');return;}
  L.s.forEach((s,i)=>{
    const mine=host?s.k==='h':s.k==='p'&&s.pe===me;
    const person=s.k==='h'||s.k==='p';
    const title=s.k==='h'?s.nm+' · anfitrião':s.k==='p'?s.nm:s.k==='c'?'CPU':s.k==='o'?'Vaga aberta':'Vaga fechada';
    const sub=person||s.k==='c'?CHARS[s.ch].name+teamLabel(s.t)+(mine?' · você':'')+(s.pk?' · escolhendo personagem…':'')+(s.w?` · ★ ${s.w} ${s.w===1?'vitória':'vitórias'}`:''):s.k==='o'?'Esperando alguém entrar':'Ninguém entra aqui';
    const ctl=[];
    if(mine){
      ctl.push(miniBtn('◀',()=>myChar(-1)),miniBtn('▶',()=>myChar(1)),iconBtn(ICO_WARDROBE(),'Personagem, visual e rastro',()=>openPick('lobby')));
      ctl.push(iconBtn(ICO_FLAG(s.t),teamName(s.t)+'. Toque para trocar',()=>myTeam()));
      ctl.unshift(iconBtn(ICO_PEN(),'Mudar seu nome',askName));
    }
    if(!mine&&host&&i>0&&s.k!=='p'){
      const slot=NET.slots[i];
      if(s.k==='c')ctl.push(miniBtn('◀',()=>{slot.ch=charCycle(slot.ch||'rocha',-1,CHAR_IDS);hostPublishLobby();renderLobby();}),miniBtn('▶',()=>{slot.ch=charCycle(slot.ch||'rocha',1,CHAR_IDS);hostPublishLobby();renderLobby();}));
      ctl.push(miniBtn(s.k==='o'?'ABERTA':s.k==='c'?'CPU':'FECHADA',()=>{slot.k=slot.k==='open'?'cpu':slot.k==='cpu'?'off':'open';if(slot.k==='cpu'&&!slot.ch)slot.ch=freeCpuChar();hostAssign();hostPublishLobby();renderLobby();}));
      if(s.k==='c')ctl.push(iconBtn(ICO_FLAG(s.t),teamName(s.t)+'. Toque para trocar',()=>{cycleTeam(slot);hostPublishLobby();renderLobby();}));
    }
    box.append(slotRow({badge:person?'P'+(i+1):s.k==='c'?'CPU':'—',col:s.t!=null?TEAMS[s.t].col:person?SLOT_COL[i]:CPU_COL,ch:person||s.k==='c'?s.ch:null,sk:s.sk,title,sub,mine,off:s.k==='x',ctl,emo:['semo',i]}));
  });
  $('#lobMap').textContent=mapLabel(L.mi);
  $('#lobRules').textContent=rulesSummary(L.c,L.n);
  $('#lobMapBtn').classList.toggle('ro',!host);$('#lobRulesBtn').classList.toggle('ro',!host);$('#lobGo').hidden=!host;$('#lobFill').hidden=!host;
  const n=L.s.filter(s=>s.k==='h'||s.k==='p'||s.k==='c').length,people=L.s.filter(s=>s.k==='h'||s.k==='p').length;
  const busy=L.s.filter(x=>x.pk).map(x=>x.nm);
  paintEmotes();
  const tOk=teamsOk(L.s.filter(x=>x.k==='h'||x.k==='p'||x.k==='c').map(x=>x.t));
  if(host&&n>=2&&!tOk){$('#lobGo').disabled=true;setStatus('#lobStatus','Todos estão no mesmo time: alguém precisa trocar de cor.',true);}
  else if(host&&busy.length){$('#lobGo').disabled=true;setStatus('#lobStatus',`Esperando ${busy.join(', ')} escolher o personagem para poder começar.`);}
  else if(host){$('#lobGo').disabled=n<2;setStatus('#lobStatus',`${people} ${people===1?'pessoa':'pessoas'} na sala${n>people?` e ${n-people} CPU${n-people===1?'':'s'}`:''}. Passe o código para seus amigos entrarem.`);}
  else setStatus('#lobStatus',L.s.some(s=>s.k==='p'&&s.pe===me)?'Você está na sala. Aguardando o anfitrião começar.':'Sala cheia: você assiste e entra quando abrir vaga.');
}
