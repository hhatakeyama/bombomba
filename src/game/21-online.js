/* ---------- Online: salas com código (anfitrião roda a partida e transmite o estado) ---------- */
const NET={hist:[],api:null,checked:false,role:null,room:null,code:'',slots:null,order:[],mi:0,phase:'',lastPub:0,lastIn:'',hostSeen:0,seenS:null,seenR:null,seenL:null,unsub:[],paid:new Set()};
const HOW=['fire','fall','saw','crush','skel'],FX=['gust','tp','fallb','drop','land','zap','bones'];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const r2=v=>Math.round(v*100)/100;
const num=(v,d=0)=>typeof v==='number'&&Number.isFinite(v)?v:d;
/* Liga o online: pede a sala à plataforma; se vier null, descobre o motivo provável para orientar a pessoa */
async function checkOnline(){
  NET.checked=false;NET.why='checking';refreshOnlineAvail();
  if(window.BOMBOMBA_SERVERS){
    // Versão do site (Vercel): servidor escolhido em Opções (Firebase ou Supabase); Automático usa o mais rápido
    NET.ext=true;
    const S=window.BOMBOMBA_SERVERS;let p=save.server;
    if(p==='auto'||!S.list.includes(p)){
      if(save.server==='auto'&&S.list.length>1){await runPings();const ok=S.list.filter(k=>NET.pings[k]!=null).sort((a,b)=>NET.pings[a]-NET.pings[b]);p=ok[0]||S.def;}
      else p=S.def;
    }
    NET.provider=p;
    try{NET.api=p?await apiFor(p):null;}catch(e){NET.api=null;}
    NET.why=NET.api?'':'server';NET.checked=true;refreshOnlineAvail();if(visible('online'))buildOnline();if(visible('opts'))buildOpts();return;
  }
  for(let i=0;i<100&&!(window.claude&&typeof window.claude.use==='function');i++)await wait(100);
  if(!(window.claude&&typeof window.claude.use==='function')){NET.api=null;NET.why='noclaude';}
  else{
    try{NET.api=await window.claude.use('room');}catch(e){NET.api=null;}
    if(NET.api)NET.why='';
    else{
      NET.why='unavailable';
      try{const pm=await window.claude.use('permissions');NET.perm=pm;if(pm){const st=await pm.state('room');if(st==='denied')NET.why='denied';}}catch(e){}
    }
  }
  NET.checked=true;refreshOnlineAvail();if(visible('online'))buildOnline();
}
/* Conexão por servidor, reaproveitada (trocar de servidor não recarrega a página) */
async function apiFor(p){
  NET.apis=NET.apis||{};if(NET.apis[p])return NET.apis[p];
  const n=await window.BOMBOMBA_SERVERS.load(p),a=n?await n.connect():null;
  if(a)NET.apis[p]=a;return a;
}
const SERVER_NAMES={firebase:'Firebase',supabase:'Supabase'};
/* Mede o tempo de resposta de cada servidor (só na versão do site) */
async function runPings(force){
  const S=window.BOMBOMBA_SERVERS;if(!S)return;
  NET.pinging=true;if(visible('opts'))buildOpts();
  const res=await Promise.all(S.list.map(p=>S.ping(p,force).catch(()=>null)));
  NET.pings={};S.list.forEach((p,i)=>NET.pings[p]=res[i]);NET.pingAt=Date.now();NET.pinging=false;
  if(visible('opts'))buildOpts();
}
checkOnline();
function refreshOnlineAvail(){
  $('#onlineNote').textContent=NET.api?'Crie uma sala, passe o código e jogue com até 3 amigos.':NET.checked?(NET.ext?'Servidor de salas indisponível. Toque para ver detalhes.':'Indisponível nesta conta agora. Toque para ver como liberar.'):'Verificando a conexão…';
}
function genCode(){const A='abcdefghjkmnpqrstuvwxyz23456789';let s='';const r=new Uint32Array(5);try{crypto.getRandomValues(r);}catch(e){for(let i=0;i<5;i++)r[i]=Math.random()*1e9;}for(let i=0;i<5;i++)s+=A[r[i]%A.length];return s;}
function myPeer(){if(!NET.room)return null;const me=NET.room.peers().find(p=>p.isMe&&p.sameTab);return me?me.peer:null;}
/* Outra aba ou aparelho da mesma conta também vem com isMe=true: só a própria aba (isMe && sameTab) é "eu" */
const otherTab=p=>!(p.isMe&&p.sameTab);
function findHost(){return hostIn(NET.room);}
function guestInfo(label){
  const p=NET.room&&NET.room.peers().find(x=>x.peer===label),pr=(p&&p.presence)||{};
  return {pk:pr.pk===1,t:Number.isInteger(pr.tm)&&TEAMS[pr.tm]?pr.tm:null,tr:typeof pr.tr==='string'&&has(TRAILS,pr.tr)?pr.tr:'none',nm:cleanName(pr.nick,'Jogador'),ch:typeof pr.ch==='string'&&has(CHARS,pr.ch)?pr.ch:'faisca',sk:typeof pr.sk==='string'&&has(SKINS,pr.sk)?pr.sk:'padrao'};
}
function setStatus(sel,msg,err){const el=$(sel);el.textContent=msg||'';el.classList.toggle('err',!!err);}
function hookRoom(r){
  NET.unsub.push(r.onPeers(()=>{if(NET.role==='host'){if(NET.phase==='lobby'){hostAssign();hostPublishLobby();if(visible('lobby'))renderLobby();}}else if(visible('lobby'))renderLobby();},()=>leaveRoom('A conexão com a sala caiu.')));
}
async function createRoom(){
  if(!NET.api||NET.room)return;
  chatReset();
  setStatus('#onStatus','Criando sala…');
  for(let tries=0;tries<3;tries++){
    const code=genCode();let r;
    try{r=await NET.api.join('bombomba-'+code);}catch(e){await wait(1200);continue;}
    await wait(900);
    if(r.peers().some(p=>otherTab(p)&&p.presence&&p.presence.role==='host')){try{await r.leave();}catch(e){}continue;}
    scoreReset();
    Object.assign(NET,{room:r,role:'host',code,order:[],mi:save.map,phase:'lobby',slots:[{k:'host'},{k:'open'},{k:'open'},{k:'open'}]});
    hookRoom(r);hostPublishLobby();setStatus('#onStatus','');show('lobby');return;
  }
  setStatus('#onStatus','Não foi possível criar a sala agora. Tente de novo em instantes.',true);
}
const hostIn=r=>r?r.peers().find(p=>otherTab(p)&&p.presence&&p.presence.role==='host'&&p.presence.v===1):null;
/* Entrar: na versão do site, procura o código em todos os servidores ao mesmo tempo
   (a sala pode ter sido criada em outro servidor); fica no primeiro onde o anfitrião aparece */
async function joinRoom(){
  if(!NET.api||NET.room||NET.joining)return;
  const code=$('#codeIn').value.toLowerCase().replace(/[^a-z0-9]/g,'');
  if(code.length!==5){setStatus('#onStatus','O código tem 5 letras ou números.',true);return;}
  setStatus('#onStatus','Entrando na sala…');
  NET.joining=true;
  const S=NET.ext&&window.BOMBOMBA_SERVERS,provs=S?[NET.provider,...S.list.filter(p=>p!==NET.provider)]:[null];
  NET.myTeam=null;chatReset();
  const hello={v:1,role:'guest',nick:save.nick,ch:save.char,sk:save.skin,tr:save.trail,tm:-1,in:NO_INPUT};
  const cands=(await Promise.all(provs.map(async p=>{
    const api=p?await apiFor(p).catch(()=>null):NET.api;if(!api)return null;
    let r=null;for(let t=0;t<3&&!r;t++){try{r=await api.join('bombomba-'+code);}catch(e){if(t<2){setStatus('#onStatus',`Conexão lenta, tentando de novo (${t+2}/3)…`);await wait(1200);}}}
    if(!r)return null;try{await r.presence(hello);}catch(e){}
    return {p,api,r};
  }))).filter(Boolean);
  if(!cands.length){NET.joining=false;setStatus('#onStatus','Não foi possível entrar agora. Confira a internet e tente de novo.',true);return;}
  const t0=Date.now();let k=0,win=null;
  while(Date.now()-t0<15000&&!(win=cands.find(c=>hostIn(c.r)))){
    await wait(250);
    if(++k%8===0)cands.forEach(c=>c.r.presence({v:1,role:'guest',nick:save.nick,ch:save.char,sk:save.skin,tr:save.trail}).catch(()=>{}));
    setStatus('#onStatus',`Procurando a sala ${code.toUpperCase()}… quem criou a sala precisa estar com o jogo aberto na tela.`);
  }
  for(const c of cands)if(c!==win){try{await c.r.leave();}catch(e){}}
  if(!win){
    const r=cands[0].r,others=r.peers().filter(otherTab).length,conn=typeof r.connected==='function'?r.connected():true;
    NET.joining=false;resetNet();
    setStatus('#onStatus',!conn?'Sem conexão com o servidor de salas. Verifique a internet e tente de novo.':others?'Há alguém nessa sala, mas não é quem a criou. Peça um código novo.':'Sala não encontrada. Confira o código e se quem criou a sala está com o jogo aberto na tela da sala.',true);return;
  }
  if(win.p&&win.p!==NET.provider){NET.provider=win.p;NET.api=win.api;}
  Object.assign(NET,{room:win.r,role:'guest',code,phase:'',seenS:null,seenR:null,seenL:null,lastIn:'',hostSeen:Date.now()});
  NET.joining=false;hookRoom(win.r);setStatus('#onStatus','');scoreReset();
}
function resetNet(){chatReset();NET.unsub.forEach(u=>{try{u();}catch(e){}});Object.assign(NET,{role:null,room:null,code:'',slots:null,order:[],phase:'',unsub:[],seenS:null,seenR:null,seenL:null});}
async function leaveRoom(msg){
  const r=NET.room;resetNet();G=null;
  if(r){try{await r.leave();}catch(e){}}
  show('online');setStatus('#onStatus',msg||'',!!msg);
}
/* Anfitrião: distribui as vagas na ordem em que os convidados chegam */
function hostAssign(){
  const guests=NET.room.peers().filter(p=>otherTab(p)&&p.presence&&p.presence.role==='guest'&&p.presence.v===1);
  const labels=new Set(guests.map(g=>g.peer));
  for(const g of guests)if(!NET.order.includes(g.peer))NET.order.push(g.peer);
  NET.order=NET.order.filter(l=>labels.has(l));
  NET.slots.forEach(s=>{if(s.k==='peer'&&!labels.has(s.pe)){s.k=s.base||'open';delete s.pe;}});
  for(const l of NET.order){
    if(NET.slots.some(s=>s.k==='peer'&&s.pe===l))continue;
    const s=NET.slots.find(s=>s.k==='open')||NET.slots.find(s=>s.k==='cpu');if(!s)break;
    s.base=s.k;s.k='peer';s.pe=l;
  }
}
const slotKey=(s,i)=>s.k==='host'?'h':s.k==='peer'?s.pe:'c'+i;
function slotPublic(s,i){
  const w=winsOf(slotKey(s,i));
  const t=s.k==='open'||s.k==='off'?null:slotTeam(s);
  if(s.k==='host')return {k:'h',nm:save.nick,ch:save.char,sk:save.skin,tr:save.trail,w,t};
  if(s.k==='peer')return {k:'p',pe:s.pe,w,...guestInfo(s.pe)}; // o time do convidado vem da presença dele (t)
  if(s.k==='cpu')return {k:'c',ch:s.ch||'rocha',w,t};
  return {k:s.k==='off'?'x':'o'};
}
function hostPublishLobby(){if(NET.room)NET.room.presence({v:1,role:'host',ph:'lobby',S:null,R:null,L:{mi:NET.mi,c:save.cpu,n:itemsTotal(),s:NET.slots.map(slotPublic)}}).catch(()=>{});}
function readLobby(){
  if(NET.role==='host')return {mi:NET.mi,c:save.cpu,n:itemsTotal(),s:NET.slots.map(slotPublic)};
  const h=findHost(),L=h&&h.presence.L;
  if(!L||typeof L!=='object'||!Array.isArray(L.s))return null;
  const kinds=['h','p','c','o','x'];
  return {mi:Math.max(-1,Math.min(MAPS.length-1,num(L.mi)|0)),c:typeof L.c==='string'&&has(CPU_LEVELS,L.c)?L.c:'medium',n:Math.max(0,Math.min(ITEMS_TOTAL_MAX,num(L.n)|0)),s:L.s.slice(0,4).map(x=>{
    x=x&&typeof x==='object'?x:{};const k=kinds.includes(x.k)?x.k:'o';
    return {k,t:Number.isInteger(x.t)&&TEAMS[x.t]?x.t:null,pk:x.pk===true,w:Math.max(0,Math.min(9999,num(x.w)|0)),nm:cleanName(x.nm,'Jogador'),pe:typeof x.pe==='string'?x.pe.slice(0,64):'',ch:typeof x.ch==='string'&&has(CHARS,x.ch)?x.ch:'faisca',sk:typeof x.sk==='string'&&has(SKINS,x.sk)?x.sk:'padrao'};
  })};
}
/* Ninguém começa a partida enquanto alguém escolhe personagem ou compra algo (evita problema no meio de uma compra) */
function pickingNames(){return NET.slots.filter(s=>s.k==='peer').map(s=>guestInfo(s.pe)).filter(g=>g.pk).map(g=>g.nm);}
function hostStart(){
  hostAssign();
  const busy=pickingNames();
  if(busy.length){setStatus('#lobStatus',`Espere ${busy.join(', ')} terminar de escolher o personagem.`,true);return;}
  if(!teamsOk(NET.slots.map(slotPublic).filter(x=>x.k==='h'||x.k==='p'||x.k==='c').map(x=>x.t))){setStatus('#lobStatus','Todos estão no mesmo time: alguém precisa trocar de cor.',true);return;}
  const slots=NET.slots.map((s,i)=>{
    const team=s.k==='peer'?guestInfo(s.pe).t:slotTeam(s);
    if(s.k==='host')return {kind:'human',dev:'all',ch:save.char,sk:save.skin,nm:save.nick,key:'h',team,tr:save.trail};
    if(s.k==='peer'){const g=guestInfo(s.pe);return {kind:'human',dev:'net',peer:s.pe,ch:g.ch,sk:g.sk,nm:g.nm,key:s.pe,team,tr:g.tr};}
    if(s.k==='cpu')return {kind:'cpu',ch:s.ch||'rocha',sk:'padrao',nm:CHARS[s.ch||'rocha'].name,key:'c'+i,team};
    return null;
  });
  if(slots.filter(Boolean).length<2){setStatus('#lobStatus','Precisa de pelo menos 2 jogadores. Espere alguém entrar ou coloque CPUs nas vagas.',true);return;}
  NET.phase='game';newGame(Object.assign(setupBase('online',NET.mi),{slots}));show(null);NET.lastPub=0;
}
function hostBackToLobby(){G=null;NET.phase='lobby';hostAssign();hostPublishLobby();show('lobby');}
/* Entrada de um convidado, lida da presença dele; se ele sair, uma CPU assume */
function netInput(p){
  const peer=NET.room&&NET.room.peers().find(x=>x.peer===p.peer);
  if(!peer||!peer.presence||peer.presence.role!=='guest'){p.ctrl='cpu';p.col=CPU_COL;p.next=null;p.wait=0.2;feedPush(`${p.name} saiu. Uma CPU assumiu o lugar.`);return NO_INPUT;}
  const i=peer.presence.in&&typeof peer.presence.in==='object'?peer.presence.in:{};
  const fin=v=>typeof v==='number'&&Number.isFinite(v)?v:undefined;
  return {d:DIR_IDS.includes(i.d)?i.d:null,d2:DIR_IDS.includes(i.d2)&&perpTo(i.d2,i.d)?i.d2:null,b:i.b===true,ab:num(i.ab),ac:num(i.ac),rm:num(i.rm),bp:num(i.bp),em:Array.isArray(i.em)&&Number.isInteger(i.em[0])&&Number.isInteger(i.em[1])?[i.em[0],i.em[1]]:undefined,bx:Number.isInteger(i.bx)?i.bx:undefined,by:Number.isInteger(i.by)?i.by:undefined,q:Math.max(0,num(i.q)|0),gn:Math.max(0,Math.min(13,num(i.gn)|0)),x:fin(i.x),y:fin(i.y),z:i.z===1?1:i.z===0?0:undefined,f:num(i.f,-1)|0};
}
/* Quantas vezes o jogador pegou cada item (o que vira ícone + número no HUD) */
function itemCounts(p){const c={};for(const k of p.got||[])c[k]=(c[k]||0)+1;return c;}
const cntStr=c=>ITEM_IDS.map(k=>Math.min(35,c[k]||0).toString(36)).join('');
function levelStr(lv){
  let g='',fl='',pu='';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    g+=lv.grid[y][x];const f=lv.fl[y][x];fl+=f>0?Math.max(1,Math.min(9,Math.ceil(f/FLAME_T*9))):0;
    const u=lv.pu[y][x];pu+=u&&lv.puT[y][x]<=G.clock?ITEMS[u].c:'.';
  }
  return [g,fl,pu];
}
function snap(){
  const [g,fl,pu]=levelStr(G.levels[0]);
  if(!G.t0)G.t0=performance.now();
  const S={m:G.match,mi:G.mi,g,fl,pu,ht:Math.round(performance.now()-G.t0),
    I:G.players.map(p=>[p.char,p.skin,p.name,p.slot,p.ctrl==='cpu'?0:1,p.peer||'',winsOf(p.key),p.team==null?-1:p.team,p.steps]),
    P:G.players.map(p=>[r2(p.x),r2(p.y),DIR_IDS.indexOf(p.dir),p.alive?1:0,0,Math.max(0,HOW.indexOf(p.how)),p.stun>0?1:0,p.shield>0?Math.round(p.shield*10):0,p.ghost>0?1:0,
      0,p.carry?p.carry.lv:0,p.carry?Math.round(p.carry.charge*10):0,p.moving?1:0,Math.round(p.cd*10),
      p.maxBombs,p.range,Math.round((p.speed-3.3)/0.45),cntStr(itemCounts(p)),p.kills,p.carry&&p.carry.wave?1:0,
      p.z|0,Math.ceil(p.shade),Math.ceil(p.blind),Math.ceil(p.rev),p.remote?1:0,p.spirit?1:0,p.gAim|0,p.ack|0,p.jump?[p.jump.tx,p.jump.ty,Math.round(p.jump.dur*100),p.jump.h|0,Math.round(p.jump.t*100)]:0,p.bubble?1:0,Math.ceil(p.pull),Math.ceil(p.lockT),p.emote?p.emote.id+1:0,p.emote?Math.round(p.emote.t*10):0]),
    B:G.bombs.filter(b=>!b.dead&&!b.held).slice(0,40).map(b=>{const v=bombVis(b);return [r2(v.x),r2(v.y),Math.round(v.h),b.lv,b.wave?1:0,Math.round(Math.max(0,b.t)*10),b.z|0,b.remote?1:0,b.owner?G.players.indexOf(b.owner):-1,b.pierce?1:0];}),
    S:G.saws.map(s=>[r2(s.x),r2(s.y)]),mg:G.mags.map(m=>DIR_IDS.indexOf(m.d)),pp:G.pair,pt:Math.round(G.pairT*10),al:G.alt?1:0,sk:(G.skels||[]).map(s=>[s.id%1000,r2(s.x),r2(s.y),s.chase?1:0,Math.round(Math.max(0,s.rise)*10)]),kw:G.skelWarn==null?-1:G.skelWarn,sp:G.sprouts.map(s=>[s.x,s.y,Math.round(s.t*10)]),br:G.beltRev?1:0,bt:Math.round(G.beltT*10),wv:G.waves.map(w=>[w.l,Math.round(w.c*100)]),lt:G.lanes.map(l=>Math.round(l.t*10)),V:G.vents.map(v=>Math.round(Math.max(0,v.t)*10)),
    X:G.fx.slice(-10).map(f=>[FX.indexOf(f.type),r2(f.x),r2(f.y),Math.round(f.t*100),f.dx||0,f.dy||0,f.k?ITEMS[f.k].c:'',r2(f.fx||0),r2(f.fy||0),f.wave?1:0,f.z|0,f.n||0]),
    E:G.ev.slice(),t:Math.ceil(G.time),st:Math.round(G.start*10),sd:G.sudden?1:0,sh:Math.round(G.shake*10),ms:G.msg||''};
  if(G.levels[1]){const [g1,f1,p1]=levelStr(G.levels[1]);S.g1=g1;if(/[1-9]/.test(f1))S.f1=f1;if(/[^.]/.test(p1))S.p1=p1;}
  if(JSON.stringify(S).length>3600){S.X=[];S.E=S.E.slice(-5);}
  if(JSON.stringify(S).length>3800)S.B=S.B.slice(0,20);
  return S;
}
function netHostTick(now){
  if(NET.room&&NET.phase==='lobby'&&now-NET.lastPub>2000){NET.lastPub=now;hostPublishLobby();return;}
  if(!NET.room||NET.phase!=='game'||!G||G.client||G.over||now-NET.lastPub<((NET.api&&NET.api.rateMs)||50))return;
  NET.lastPub=now;NET.room.presence({v:1,role:'host',ph:'game',L:null,R:null,S:snap()}).catch(()=>{});
}
/* Convidado: monta a arena a partir do estado do anfitrião (tudo validado antes de usar) */
function clientPlayer(){return {x:0,y:0,tx:0,ty:0,z:0,dir:'down',alive:true,deathT:0,how:'fire',stun:0,shield:0,ghost:0,carry:null,moving:false,anim:0,cd:0,maxBombs:1,range:2,spd:0,cnt:{},seen:{},kills:0,shade:0,blind:0,rev:0,remote:false,spirit:false,bubble:false,pull:0,lockT:0,emote:null,team:null,steps:'none',dustD:0,gAim:0,ring:0,wins:0,buf:[],errN:0,fresh:true};}
function applyLevel(lv,g,fl,pu){
  if(typeof g==='string'&&g.length===W*H)for(let i=0;i<W*H;i++){const x=i%W,y=(i/W)|0,c=g.charCodeAt(i)-48,v=c===1?1:c===2?2:0;if(v===1&&lv.grid[y][x]!==1&&!lv.baseHard[y][x])lv.fallT[y][x]=G.clock;if(v===2&&lv.grid[y][x]===0&&G.M.sprout)lv.riseT[y][x]=G.clock;lv.grid[y][x]=v;}
  for(let i=0;i<W*H;i++){
    const y=(i/W)|0,x=i%W;
    lv.fl[y][x]=typeof fl==='string'&&fl.length===W*H?Math.max(0,Math.min(9,fl.charCodeAt(i)-48))/9*FLAME_T:0;
    lv.pu[y][x]=typeof pu==='string'&&pu.length===W*H?ITEM_BY_CODE[pu[i]]||null:null;
  }
}
function applySnap(S){
  if(!S||typeof S!=='object')return;
  const mi=Math.max(0,Math.min(MAPS.length-1,num(S.mi)|0));
  const first=!G||!G.client||G.match!==S.m||G.mi!==mi;
  if(first){
    const M=MAPS[mi],levels=[makeLevel(mi,0,()=>1)];if(M.two)levels.push(makeLevel(mi,1,()=>1));
    G={client:true,match:S.m,mi,M,levels,players:[],bombs:[],fx:[],saws:[],mags:(M.mags||[]).map(([x,y,d])=>({x,y,d,spin:0})),lanes:(M.lanes||[]).map(makeLane),waves:[],vents:(M.vents||[]).map(([x,y])=>({x,y,t:9})),
      portals:(M.pads||[]).flat(),pads:[],pair:0,pairT:PAIR_T,beltRev:false,beltT:BELT_FLIP,dust:[],alt:false,sprouts:[],skels:[],skelWarn:-1,time:ROUND_TIME,start:0,intro:INTRO_T,clock:0,shake:0,sudden:false,sdBan:0,msg:'',lastEv:-1,over:false,paused:false,mode:'online'};
    useLevel(0);buildPads();
  }
  /* Relógio do anfitrião → relógio local: o menor atraso visto recentemente vira a referência.
     Os outros jogadores são desenhados um pouco no passado (idelay), interpolando entre estados,
     então rajadas e buracos na rede não fazem ninguém pular */
  const now=performance.now(),ht=num(S.ht,-1);
  if(first){NET.offs=[];NET.lastHt=-1;NET.iv=70;NET.jit=20;NET.hist=[];G.pend=[];}
  let st=now;
  if(ht>=0){
    NET.offs.push(now-ht);if(NET.offs.length>60)NET.offs.shift();
    st=ht+Math.min(...NET.offs);
    NET.jit+=((now-st)-NET.jit)*0.1;
    if(NET.lastHt>=0&&ht>NET.lastHt)NET.iv+=(Math.min(400,ht-NET.lastHt)-NET.iv)*0.1;
    NET.lastHt=ht;
  }
  NET.idelay=Math.max(60,Math.min(320,NET.iv*1.3+NET.jit*1.5+15));
  applyLevel(G.levels[0],S.g,S.fl,S.pu);
  if(S.al===1&&G.M.alt&&!G.alt)shipVisual(); // Naufrágio: o navio quebrou no anfitrião
  if(G.M.sprout)G.sprouts=(Array.isArray(S.sp)?S.sp.slice(0,12):[]).filter(a=>Array.isArray(a)&&inner(num(a[0])|0,num(a[1])|0)).map(a=>({x:num(a[0])|0,y:num(a[1])|0,t:Math.max(0,Math.min(2,num(a[2])/10))}));
  if(G.levels[1])applyLevel(G.levels[1],S.g1,S.f1,S.p1);
  const I=Array.isArray(S.I)?S.I.slice(0,4):[],Pl=Array.isArray(S.P)?S.P.slice(0,4):[];
  const n=Math.min(I.length,Pl.length);let rebuilt=G.players.length!==n;const myId=myPeer(),two=G.levels.length>1;
  for(let i=0;i<n;i++){
    const info=Array.isArray(I[i])?I[i]:[],a=Array.isArray(Pl[i])?Pl[i]:[];
    const p=G.players[i]||(G.players[i]=clientPlayer());
    const ch=typeof info[0]==='string'&&has(CHARS,info[0])?info[0]:'faisca',sk=typeof info[1]==='string'&&has(SKINS,info[1])?info[1]:'padrao',nm=cleanName(info[2],'?');
    if(p.char!==ch||p.name!==nm)rebuilt=true;
    const slot=Math.max(0,Math.min(3,num(info[3])|0)),human=info[4]===1;
    const team=Number.isInteger(info[7])&&TEAMS[info[7]]?info[7]:null;
    Object.assign(p,{char:ch,skin:sk,name:nm,slot,ctrl:human?'net':'cpu',peer:typeof info[5]==='string'?info[5].slice(0,64):'',team,steps:typeof info[8]==='string'&&has(TRAILS,info[8])?info[8]:'none',
      col:team!=null?TEAMS[team].col:human?SLOT_COL[slot]:CPU_COL,tag:human?'P'+(slot+1):'CPU'});
    p.tx=Math.max(0,Math.min(W-1,num(a[0])));p.ty=Math.max(0,Math.min(H-1,num(a[1])));
    const z=two&&a[20]===1?1:0,mine=!!myId&&p.peer===myId,spirit=a[25]===1;
    if(p.fresh||p.z!==z||p.spirit!==spirit){p.x=p.tx;p.y=p.ty;p.buf.length=0;p.fresh=false;if(spirit)p.ring=ringParam(p.tx,p.ty);}
    p.z=z;p.spirit=spirit;p.wins=Math.max(0,Math.min(9999,num(info[6])|0));
    if(!mine){p.buf.push({t:st,x:p.tx,y:p.ty});if(p.buf.length>24)p.buf.shift();p.gAim=Math.max(0,Math.min(13,num(a[26])|0));}
    else reconcile(p,num(a[27])|0);
    /* Pulo: o convidado anima o arco inteiro localmente (do ponto atual até a casa de destino),
       em vez de seguir as posições que chegam aos trancos pela rede */
    const J=a[28];
    if(Array.isArray(J)&&!p.jr&&Number.isInteger(J[0])&&Number.isInteger(J[1])&&inner(J[0],J[1])){
      const key=J[0]+','+J[1];
      if(!(mine&&p.jrKey===key&&performance.now()-p.jrEnd<1200)){
        const dur=Math.max(0.2,Math.min(1,num(J[2])/100)),h=Math.max(4,Math.min(24,num(J[3]))),t=Math.max(0,Math.min(dur,num(J[4])/100));
        p.jr={fx:p.x,fy:p.y,tx:J[0],ty:J[1],dur:Math.max(0.15,dur-t),h,t:0};p.jrKey=key;
      }
    }
    if(!mine)p.dir=DIR_IDS[num(a[2])|0]||'down';
    const alive=a[3]===1;if(p.alive&&!alive)p.deathT=0;p.alive=alive;
    p.how=HOW[num(a[5])|0]||'fire';p.stun=a[6]===1?1:0;p.shield=num(a[7])/10;p.ghost=a[8]===1?1:0;
    const lv=Math.max(0,Math.min(3,num(a[10])|0));p.carry=lv?{lv,charge:num(a[11])/10,wave:a[19]===1,held:true,t:9}:null;
    if(!mine)p.moving=a[12]===1;p.cd=num(a[13])/10;p.maxBombs=num(a[14],1)|0;p.range=num(a[15],2)|0;p.spd=num(a[16])|0;p.kills=num(a[18])|0;
    const cs=typeof a[17]==='string'&&/^[0-9a-z]{0,24}$/.test(a[17])?a[17]:'';
    p.cnt={};ITEM_IDS.forEach((k,j)=>{const v=parseInt(cs[j]||'0',36)||0;if(v)p.cnt[k]=v;});
    const sec=v=>Math.max(0,Math.min(20,num(v)));
    p.shade=sec(a[21]);p.blind=sec(a[22]);p.rev=sec(a[23]);p.remote=a[24]===1;
    p.bubble=a[29]===1;p.pull=sec(a[30]);p.lockT=sec(a[31]);
    const em=num(a[32])|0;p.emote=em>=1&&em<=EMOTES.length?{id:em-1,t:Math.max(0.1,Math.min(2.2,num(a[33])/10))}:null;
  }
  G.players.length=n;
  G.bombs=(Array.isArray(S.B)?S.B.slice(0,60):[]).filter(Array.isArray).map(b=>({x:num(b[0]),y:num(b[1]),h:Math.max(0,num(b[2])),air:num(b[2])>0,lv:Math.max(1,Math.min(3,num(b[3],1)|0)),wave:b[4]===1,t:num(b[5])/10,z:two&&b[6]===1?1:0,remote:b[7]===1,own:Number.isInteger(b[8])?b[8]:-1,pierce:b[9]===1,dead:false}));
  const Sw=Array.isArray(S.S)?S.S.slice(0,8):[];
  G.saws=Sw.map((s,i)=>{const o=G.saws[i]||{x:num(s[0]),y:num(s[1])};o.tx=num(s[0]);o.ty=num(s[1]);return o;});
  if(G.M.crypts){ // esqueletos do Cemitério: posição alvo de cada um (por id), o movimento é suavizado no quadro
    const old=new Map(G.skels.map(s=>[s.id,s]));
    G.skels=(Array.isArray(S.sk)?S.sk.slice(0,4):[]).filter(Array.isArray).map(a=>{const id=num(a[0])|0,tx=Math.max(0,Math.min(W-1,num(a[1]))),ty=Math.max(0,Math.min(H-1,num(a[2])));
      const o=old.get(id)||{id,x:tx,y:ty,anim:0};o.tx=tx;o.ty=ty;o.chase=a[3]===1;o.rise=Math.max(0,Math.min(SKEL_RISE,num(a[4])/10));return o;});
    G.skelWarn=Number.isInteger(S.kw)&&S.kw>=0&&S.kw<G.M.crypts.length?S.kw:-1;
  }
  if(Array.isArray(S.V))G.vents.forEach((v,i)=>v.t=num(S.V[i],90)/10);
  if(Array.isArray(S.wv))G.waves=S.wv.slice(0,12).filter(w=>Array.isArray(w)&&G.lanes[num(w[0],-1)]).map(w=>({l:num(w[0]),c:Math.max(-1,Math.min(20,num(w[1])/100))}));
  if(Array.isArray(S.lt))G.lanes.forEach((l,i)=>l.t=Math.max(0,num(S.lt[i],50)/10));
  if(Number.isInteger(S.pp)&&S.pp>=0&&S.pp<PAIRS.length&&S.pp!==G.pair){G.pair=S.pp;buildPads();}
  G.pairT=Math.max(0,num(S.pt,150)/10);G.beltRev=S.br===1;G.beltT=Math.max(0,num(S.bt,300)/10);
  if(Array.isArray(S.mg))G.mags.forEach((m,i)=>{const d=DIR_IDS[num(S.mg[i],-1)];if(d&&d!==m.d){m.d=d;m.spin=0.25;}});
  G.fx=(Array.isArray(S.X)?S.X.slice(0,16):[]).filter(Array.isArray).map(f=>({type:FX[num(f[0],-1)|0],x:num(f[1]),y:num(f[2]),t:num(f[3])/100,dx:Math.sign(num(f[4])),dy:Math.sign(num(f[5])),k:ITEM_BY_CODE[f[6]],fx:num(f[7]),fy:num(f[8]),wave:f[9]===1,z:two&&f[10]===1?1:0,n:Math.max(1,Math.min(2,num(f[11],1)|0))})).filter(f=>f.type);
  if(Array.isArray(S.E)){let mx=G.lastEv;for(const e of S.E.slice(-20)){if(!Array.isArray(e))continue;const id=num(e[0],-1);if(id>G.lastEv&&G.lastEv>=0&&SFX_NAMES.includes(e[1]))sfx(e[1]);mx=Math.max(mx,id);}G.lastEv=Math.max(mx,0);}
  G.time=Math.max(0,num(S.t,ROUND_TIME));G.start=Math.max(0,num(S.st))/10;
  G.sudden=S.sd===1;
  G.shake=Math.max(0,Math.min(1,num(S.sh)/10));G.msg=typeof S.ms==='string'&&S.ms==='EMPATE!'?S.ms:'';
  const me=meP();
  if(me)SPECIAL.forEach(k=>{if(me.cnt[k]&&!me.seen[k]){me.seen[k]=1;itemTip(k,me);}});
  if(first||rebuilt)onNewMatch();
}
/* Correção do próprio boneco: compara a posição oficial com o caminho que o convidado enviou
   desde a entrada que o anfitrião confirmou (ack). Só corrige se a diferença persistir por 3 estados,
   deslocando pelo erro (sem voltar no tempo); diferença enorme volta direto para a posição oficial */
function reconcile(p,ack){
  if(!ack||!(p.alive||p.spirit)||!NET.hist.some(e=>e.q===ack)){p.errN=0;return;}
  /* O anfitrião pode estar em qualquer ponto do caminho enviado depois do ack (ainda alcançando);
     o erro é a distância até o ponto mais próximo desse caminho */
  let h=null,e=Infinity;
  for(const k of NET.hist)if(k.q>=ack){const d=Math.hypot(p.tx-k.x,p.ty-k.y);if(d<e){e=d;h=k;}}
  const dx=p.tx-h.x,dy=p.ty-h.y;
  if(e<=0.6){p.errN=0;return;}
  if(e<4&&++p.errN<3)return;
  let nx=p.x+dx,ny=p.y+dy;
  if(e>=4||p.spirit||!inner(Math.round(nx),Math.round(ny))||G.levels[p.z|0].grid[Math.round(ny)][Math.round(nx)]!==0){nx=p.tx;ny=p.ty;}
  p.x=nx;p.y=ny;if(p.spirit)p.ring=ringParam(nx,ny);
  NET.hist.length=0;p.errN=0;p.snaps=(p.snaps||0)+1;
}
function jumpAnim(p,dt){
  const j=p.jr;j.t+=dt;const f=Math.min(1,j.t/j.dur),e=jumpEase(f);
  p.x=j.fx+(j.tx-j.fx)*e;p.y=j.fy+(j.ty-j.fy)*e;p.moving=true;
  if(f>=1){p.x=j.tx;p.y=j.ty;p.jr=null;p.jrEnd=performance.now();p.buf.length=0;NET.hist.length=0;p.errN=0;p.farT=0;}
}
/* Convidado começa o próprio pulo na hora (Mola ou trampolim), com as mesmas regras do anfitrião */
function predictJump(p,inp){
  if(p.jr||!p.alive||p.stun>0||p.carry)return false;
  useLevel(p.z|0);
  const tx=Math.round(p.x),ty=Math.round(p.y);
  if(G.L.tramp[ty][tx]&&Math.abs(p.x-tx)<0.2&&Math.abs(p.y-ty)<0.2&&performance.now()-(p.jrEnd||0)>350){
    const t=trampTarget(p);if(t){p.jr={fx:p.x,fy:p.y,tx:t.x,ty:t.y,dur:TRAMP_DUR,h:TRAMP_H,t:0};p.jrKey=t.x+','+t.y;return true;}
  }
  const ac=devInput('all').ac,live=playing()&&G.start<=0;
  if(ac!==NET.acSeen){
    NET.acSeen=ac;if(!live)return false;
    const front=bombAt(tx+DIRV[p.dir][0],ty+DIRV[p.dir][1]);
    if(p.cnt.jump&&!(p.cnt.punch&&front)&&performance.now()-(p.jrEnd||0)>800){
      const t=jumpTarget(p,p.dir);if(t){p.jr={fx:p.x,fy:p.y,tx:t.x,ty:t.y,dur:JUMP_DUR,h:JUMP_H,t:0};p.jrKey=t.x+','+t.y;return true;}
    }
  }
  return false;
}
/* Posição de um jogador remoto no instante rt (interpolada entre dois estados) */
function sampleAt(buf,rt){
  if(!buf.length)return null;
  if(rt<=buf[0].t)return buf[0];
  for(let i=buf.length-1;i>=0;i--)if(buf[i].t<=rt){
    const a=buf[i],b=buf[i+1];
    if(!b){ // passou do último estado: continua no mesmo ritmo por até 120 ms, sem pular quando o próximo chegar
      const z=buf[i-1];if(!z||a.t-z.t<=0||Math.abs(a.x-z.x)+Math.abs(a.y-z.y)>1)return a;
      const e=Math.min(rt-a.t,120)/(a.t-z.t);return {x:a.x+(a.x-z.x)*e,y:a.y+(a.y-z.y)*e};
    }
    const k=Math.min(1,(rt-a.t)/Math.max(1,b.t-a.t));
    if(Math.abs(b.x-a.x)+Math.abs(b.y-a.y)>2.5)return k<0.5?a:b;
    return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k};
  }
  return buf[buf.length-1];
}
function clientTick(dt){
  G.clock+=dt;G.intro=Math.max(0,G.intro-dt);G.sdBan=Math.max(0,G.sdBan-dt);
  const k=1-Math.exp(-dt*20),me=meP(),rt=performance.now()-(NET.idelay||100);
  for(const p of G.players){
    if(p.jr){jumpAnim(p,dt);if(p.moving)p.anim+=dt;continue;}
    if(p===me){if(!predictMe(p,dt)){if(Math.hypot(p.tx-p.x,p.ty-p.y)>2.5){p.x=p.tx;p.y=p.ty;}else{p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k;}}}
    else{const q=sampleAt(p.buf,rt);if(q){p.x=q.x;p.y=q.y;}}
    if(p.moving)p.anim+=dt;if(!p.alive)p.deathT+=dt;
  }
  // bomba prevista: aparece na hora em que o convidado aperta, até o anfitrião confirmar
  // Só prevê se o anfitrião também vai aceitar: vivo, sem tontura, sem carregar bomba e abaixo do limite de bombas
  const myI=G.players.indexOf(me),mineB=myI<0?0:G.bombs.filter(o=>o.own===myI).length,bp=devInput('all').bp;
  if(mineB>(NET.mineB|0))G.pend.splice(0,mineB-(NET.mineB|0)); // bomba confirmada pelo anfitrião substitui a prevista
  NET.mineB=mineB;
  if(bp!==NET.pendBp){
    NET.pendBp=bp;
    const x=Math.round(me?me.x:0),y=Math.round(me?me.y:0),z=me?me.z|0:0;
    if(me&&me.alive&&!me.spirit&&me.stun<=0&&!me.jr&&!me.carry&&G.start<=0&&playing()&&mineB+G.pend.length<me.maxBombs&&G.levels[z].grid[y][x]===0&&!G.bombs.some(o=>!o.air&&o.z===z&&Math.round(o.x)===x&&Math.round(o.y)===y)&&!G.pend.some(q=>q.x===x&&q.y===y))
      G.pend.push({x,y,z,lv:1,t:FUSE,wave:!!me.cnt.wave,pierce:!!me.cnt.pierce,born:G.clock});
  }
  G.pend=G.pend.filter(q=>G.clock-q.born<1.4);
  for(const s of G.saws){s.x+=(s.tx-s.x)*k;s.y+=(s.ty-s.y)*k;}
  for(const s of G.skels||[]){s.x+=(s.tx-s.x)*k;s.y+=(s.ty-s.y)*k;s.anim+=dt;if(s.rise>0)s.rise=Math.max(0,s.rise-dt);}
  for(const f of G.fx)f.t=Math.max(0,f.t-dt);
  for(const w of G.waves)w.c+=WAVE_SPEED*dt; // ondas seguem andando entre um estado e outro
  for(const l of G.lanes)l.t=Math.max(0,l.t-dt);
  G.pairT=Math.max(0,G.pairT-dt);G.beltT=Math.max(0,G.beltT-dt);
  for(const p of G.players)if(p.emote){p.emote.t-=dt;if(p.emote.t<=0)p.emote=null;}
}
/* Previsão: o convidado move o próprio boneco na hora, com as mesmas regras do anfitrião.
   O anfitrião aceita essa posição se for plausível; se divergir muito (teleporte, arrancada,
   pulo, morte), o convidado volta para a posição oficial. Parado, ele converge devagar. */
function predictMe(p,dt){
  const inp=G.start<=0&&playing()?devInput('all'):NO_INPUT;
  if(p.spirit){ // fantasma: anda pela borda e mira com a BOMBA segurada
    if(inp.d)p.moving=ringMove(p,inp.d,GHOST_SPEED*dt);else p.moving=false;
    if(inp.b&&!NET.gB)NET.gHold=0;
    if(inp.b){NET.gHold+=dt;const nd=ghostNormal(Math.round(p.x),Math.round(p.y));p.gAim=nd?aimN(NET.gHold,ghostMax(nd)):0;NET.gn=p.gAim;}
    else p.gAim=0;
    NET.gB=inp.b;return true;
  }
  if(predictJump(p,inp))return true;
  if(!p.alive||p.stun>0){p.moving=false;return false;} // pulos do anfitrião chegam como jr (animação local), não pelo lift
  // rede de segurança: diferença grande que dura mais de 0,6 s volta para a posição oficial
  const err=Math.hypot(p.tx-p.x,p.ty-p.y),lim=Math.max(2.5,(3.3+0.45*p.spd)*0.9+1);
  p.farT=err>lim?(p.farT||0)+dt:0;
  if(p.farT>0.6){p.x=p.tx;p.y=p.ty;p.idleT=0;p.farT=0;NET.hist.length=0;p.snaps=(p.snaps||0)+1;return true;}
  useLevel(p.z|0);
  let d=inp.d;
  if(d&&p.rev>0)d=OPP[d]; // Avesso
  if(flowStep(p,dt,d))p.idleT=0; // esteira e onda também na previsão
  if(d){
    p.dir=d;const [dx,dy]=DIRV[d];useLevel(p.z|0);
    const sp=(3.3+0.45*p.spd)*(onIce(p)?1.6:1)*flowSlow(p)*dt,d2=G.M.open&&perpTo(inp.d2,inp.d)?(p.rev>0?OPP[inp.d2]:inp.d2):null;
    if(G.M.open)moveOpen(p,dx+(d2?DIRV[d2][0]:0),dy+(d2?DIRV[d2][1]:0),sp);else move(p,dx,dy,sp);
    p.moving=true;p.idleT=0;
  }else{
    p.moving=false;p.idleT=(p.idleT||0)+dt;
    if(p.idleT>0.5){const c=1-Math.exp(-dt*6);p.x+=(p.tx-p.x)*c;p.y+=(p.ty-p.y)*c;}
  }
  return true;
}
function netGuestTick(){
  const h=findHost();
  if(!h){if(Date.now()-NET.hostSeen>4000)leaveRoom('Quem criou a sala saiu. A sala foi fechada.');return;}
  NET.hostSeen=Date.now();
  const pr=h.presence,ph=pr.ph;
  if(ph==='lobby'){
    if(NET.phase!=='lobby'){NET.phase='lobby';G=null;show('lobby');}
    else if(pr.L!==NET.seenL&&visible('lobby'))renderLobby();
    NET.seenL=pr.L;
  }else if(ph==='game'){
    if(pr.S&&pr.S!==NET.seenS){NET.seenS=pr.S;applySnap(pr.S);}
    if(NET.phase!=='game'&&G){NET.phase='game';show(null);}
  }else if(ph==='result'&&pr.R&&(NET.phase!=='result'||num(pr.R.m)!==NET.seenR)){ // pela partida, não pelo objeto: a presença muda com os emotes
    NET.seenR=num(pr.R.m);NET.phase='result';showResult(decodeR(pr.R));
  }
  const live=G&&G.client&&playing(),base=live?devInput('all'):NO_INPUT,me=live?meP():null;
  // casa onde o convidado apertou BOMBA (o anfitrião aceita se for a dele ou vizinha)
  if(me&&base.bp!==NET.lastBp){NET.lastBp=base.bp;NET.bx=Math.round(me.x);NET.by=Math.round(me.y);}
  const inp={d:base.d,d2:base.d2,b:base.b,bp:base.bp,ab:base.ab,ac:base.ac,rm:base.rm,gn:NET.gn|0,bx:NET.bx,by:NET.by,em:NET.em};
  if(me&&(me.alive||me.spirit)&&!me.jr){inp.x=r2(me.x);inp.y=r2(me.y);inp.z=me.z|0;inp.f=DIR_IDS.indexOf(me.dir);}
  const key=JSON.stringify([inp.d,inp.d2,inp.b,inp.bp,inp.ab,inp.ac,inp.rm,inp.gn,inp.em]),pk=inp.x+','+inp.y+','+inp.f,now=performance.now();
  if(key!==NET.lastIn||(pk!==NET.lastPos&&now-(NET.lastInT||0)>=50)){
    // cada envio com posição ganha um número; o anfitrião devolve o último que alcançou (ack)
    if(inp.x!==undefined){inp.q=NET.seq=(NET.seq||0)+1;NET.hist.push({q:inp.q,x:inp.x,y:inp.y});if(NET.hist.length>90)NET.hist.shift();}
    NET.lastIn=key;NET.lastPos=pk;NET.lastInT=now;NET.room.presence({in:inp}).catch(()=>{});
  }
}
function decodeR(R){
  const rows=(Array.isArray(R.rows)?R.rows.slice(0,4):[]).map(r=>{
    r=r&&typeof r==='object'?r:{};const pe=typeof r.pe==='string'?r.pe.slice(0,64):'';
    return {nm:cleanName(r.nm,'?'),ch:typeof r.ch==='string'&&has(CHARS,r.ch)?r.ch:'faisca',sk:typeof r.sk==='string'&&has(SKINS,r.sk)?r.sk:'padrao',tag:/^(P[1-4]|CPU)$/.test(r.tg)?r.tg:'CPU',k:Math.max(0,num(r.k)|0),bl:Math.max(0,num(r.bl)|0),win:r.win===1,pe,own:!!pe&&pe===myPeer(),w:Math.max(0,Math.min(9999,num(r.w)|0))};
  });
  return {m:num(R.m),wn:cleanName(R.wn,''),wt:Number.isInteger(R.wt)&&TEAMS[R.wt]?R.wt:null,rows};
}
function meP(){
  if(!G)return null;
  if(G.client){const me=myPeer();return me?G.players.find(p=>p.peer===me)||null:null;}
  return G.players.find(p=>p.local&&p.alive)||G.players.find(p=>p.local)||null;
}
