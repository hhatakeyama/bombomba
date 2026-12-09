/* ---------- Salvamento (validado: nada de fora entra sem checagem) ---------- */
/* Arenas lançadas depois que o sorteio de arenas existia (saves antigos sem mapsSeen não as conheciam) */
const LATE_MAPS=['esteiras','colheita','naufragio','horta','cemiterio'];
const SAVE_KEY='bombomba.v1',OLD_SAVE_KEY='estopim.v1'; // nome antigo do jogo: o save é migrado na primeira abertura
const ACTIONS=[
  {id:'up',name:'Andar para cima'},{id:'down',name:'Andar para baixo'},{id:'left',name:'Andar para a esquerda'},{id:'right',name:'Andar para a direita'},
  {id:'bomb',name:'Bomba',sub:'Segure com a Luva'},{id:'ability',name:'Habilidade'},{id:'action',name:'Ação',sub:'Soco ou Mola'},{id:'remote',name:'Detonar',sub:'Com o Detonador'},{id:'emote',name:'Emotes',sub:'Abre a lista; 1 a 8 escolhem'}];
const PROFS=['k1','k2'];
const DEFAULT_KEYS={
  k1:{up:['KeyW',''],down:['KeyS',''],left:['KeyA',''],right:['KeyD',''],bomb:['Space',''],ability:['KeyE',''],action:['KeyQ',''],remote:['KeyR',''],emote:['KeyT','']},
  k2:{up:['ArrowUp',''],down:['ArrowDown',''],left:['ArrowLeft',''],right:['ArrowRight',''],bomb:['Enter','KeyJ'],ability:['ShiftRight','KeyK'],action:['Slash','KeyL'],remote:['Period','KeyI'],emote:['KeyO','']},
  pause:['KeyP','']};
const DEFAULT_TOUCH={size:'m',dead:12,ghost:true};
const BTN_SIZES={p:0.82,m:1,g:1.2};
const DEFAULT_ITEMS={};ITEM_IDS.forEach(k=>DEFAULT_ITEMS[k]=ITEMS[k].def);
const DEFAULT_SAVE={coins:0,tokens:0,chars:['faisca'],skins:['padrao'],char:'faisca',skin:'padrao',map:0,music:true,sfx:true,wins:0,games:0,nick:'Jogador',keys:DEFAULT_KEYS,touch:DEFAULT_TOUCH,cpu:'medium',items:DEFAULT_ITEMS,shake:true,ghosts:true,mapsOn:MAPS.map(M=>M.id),server:'auto',trails:['none'],trail:'none',vol:{mus:70,sfx:80}};
/* Limita a lista de itens: cada um no seu máximo e a soma no máximo geral (corta do maior) */
function clampItems(it){
  for(const k of ITEM_IDS)it[k]=Math.max(0,Math.min(ITEMS[k].max,Math.floor(it[k])||0));
  let tot=ITEM_IDS.reduce((s,k)=>s+it[k],0);
  while(tot>ITEMS_TOTAL_MAX){const k=ITEM_IDS.reduce((a,b)=>it[b]>it[a]?b:a);it[k]--;tot--;}
  return it;
}
function sanitize(raw){
  const s=JSON.parse(JSON.stringify(DEFAULT_SAVE));
  if(!raw||typeof raw!=='object')return s;
  const int=(v,min,max,d)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,Math.floor(v))):d;
  s.coins=int(raw.coins,0,9999999,s.coins);s.tokens=int(raw.tokens,0,9999999,0);
  s.wins=int(raw.wins,0,9999999,0);s.games=int(raw.games,0,9999999,0);
  s.map=int(raw.map,-1,MAPS.length-1,0); // -1 = aleatório
  if(Array.isArray(raw.chars))s.chars=[...new Set(['faisca',...raw.chars.filter(c=>typeof c==='string'&&has(CHARS,c))])];
  if(Array.isArray(raw.skins))s.skins=[...new Set(['padrao',...raw.skins.filter(c=>typeof c==='string'&&has(SKINS,c))])];
  s.char=s.chars.includes(raw.char)?raw.char:'faisca';
  s.skin=s.skins.includes(raw.skin)?raw.skin:'padrao';
  s.music=raw.music!==false;s.sfx=raw.sfx!==false;
  const vol=raw.vol&&typeof raw.vol==='object'?raw.vol:{},v100=(v,d)=>Number.isFinite(v)?Math.max(0,Math.min(100,Math.round(v))):d;
  s.vol={mus:v100(vol.mus,70),sfx:v100(vol.sfx,80)};
  s.nick=cleanName(raw.nick,'Jogador');
  const okCode=c=>typeof c==='string'&&/^[A-Za-z0-9]{1,24}$/.test(c)&&c!=='Escape';
  if(raw.keys&&typeof raw.keys==='object'&&raw.keys.k1&&typeof raw.keys.k1==='object'){
    const used=new Set(),take=c=>{if(okCode(c)&&!used.has(c)){used.add(c);return c;}return '';};
    for(const pf of PROFS)for(const a of ACTIONS){const v=raw.keys[pf]&&raw.keys[pf][a.id];s.keys[pf][a.id]=Array.isArray(v)?[take(v[0]),take(v[1])]:['',''];}
    // ações novas que o save antigo não tem recebem a tecla padrão, se estiver livre
    for(const pf of PROFS)for(const a of ACTIONS){const v=raw.keys[pf]&&raw.keys[pf][a.id];if(!Array.isArray(v))s.keys[pf][a.id]=DEFAULT_KEYS[pf][a.id].map(take);}
    s.keys.pause=Array.isArray(raw.keys.pause)?[take(raw.keys.pause[0]),take(raw.keys.pause[1])]:['',''];
  }
  if(raw.touch&&typeof raw.touch==='object'){
    if(typeof raw.touch.size==='string'&&has(BTN_SIZES,raw.touch.size))s.touch.size=raw.touch.size;
    s.touch.dead=int(raw.touch.dead,6,28,12);
    s.touch.ghost=raw.touch.ghost!==false;
  }
  s.cpu=typeof raw.cpu==='string'&&has(CPU_LEVELS,raw.cpu)?raw.cpu:'medium';
  if(raw.items&&typeof raw.items==='object'){const it={};for(const k of ITEM_IDS)it[k]=int(raw.items[k],0,ITEMS[k].max,ITEMS[k].def);s.items=clampItems(it);}
  s.shake=raw.shake!==false;s.ghosts=raw.ghosts!==false;
  s.server=['auto','firebase','supabase'].includes(raw.server)?raw.server:'auto';
  if(Array.isArray(raw.trails))s.trails=[...new Set(['none',...raw.trails.filter(t=>typeof t==='string'&&has(TRAILS,t))])];
  s.trail=s.trails.includes(raw.trail)?raw.trail:'none';
  if(Array.isArray(raw.mapsOn)){
    // arenas que a pessoa ainda não conhecia (lançadas depois do save) entram ligadas no sorteio
    const seen=Array.isArray(raw.mapsSeen)?raw.mapsSeen:MAPS.map(M=>M.id).filter(id=>!LATE_MAPS.includes(id));
    const on=MAPS.map(M=>M.id).filter(id=>raw.mapsOn.includes(id)||!seen.includes(id));if(on.length)s.mapsOn=on;
  }
  s.mapsSeen=MAPS.map(M=>M.id);
  return s;
}
let save=sanitize(null);
/* Arena sorteada entre as habilitadas em Ajustes */
function pickMap(){const on=MAPS.map((M,i)=>save.mapsOn.includes(M.id)?i:-1).filter(i=>i>=0);return on.length?on[(Math.random()*on.length)|0]:0;}
try{save=sanitize(JSON.parse(localStorage.getItem(SAVE_KEY)||localStorage.getItem(OLD_SAVE_KEY)||'null'));}catch(e){}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}
