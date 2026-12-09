/* ---------- Sem zoom no celular ----------
   No iPhone, um toque duplo ou pinça fora dos botões (por exemplo, na faixa de baixo da tela, que é do <html>
   por causa da margem segura) dava zoom e escondia os controles. O Safari ignora user-scalable=no, então:
   touch-action no CSS, gestos de pinça bloqueados aqui e, se mesmo assim houver zoom, o zoom é desfeito. */
const VIEWPORT='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
function viewportMeta(){let m=document.querySelector('meta[name=viewport]');if(!m){m=document.createElement('meta');m.name='viewport';document.head.append(m);}return m;}
viewportMeta().content=VIEWPORT;
/* Trocar o conteúdo do viewport faz o Safari voltar para a escala 1 */
function resetZoom(){const v=window.visualViewport;if(!v||v.scale<=1.01)return;const m=viewportMeta();m.content=VIEWPORT.replace('maximum-scale=1','maximum-scale=1.0001');requestAnimationFrame(()=>m.content=VIEWPORT);}
['gesturestart','gesturechange','gestureend'].forEach(n=>document.addEventListener(n,e=>e.preventDefault(),{passive:false}));
document.addEventListener('dblclick',e=>{if(e.target.tagName!=='INPUT')e.preventDefault();},{passive:false});
/* Durante a partida: toque duplo rápido e arrasto fora dos controles não fazem nada no navegador */
let lastTouchEnd=0;
document.addEventListener('touchend',e=>{const now=Date.now();if(document.body.classList.contains('playing')&&now-lastTouchEnd<350&&e.cancelable&&!e.target.closest('button,input'))e.preventDefault();lastTouchEnd=now;},{passive:false});
document.addEventListener('touchmove',e=>{if((document.body.classList.contains('playing')||e.touches.length>1)&&e.cancelable)e.preventDefault();},{passive:false});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(document.body.classList.contains('playing'))resetZoom();});

/* ---------- Entrada: dispositivos ---------- */
const DEV_IDS=['kb1','kb2','touch','pad0','pad1','pad2','pad3'];
const DEV={};DEV_IDS.forEach(k=>DEV[k]={held:[],dir:null,b:false,bp:0,ab:0,ac:0,rm:0,pAb:false,pAc:false,pRm:false,pSt:false});
const NO_INPUT={d:null,b:false,bp:0,ab:0,ac:0,rm:0};
function devInput(name){
  if(name==='all'){let d=null,d2=null,b=false,bp=0,ab=0,ac=0,rm=0;for(const k of DEV_IDS){const i=devInput(k);if(!d&&i.d){d=i.d;d2=i.d2;}b=b||i.b;bp+=i.bp;ab+=i.ab;ac+=i.ac;rm+=i.rm;}return {d,d2,b,bp,ab,ac,rm};}
  const D=DEV[name];if(!D)return NO_INPUT;
  const d=D.dir||D.held[D.held.length-1]||null;
  // d2: segunda direção segurada (perpendicular); só a arena aberta usa, para andar na diagonal
  const d2=D.dir?D.dir2||null:[...D.held].reverse().find(h=>perpTo(h,d))||null;
  return {d,d2,b:D.b,bp:D.bp,ab:D.ab,ac:D.ac,rm:D.rm};
}
function readInput(p){return p.ctrl==='net'?netInput(p):devInput(p.ctrl);}
function releaseAll(){DEV_IDS.forEach(k=>{const D=DEV[k];D.held.length=0;D.dir=null;D.b=false;});joyEnd();}
let KEYMAP={};
function rebuildKeys(){KEYMAP={};for(const pf of PROFS)for(const a of ACTIONS)for(const c of save.keys[pf][a.id])if(c)KEYMAP[c]=[pf==='k1'?'kb1':'kb2',a.id];for(const c of save.keys.pause)if(c)KEYMAP[c]=['g','pause'];}
rebuildKeys();
const SCR={opts:'#scrOpts',menu:'#scrMenu',mode:'#scrMode',rules:'#scrRules',local:'#scrLocal',online:'#scrOnline',lobby:'#scrLobby',help:'#scrHelp',ctrl:'#scrCtrl',char:'#scrChar',map:'#scrMap',shop:'#scrShop',pause:'#scrPause',result:'#scrResult'};
const visible=n=>!$(SCR[n]).hidden;
const anyScreen=()=>Object.keys(SCR).some(visible);
const playing=()=>!!G&&!G.over&&!G.paused&&!anyScreen();
const canPause=()=>G&&!G.over&&(!anyScreen()||visible('pause'));
addEventListener('keydown',e=>{
  if(capture)return;
  if(visible('map')&&(e.code==='ArrowLeft'||e.code==='ArrowRight')&&e.target.tagName!=='INPUT'){mapStep(e.code==='ArrowLeft'?-1:1);e.preventDefault();return;}
  if(e.code==='Escape'&&visible('ctrl')){ctrlBack();e.preventDefault();return;}
  const m=KEYMAP[e.code];
  if((m&&m[1]==='pause')||e.code==='Escape'){if(canPause()&&e.target.tagName!=='INPUT'){togglePause();e.preventDefault();}return;}
  if(emoScreen()&&e.target.tagName!=='INPUT'){ // emotes no resultado e nas salas
    if(m&&m[1]==='emote'){if(!e.repeat){EMO.dev=m[0];EMO.hl=0;emoHl();}e.preventDefault();return;}
    if(/^(Digit|Numpad)[1-8]$/.test(e.code)){sendEmote(+e.code.slice(-1)-1);e.preventDefault();return;}
  }
  if(playing()&&!emoBox.hidden&&/^(Digit|Numpad)[1-8]$/.test(e.code)){sendEmote(+e.code.slice(-1)-1);e.preventDefault();return;}
  if(playing()&&m&&m[1]==='emote'){if(!e.repeat)emoToggle(m[0]);e.preventDefault();return;}
  if(!playing()||!m)return;
  e.preventDefault();
  const D=DEV[m[0]],a=m[1];
  if(DIR_IDS.includes(a)){if(!D.held.includes(a))D.held.push(a);}
  else if(a==='bomb'){if(!D.b&&!e.repeat)D.bp++;D.b=true;}
  else if(!e.repeat){if(a==='ability')D.ab++;else if(a==='action')D.ac++;else if(a==='remote')D.rm++;}
});
addEventListener('keyup',e=>{
  const m=KEYMAP[e.code];if(!m||m[0]==='g')return;
  const D=DEV[m[0]];
  if(DIR_IDS.includes(m[1])){const i=D.held.indexOf(m[1]);if(i>=0)D.held.splice(i,1);}
  else if(m[1]==='bomb')D.b=false;
});
/* Controles (Gamepad API): analógico/direcional andam, A bomba, X habilidade, B ação, Y detonar, Start pausa */
function padList(){try{return navigator.getGamepads?Array.from(navigator.getGamepads()):[];}catch(e){return [];}}
function padConnected(i){const p=padList()[i];return !!(p&&p.connected);}
function pollPads(){
  const pads=padList(),live=playing();
  for(let i=0;i<4;i++){
    const D=DEV['pad'+i],pad=pads[i];
    if(!pad||!pad.connected){D.dir=null;D.b=false;continue;}
    const bt=n=>!!(pad.buttons[n]&&pad.buttons[n].pressed);
    const ax=pad.axes[0]||0,ay=pad.axes[1]||0;
    let d=bt(12)?'up':bt(13)?'down':bt(14)?'left':bt(15)?'right':null;
    let d2=d&&(bt(12)||bt(13))&&(bt(14)||bt(15))?(bt(14)?'left':'right'):null;
    if(!d&&(Math.abs(ax)>0.45||Math.abs(ay)>0.45)){const hx=Math.abs(ax)>Math.abs(ay);d=hx?(ax>0?'right':'left'):(ay>0?'down':'up');if(Math.min(Math.abs(ax),Math.abs(ay))>Math.max(Math.abs(ax),Math.abs(ay))*0.42)d2=hx?(ay>0?'down':'up'):(ax>0?'right':'left');}
    const sel=bt(8);
    if(emoScreen()){ // resultado e salas: SELECT escolhe a barra de emotes, direcional move, A manda, B solta
      if(sel&&!D.pSel){EMO.dev='pad'+i;EMO.hl=0;if(visible('lobby'))panelToggle('#lobEmoBtn',$('#lobEmo'),true);if(visible('local'))panelToggle('#locEmoBtn',$('#locEmo'),true);emoHl();}
      if(EMO.dev==='pad'+i){if(d&&d!==D.pD)emoMove(d);if(bt(0)&&!D.b)sendEmote(EMO.hl);else if(bt(1)&&!D.pAc){EMO.dev='touch';emoHl();}}
      D.pD=d;D.pSel=sel;D.b=bt(0);D.pAc=bt(1);D.dir=null;continue;
    }
    if(live&&sel&&!D.pSel)emoToggle('pad'+i);D.pSel=sel;
    if(live&&EMO.dev==='pad'+i&&!emoBox.hidden){ // lista de emotes aberta por este controle: o boneco para
      if(d&&d!==D.pD)emoMove(d);D.pD=d;
      if(bt(0)&&!D.b)sendEmote(EMO.hl);else if(bt(1)&&!D.pAc)emoOpen(false);
      D.b=bt(0);D.pAc=bt(1);D.dir=null;continue;
    }
    const nb=live&&bt(0);if(nb&&!D.b)D.bp++;D.dir=live?d:null;D.dir2=live?d2:null;D.b=nb;
    const ab=bt(2),acb=bt(1),rmb=bt(3),st=bt(9);
    if(live&&ab&&!D.pAb)D.ab++;
    if(live&&acb&&!D.pAc)D.ac++;
    if(live&&rmb&&!D.pRm)D.rm++;
    if(st&&!D.pSt&&canPause())togglePause();
    D.pAb=ab;D.pAc=acb;D.pRm=rmb;D.pSt=st;
  }
}
/* Analógico flutuante: nasce onde o dedo toca, sempre dentro da metade esquerda */
const joyZone=$('#joyZone'),joy=$('#joy'),knob=$('#knob');
const JOY={id:null,cx:0,cy:0,R:58};
function joyPlace(x,y){
  const half=innerWidth/2,pad=JOY.R+6;
  JOY.cx=Math.max(pad,Math.min(half-pad,x));
  JOY.cy=Math.max(pad,Math.min(innerHeight-pad,y));
  joy.style.transform=`translate(${JOY.cx}px,${JOY.cy}px)`;
}
function joyRest(){joyPlace(JOY.R+28,innerHeight-JOY.R-40);}
function joyMove(e){
  const dx=e.clientX-JOY.cx,dy=e.clientY-JOY.cy,m=Math.hypot(dx,dy),lim=JOY.R-24;
  const kx=m>lim?dx/m*lim:dx,ky=m>lim?dy/m*lim:dy;
  knob.style.transform=`translate(${kx}px,${ky}px)`;
  const T=DEV.touch;
  if(m<save.touch.dead){T.dir=T.dir2=null;return;}
  const ax=Math.abs(dx),ay=Math.abs(dy),horiz=T.dir==='left'||T.dir==='right';
  // histerese: só troca de eixo quando o novo eixo domina com folga, evitando tremer na diagonal
  const useX=T.dir?(horiz?ax*1.25>=ay:ax>ay*1.25):ax>=ay;
  T.dir=useX?(dx>0?'right':'left'):(dy>0?'down':'up');
  // diagonal (arena aberta): o outro eixo vale quando passa de ~40% do principal
  T.dir2=Math.min(ax,ay)>Math.max(ax,ay)*0.42?(useX?(dy>0?'down':'up'):(dx>0?'right':'left')):null;
}
function joyEnd(e){
  if(e&&e.pointerId!==JOY.id)return;
  JOY.id=null;DEV.touch.dir=DEV.touch.dir2=null;knob.style.transform='';joy.classList.remove('on');joyRest();
}
joyZone.addEventListener('pointerdown',e=>{
  if(JOY.id!==null||e.clientX>innerWidth/2)return;
  e.preventDefault();ac();
  JOY.id=e.pointerId;try{joyZone.setPointerCapture(e.pointerId);}catch(_){}
  joyPlace(e.clientX,e.clientY);joy.classList.add('on');joyMove(e);
});
joyZone.addEventListener('pointermove',e=>{if(e.pointerId===JOY.id)joyMove(e);});
joyZone.addEventListener('pointerup',joyEnd);joyZone.addEventListener('pointercancel',joyEnd);
joyZone.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('resize',()=>{if(JOY.id===null)joyRest();});
joyRest();
addEventListener('blur',releaseAll);
const tBomb=$('#tBomb');
tBomb.addEventListener('pointerdown',e=>{e.preventDefault();try{tBomb.setPointerCapture(e.pointerId);}catch(_){}if(playing()){DEV.touch.b=true;DEV.touch.bp++;}});
const tBombUp=()=>{DEV.touch.b=false;};
tBomb.addEventListener('pointerup',tBombUp);tBomb.addEventListener('pointercancel',tBombUp);
$('#tAb').addEventListener('pointerdown',e=>{e.preventDefault();if(playing())DEV.touch.ab++;});
$('#tAct').addEventListener('pointerdown',e=>{e.preventDefault();if(playing())DEV.touch.ac++;});
$('#tRem').addEventListener('pointerdown',e=>{e.preventDefault();if(playing())DEV.touch.rm++;});
document.querySelectorAll('.tbtn').forEach(b=>b.addEventListener('contextmenu',e=>e.preventDefault()));
