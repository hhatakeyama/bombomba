/* ---------- HUD ---------- */
function miniFace(id,skin){return mk(16,16,g=>g.drawImage(frames(id,skin).down[0],0,0));}
function iconCopy(k){return mk(16,16,g=>g.drawImage(ICONS[k],0,0));}
function buildChips(){
  const box=$('#chips');box.textContent='';
  G.players.forEach((p,i)=>{const d=document.createElement('div');d.className='chip';d.id='chip'+i;if(p.ctrl!=='cpu'||p.team!=null)d.style.borderColor=p.col;d.append(miniFace(p.char,p.skin));const n=document.createElement('span');n.className='nm';n.textContent=p.name;d.append(n);
    const w=G.client?p.wins:winsOf(p.key);if(w){const b=document.createElement('span');b.className='w';b.textContent='★'+w;d.append(b);}
    d.title=p.name+(w?` · ${w} ${w===1?'vitória':'vitórias'}`:'');box.append(d);});
}
/* Emotes: o botão do HUD, a tecla configurada em Controles (padrão T e O) ou o SELECT do controle abrem a lista.
   1–8 escolhem no teclado; no controle, o direcional move o destaque e A manda. O emote sai no boneco
   de quem abriu a lista (EMO.dev). Espera de 1,5 s entre um e outro */
const emoBtn=$('#btnEmote'),emoBox=$('#emoPick'),EMO={dev:'touch',hl:0};
emoBtn.append(mk(8,7,g=>g.drawImage(EMO_IMG[0],0,0)));
EMOTES.forEach((nm,i)=>{const b=document.createElement('button');b.setAttribute('role','menuitem');b.append(mk(8,7,g=>g.drawImage(EMO_IMG[i],0,0)));const t=document.createElement('span');t.textContent=nm;const k=document.createElement('kbd');k.textContent=i+1;b.append(t,k);
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();sendEmote(i);});emoBox.append(b);});
function emoOpen(v){emoBox.hidden=!v;emoBtn.setAttribute('aria-expanded',String(v));emoHl();}
const emoArea=()=>{const sc=emoScreen();return sc?$(sc[1]):emoBox;};
function emoHl(){const area=emoArea(),on=EMO.dev.startsWith('pad');[emoBox,$('#resEmo'),$('#lobEmo'),$('#locEmo')].forEach(box=>[...box.children].forEach((b,k)=>b.classList.toggle('hl',on&&box===area&&k===EMO.hl)));}
function emoToggle(dev){if(!G||G.over)return;if(emoBox.hidden){EMO.dev=dev;EMO.hl=0;emoOpen(true);}else emoOpen(false);}
function emoMove(d){
  if(emoScreen()){if(d==='left'||d==='right'){EMO.hl=(EMO.hl+(d==='left'?7:1))%8;emoHl();}return;} // barra em linha
  const c=EMO.hl%4,r=EMO.hl>>2;EMO.hl=d==='left'?r*4+(c+3)%4:d==='right'?r*4+(c+1)%4:(1-r)*4+c;emoHl();}
emoBtn.addEventListener('click',()=>emoToggle('touch'));
/* Boneco de quem mandou: no Local, o da vaga daquele teclado ou controle; senão, o seu */
function emoPlayer(){if(G.client)return meP();return G.players.find(p=>p.local&&p.ctrl===EMO.dev)||meP();}
function sendEmote(id){
  if(emoScreen()){rowEmoteSend(id);return;}
  emoOpen(false);if(!G||G.over)return;const me=emoPlayer();if(!me||me.emCd>0)return;
  if(G.client){NET.emN=(NET.emN|0)+1;NET.em=[NET.emN,id];setEmote(me,id);}
  else setEmote(me,id);
  sfx('click');
}
/* Emotes em linha: na tela de resultado e nas salas (Solo/Local e online), uma barra manda o emote e ele aparece
   por 2,6 s na linha de quem mandou (resultado: linha da classificação; sala: vaga). O estado fica em ROWEMO,
   então a linha continua com o emote mesmo se a sala for redesenhada. No online, cada um publica
   rx:[contador, id] na própria presença e todos leem a dos outros */
const ROWEMO={scope:null,on:{},cd:{},seen:{}};
const RES={rows:null};
['#resEmo','#lobEmo','#locEmo'].forEach(sel=>EMOTES.forEach((nm,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Emote '+nm);b.title=nm;b.append(mk(8,7,g=>g.drawImage(EMO_IMG[i],0,0)));
  b.addEventListener('click',()=>{EMO.dev='touch';sendEmote(i);});$(sel).append(b);}));
const EMO_SCOPES={result:['res','#resEmo','remo'],lobby:['lob','#lobEmo','semo'],local:['loc','#locEmo','lemo']};
function emoScreen(){for(const k in EMO_SCOPES)if(visible(k))return EMO_SCOPES[k];return null;}
/* Linha de quem mandou daqui: no Local, a vaga do teclado ou controle que mandou; senão, a sua */
function myEmoRow(sc){
  if(sc==='res'){
    const rows=RES.rows;if(!rows)return -1;
    if(!NET.role&&G){const p=G.players.find(q=>q.local&&q.ctrl===EMO.dev);if(p){const i=rows.findIndex(r=>r.key===p.key);if(i>=0)return i;}}
    return rows.findIndex(r=>r.own);
  }
  if(sc==='lob'){const L=readLobby();if(!L)return -1;return NET.role==='host'?L.s.findIndex(x=>x.k==='h'):L.s.findIndex(x=>x.k==='p'&&x.pe===myPeer());}
  const sl=LOCAL.slots||[],k=sl.findIndex(x=>x.dev===EMO.dev);
  return k>=0?k:sl.findIndex(x=>x.dev!=='cpu'&&x.dev!=='off');
}
/* Linha de outra pessoa da sala (pelo id dela na sala) */
function peerEmoRow(sc,peer){
  if(sc==='res')return RES.rows?RES.rows.findIndex(r=>r.pe&&r.pe===peer):-1;
  const L=readLobby();if(!L)return -1;const i=L.s.findIndex(x=>x.k==='p'&&x.pe===peer);if(i>=0)return i;
  const h=findHost();return h&&h.peer===peer?L.s.findIndex(x=>x.k==='h'):-1;
}
function rowEmote(i,id){
  const now=performance.now();if(i<0||(ROWEMO.cd[i]||0)>now)return false;
  ROWEMO.cd[i]=now+1500;ROWEMO.on[i]={id,until:now+2600,fresh:true};paintEmotes();setTimeout(paintEmotes,2650);return true;
}
function paintEmotes(){
  const sc=emoScreen();if(!sc)return;const now=performance.now();
  document.querySelectorAll('.remo[data-p="'+sc[2]+'"]').forEach(el=>{
    const st=ROWEMO.on[+el.dataset.i],on=st&&st.until>now;
    if(!on){if(el.firstChild){el.textContent='';el.title='';}return;}
    if(el.dataset.id!==String(st.id)||!el.firstChild){el.textContent='';el.append(mk(8,7,g=>g.drawImage(EMO_IMG[st.id],0,0)));el.title=EMOTES[st.id];el.dataset.id=st.id;}
    if(st.fresh){st.fresh=false;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');}
  });
}
function emoSlot(prefix,i){const e=document.createElement('span');e.className='remo';e.dataset.p=prefix;e.dataset.i=i;return e;}
/* Ao abrir uma tela com emotes: zera o estado e ignora emotes que já estavam publicados antes */
function emoScopeEnter(sc){
  if(ROWEMO.scope===sc)return;ROWEMO.scope=sc;ROWEMO.on={};ROWEMO.cd={};ROWEMO.seen={};EMO.dev='touch';emoHl();
  if(NET.room)for(const p of NET.room.peers()){const rx=rxOf(p.presence);if(rx)ROWEMO.seen[p.peer]=rx[0];}
}
function rowEmoteSend(id){
  const sc=emoScreen();if(!sc)return;
  if(!rowEmote(myEmoRow(sc[0]),id))return;sfx('click');
  if(NET.room&&sc[0]!=='loc'){NET.rxN=(NET.rxN|0)+1;NET.room.presence({rx:[NET.rxN,id]}).catch(()=>{});}
}
const rxOf=pr=>pr&&Array.isArray(pr.rx)&&Number.isInteger(pr.rx[0])&&Number.isInteger(pr.rx[1])&&pr.rx[1]>=0&&pr.rx[1]<EMOTES.length?pr.rx:null;
function rowEmotesTick(){
  const sc=emoScreen();if(!NET.room||!sc||sc[0]==='loc')return;
  for(const p of NET.room.peers()){
    if(!otherTab(p))continue;const rx=rxOf(p.presence);if(!rx||rx[0]===ROWEMO.seen[p.peer])continue;
    ROWEMO.seen[p.peer]=rx[0];rowEmote(peerEmoRow(sc[0],p.peer),rx[1]);
  }
}
function onNewMatch(){emoOpen(false);NET.em=undefined;buildChips();fit();lastHud='';HUDS.sudden=HUDS.dead=HUDS.blind=HUDS.spirit=false;G.pend=[];feedClear();$('#netbadge').hidden=!NET.role;}
let lastHud='';
const HUDS={sudden:false,dead:false,blind:false,spirit:false};
/* Banner sobre a arena só na contagem antes da partida começar; durante o jogo, avisos vão para a linha de mensagens */
function bannerText(){
  if(G.start>0){if(G.msg&&G.start>1.4)return G.msg;return G.start>0.6?'PRONTO?':'VAI!';}
  return '';
}
/* Efeitos com tempo que aparecem no HUD (ícone + segundos) */
const TIMED=[['shade','shadow'],['blind','blind'],['rev','rev'],['pull','pull'],['lockT','lock']];
function updateHud(){
  if(!G)return;
  const me=meP();
  const s=Math.ceil(G.time),tt=G.sudden?'SÚBITA':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const tm=$('#timer');if(tm.textContent!==tt){tm.textContent=tt;tm.classList.toggle('hurry',G.sudden||s<=30);}
  G.players.forEach((p,i)=>{const c=$('#chip'+i);if(c)c.classList.toggle('dead',!p.alive);});
  setBanner(bannerText());
  if(G.sudden&&!HUDS.sudden){HUDS.sudden=true;feedPush('MORTE SÚBITA! Blocos caem das bordas para o centro.','bad');}
  G.players.forEach((p,i)=>{const c=$('#chip'+i);if(c)c.classList.toggle('spirit',!p.alive&&!!p.spirit);});
  const out=!G.over&&G.start<=0&&(!me||!me.alive);
  if(!out)HUDS.dead=HUDS.spirit=false;
  if(out&&me&&me.spirit&&!HUDS.spirit){HUDS.spirit=HUDS.dead=true;feedPush('Segunda chance! Ande pela borda e segure BOMBA para mirar. Elimine alguém para voltar no lugar dele.','item',0);}
  else if(out&&!HUDS.dead){HUDS.dead=true;feedPush(me?'Você foi eliminado. Assistindo até o fim.':'Assistindo. Você entra na próxima partida.','',0);}
  if(out&&HUDS.spirit&&me&&!me.spirit){HUDS.spirit=false;feedPush('A morte súbita começou: os fantasmas saem e só os vivos ficam até o fim.','',0);}
  if(!me)return;
  if(me.blind>0&&!HUDS.blind)feedPush('Breu! Alguém apagou as luzes: você só enxerga perto por alguns segundos.','bad',3500,'blind');
  HUDS.blind=me.blind>0;
  const C=CHARS[me.char],ratio=1-Math.min(1,me.cd/C.cd);
  $('#cdFill').style.transform=`scaleX(${ratio})`;
  $('#cdbar').classList.toggle('wait',me.cd>0);
  $('#tAbFill').style.height=(me.cd>0?(1-ratio)*100:0)+'%';
  const cnt=G.client?me.cnt:itemCounts(me),has1=k=>G.client?!!me.cnt[k]:k==='jump'?me.hasJump:!!me[k];
  $('#tAct').classList.toggle('off',!(has1('punch')||has1('jump')));
  $('#tRem').classList.toggle('off',!me.remote);
  const fx=TIMED.filter(([f])=>me[f]>0).map(([f,k])=>[k,Math.ceil(me[f])]);
  const line=`${C.ab}|${me.cd>0?me.cd.toFixed(1)+' s':'pronta'}|${ITEM_IDS.map(k=>cnt[k]||0).join(',')}|${fx.join(';')}`;
  if(line!==lastHud){
    lastHud=line;
    $('#abName').textContent=C.ab;$('#cdTxt').textContent=me.cd>0?me.cd.toFixed(1)+' s':'pronta';
    const st=$('#stats');st.textContent='';
    for(const k of ITEM_IDS){const n=cnt[k];if(n)st.append(invChip(k,'×'+n,ITEMS[k].name+': '+n,ITEMS[k].bad?'bad':''));}
    for(const [k,t] of fx)st.append(invChip(k,t+'s',ITEMS[k].name+': '+t+' s','fx'));
  }
}
function invChip(k,txt,title,cls){
  const d=document.createElement('span');d.className='inv'+(cls?' '+cls:'');d.title=title;d.setAttribute('aria-label',title);
  const b=document.createElement('b');b.textContent=txt;d.append(iconCopy(k),b);return d;
}
function setBanner(t){const b=$('#banner');if(b.textContent!==t)b.textContent=t;}
function refreshCoins(){document.querySelectorAll('.coinsTxt').forEach(e=>e.textContent=save.coins);document.querySelectorAll('.tokTxt').forEach(e=>e.textContent=save.tokens);$('#hudCoins').textContent=save.coins;}
/* -24: folga para a moldura da arena (11 px de cada lado) */
function fit(){
  const r=$('#stage').getBoundingClientRect();
  const w=Math.max(200,r.width-24),h=Math.max(170,r.height-24);let s=Math.min(w/(W*T),h/(H*T));
  if(s>=2)s=Math.floor(s*2)/2;s=Math.max(0.5,s);
  cv.style.width=Math.floor(W*T*s)+'px';cv.style.height=Math.floor(H*T*s)+'px';
}
addEventListener('resize',fit);
