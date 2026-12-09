/* ---------- Estado da partida (simulação: Solo, Local e anfitrião Online) ---------- */
let G=null,SETUP=null;
/* Som da simulação: toca aqui e vai junto no estado enviado aos convidados */
function snd(n){sfx(n);if(G&&!G.client){G.ev.push([++G.evId,n]);if(G.ev.length>14)G.ev.shift();}}
const inner=(x,y)=>x>=1&&y>=1&&x<=W-2&&y<=H-2;
const wrapX=x=>x<1?W-2:x>W-2?1:x, wrapY=y=>y<1?H-2:y>H-2?1:y;
const OPP={up:'down',down:'up',left:'right',right:'left'};
/* Efeito visual da partida, sempre marcado com o piso onde aconteceu */
function fxPush(...list){for(const f of list){f.z=G.zIdx|0;G.fx.push(f);}}
function mkPlayer(id,slot,s,z){
  const [x,y]=SPAWNS[slot],cpu=s.kind==='cpu';
  return {id,slot,ctrl:cpu?'cpu':s.dev,peer:s.peer||null,local:!cpu&&s.dev!=='net',char:s.ch,skin:s.sk,name:s.nm,team:Number.isInteger(s.team)&&TEAMS[s.team]?s.team:null,steps:typeof s.tr==='string'&&has(TRAILS,s.tr)?s.tr:'none',
    col:Number.isInteger(s.team)&&TEAMS[s.team]?TEAMS[s.team].col:cpu?CPU_COL:SLOT_COL[slot],tag:cpu?'CPU':'P'+(slot+1),ai:cpu?(s.ai||'hard'):null,key:s.key||'',
    x,y,z,dir:'down',alive:true,maxBombs:1,active:0,range:2,speed:3.3,wave:false,pierce:false,hasJump:false,punch:false,kick:false,glove:false,remote:false,got:[],
    cd:1.5,shield:0,ghost:0,stun:0,jump:null,jumpCd:0,carry:null,btnBomb:false,btnT:0,blind:0,rev:0,shade:0,
    anim:0,moving:false,kills:0,blocks:0,deathT:0,how:'fire',next:null,wait:0.3+id*0.1,bombCd:1+Math.random(),tpCd:0,trail:null,deadOrder:0,seen:{},
    inp:null,prevB:false,lastAb:null,lastAc:null,lastRm:null,stairKey:null,alarm:false,reactAt:0,planAt:0,
    spirit:false,gone:false,ring:0,gHold:0,gAim:0,gCd:0,gT:null,gN:0,ack:0,
    bubble:false,pull:0,pullT:0,lockT:0,emote:null,emCd:0,lastEm:0,dustD:0};
}
/* Cada piso tem sua grade, chamas, itens e fundo. useLevel aponta G.grid etc. para o piso em uso */
function makeLevel(mi,z,rand){
  const L=buildLayout(mi,rand,z);
  return {L,grid:L.grid,fl:grid2(0),flO:grid2(null),pu:grid2(null),puT:grid2(0),puSafe:grid2(0),hid:grid2(null),baseHard:L.grid.map(r=>r.map(v=>v===1)),fallT:grid2(-9),riseT:grid2(-9),pending:[],bg:bakeBg(mi,L,z)};
}
function useLevel(k){
  const v=G.levels[k]||G.levels[0];G.zIdx=G.levels[k]?k:0;
  G.L=v.L;G.grid=v.grid;G.fl=v.fl;G.flO=v.flO;G.pu=v.pu;G.puT=v.puT;G.puSafe=v.puSafe;G.hid=v.hid;G.baseHard=v.baseHard;G.fallT=v.fallT;G.riseT=v.riseT;G.pending=v.pending;G.bg=v.bg;
}
/* Esconde nos blocos exatamente os itens configurados (sem passar do número de blocos) */
function hideItems(cfg){
  const spots=[];
  G.levels.forEach((lv,z)=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(lv.grid[y][x]===2)spots.push([z,x,y]);});
  for(let i=spots.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[spots[i],spots[j]]=[spots[j],spots[i]];}
  const list=[];for(const k of ITEM_IDS)for(let n=0;n<(cfg[k]|0);n++)list.push(k);
  for(let i=list.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[list[i],list[j]]=[list[j],list[i]];}
  list.slice(0,spots.length).forEach((k,i)=>{const [z,x,y]=spots[i];G.levels[z].hid[y][x]=k;});
}
function newGame(setup,msg){
  SETUP=setup;
  const mi=setup.mi,M=MAPS[mi];
  const levels=[makeLevel(mi,0,Math.random)];if(M.two)levels.push(makeLevel(mi,1,Math.random));
  const players=[];
  setup.slots.forEach((s,i)=>{if(s)players.push(mkPlayer(players.length,i,Object.assign({ai:setup.cpu},s),M.spawnZ?M.spawnZ[i]:0));});
  G={mi,M,levels,players,bombs:[],fx:[],
    time:ROUND_TIME,start:msg?3:2.2,intro:INTRO_T+(msg?0.8:0),msg:msg||'',sdBan:0,over:false,paused:false,endT:0,shake:0,clock:0,deadCount:0,
    sudden:false,sdIdx:0,sdT:0,ev:[],evId:0,match:(Math.random()*1e9)|0,mode:setup.mode,ghosts:setup.ghosts!==false,
    vents:(M.vents||[]).map(([x,y],i)=>({x,y,t:6+i*2.2+Math.random()})),
    portals:(M.pads||[]).flat(),pads:[],pair:0,pairT:PAIR_T,beltRev:false,beltT:BELT_FLIP,dust:[],alt:false,shipWarn:false,sprouts:[],sproutT:SPROUT_GAP,skels:[],skelT:SKEL_FIRST,skelNext:0,skelWarn:-1,skelId:0,
    stairs:(M.stairs||[]).map(([x,y])=>({x,y})),
    mags:(M.mags||[]).map(([x,y,d])=>({x,y,d,spin:0})),lanes:(M.lanes||[]).map(makeLane),waves:[],
    saws:(M.saws||[]).map(s=>{const len=Math.abs(s.b[0]-s.a[0])+Math.abs(s.b[1]-s.a[1]);return {ax:s.a[0],ay:s.a[1],bx:s.b[0],by:s.b[1],len,sp:s.sp,u:len*2*s.o,x:s.a[0],y:s.a[1],sfxT:0};})};
  useLevel(0);buildPads();
  hideItems(setup.items||DEFAULT_ITEMS);
  G.saws.forEach(s=>sawPlace(s,0));
  onNewMatch();
}
