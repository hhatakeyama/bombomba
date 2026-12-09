/* ---------- Chat da sala online ----------
   Cada pessoa publica as últimas 4 mensagens dela na presença (chat:[[n, texto], ...], n crescente) e todos leem
   as dos outros, guardando o último n visto de cada um. Texto limpo (letras, números, pontuação, emoji, até 80),
   uma mensagem a cada 1,2 s, e tudo vai para a tela só como texto */
const CHAT={log:[],seen:{},mine:[],n:0,last:0,unread:0};
function chatBadge(){const c=$('#chatN');c.hidden=!CHAT.unread;c.textContent=CHAT.unread>9?'9+':String(CHAT.unread);}
const CHAT_MAX=80;
const cleanChat=v=>typeof v==='string'?v.replace(/[^\p{L}\p{N}\p{P}\p{S}\p{Zs}]/gu,'').replace(/\s+/g,' ').trim().slice(0,CHAT_MAX):'';
function chatReset(){CHAT.log=[];CHAT.seen={};CHAT.mine=[];CHAT.n=0;CHAT.last=0;CHAT.unread=0;chatBadge();$('#chatLog').textContent='';panelToggle('#lobChatBtn',$('#lobChat'),false);panelToggle('#lobEmoBtn',$('#lobEmo'),false);}
/* Nome e cor de quem mandou: pela vaga na sala (anfitrião, convidado) ou pelo apelido da presença */
function chatWho(peer){
  const L=readLobby();if(L){let i=L.s.findIndex(x=>x.k==='p'&&x.pe===peer);const h=findHost();if(i<0&&h&&h.peer===peer)i=L.s.findIndex(x=>x.k==='h');
    if(i>=0){const x=L.s[i];return {nm:x.nm,col:x.t!=null?TEAMS[x.t].col:SLOT_COL[i]};}}
  const p=NET.room&&NET.room.peers().find(q=>q.peer===peer);return {nm:cleanName(p&&p.presence&&p.presence.nick,'Jogador'),col:'#b9acd9'};
}
function chatAdd(who,txt,me){
  CHAT.log.push({nm:who.nm,col:who.col,txt,me});if(CHAT.log.length>40)CHAT.log.shift();
  const box=$('#chatLog'),line=document.createElement('div');line.className='chat-line'+(me?' me':'');
  const n=document.createElement('b');n.textContent=who.nm+':';n.style.color=who.col;const t=document.createElement('span');t.textContent=' '+txt;line.append(n,t);
  box.append(line);while(box.children.length>40)box.firstChild.remove();box.scrollTop=box.scrollHeight;
  if(!me&&$('#lobChat').hidden){CHAT.unread++;chatBadge();}
}
function chatSend(){
  const inp=$('#chatIn'),txt=cleanChat(inp.value);if(!txt||!NET.room)return;
  const now=Date.now();if(now-CHAT.last<1200){toast('Espere um instante para mandar outra mensagem.');return;}
  CHAT.last=now;CHAT.n++;CHAT.mine.push([CHAT.n,txt]);if(CHAT.mine.length>4)CHAT.mine.shift();
  NET.room.presence({chat:CHAT.mine.slice()}).catch(()=>{});
  const L=readLobby(),i=L?myEmoRow('lob'):-1,x=L&&i>=0?L.s[i]:null;
  chatAdd({nm:save.nick,col:x&&x.t!=null?TEAMS[x.t].col:SLOT_COL[Math.max(0,i)]},txt,true);inp.value='';sfx('click');
}
function chatTick(){
  if(!NET.room)return;
  for(const p of NET.room.peers()){
    if(!otherTab(p))continue;const c=p.presence&&p.presence.chat;if(!Array.isArray(c))continue;
    let seen=CHAT.seen[p.peer]||0;
    for(const m of c.slice(-4)){
      if(!Array.isArray(m)||!Number.isInteger(m[0])||m[0]<=seen)continue;
      const txt=cleanChat(m[1]);seen=m[0];if(txt)chatAdd(chatWho(p.peer),txt,false);
    }
    CHAT.seen[p.peer]=seen;
  }
}
$('#chatSend').addEventListener('click',chatSend);
$('#chatIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();chatSend();}});
function myChar(dir){save.char=charCycle(save.char,dir,save.chars);persist();pushMe();}
/* Cada pessoa escolhe a cor do próprio time: o anfitrião na vaga dele, o convidado pela presença (tm) */
function myTeam(){
  if(NET.role==='host'){cycleTeam(NET.slots[0]);hostPublishLobby();renderLobby();return;}
  NET.myTeam=nextTeam(Number.isInteger(NET.myTeam)?NET.myTeam:null);NET.room.presence({tm:NET.myTeam==null?-1:NET.myTeam}).catch(()=>{});renderLobby();
}
function pushMe(){
  if(NET.role==='host'){hostPublishLobby();}else if(NET.room){NET.room.presence({ch:save.char,sk:save.skin,tr:save.trail,pk:0}).catch(()=>{});}
  renderLobby();
}
$('#lobCopy').addEventListener('click',()=>{
  const code=NET.code.toUpperCase();
  const fallback=()=>{const r=document.createRange();r.selectNodeContents($('#lobCode'));const s=getSelection();s.removeAllRanges();s.addRange(r);toast('Código selecionado. Copie e envie para seus amigos.');};
  try{navigator.clipboard.writeText(code).then(()=>toast('Código copiado.'),fallback);}catch(e){fallback();}
});
/* CPU nova pega um personagem que ainda não está na sala */
function freeCpuChar(){const used=NET.slots.map(slotPublic).filter(s=>s.ch).map(s=>s.ch);return cpuChars(used,1)[0];}
$('#lobFill').addEventListener('click',()=>{sfx('click');NET.slots.forEach(s=>{if(s.k==='open'){s.k='cpu';s.ch=freeCpuChar();}});hostPublishLobby();renderLobby();});
const onlyHost=()=>toast('Só quem criou a sala escolhe a arena e os ajustes.');
$('#lobMapBtn').addEventListener('click',()=>{if(NET.role!=='host'){onlyHost();return;}sfx('click');openMap('lobby');});
$('#lobRulesBtn').addEventListener('click',()=>{if(NET.role!=='host'){onlyHost();return;}sfx('click');openRules('lobby');});
/* Chat e emotes da sala ficam fechados e abrem pelos botões (economiza espaço no celular) */
function panelToggle(btn,el,open){const v=open==null?el.hidden:open;el.hidden=!v;$(btn).setAttribute('aria-expanded',String(v));$(btn).classList.toggle('on',v);return v;}
$('#lobChatBtn').addEventListener('click',()=>{sfx('click');if(panelToggle('#lobChatBtn',$('#lobChat'))){CHAT.unread=0;chatBadge();const b=$('#chatLog');b.scrollTop=b.scrollHeight;if(!matchMedia('(pointer:coarse)').matches)$('#chatIn').focus();}});
$('#lobEmoBtn').addEventListener('click',()=>{sfx('click');panelToggle('#lobEmoBtn',$('#lobEmo'));});
$('#locEmoBtn').addEventListener('click',()=>{sfx('click');panelToggle('#locEmoBtn',$('#locEmo'));});
$('#lobGo').addEventListener('click',()=>{ac();sfx('click');hostStart();});
$('#lobLeave').addEventListener('click',()=>{sfx('click');leaveRoom();});
