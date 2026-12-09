/* ---------- Pausa (online: a partida não para) ---------- */
function buildPause(){
  const online=!!NET.role;
  $('#pTitle').textContent=online?'Menu':'Pausado';
  $('#pNote').textContent=online?'A partida continua enquanto este menu está aberto.':'';
  $('#pChar').hidden=NET.role==='guest';
}
function togglePause(){
  if(!G||G.over)return;
  if(visible('pause')){if(!NET.role)G.paused=false;show(null);}
  else{if(!NET.role)G.paused=true;show('pause');}
}
$('#btnPause').addEventListener('click',()=>{if(G&&!G.over)togglePause();});
$('#pResume').addEventListener('click',togglePause);
/* Voltar à escolha de personagens: Solo vai para a tela de escolha, Local para a sala local e,
   no online, só o anfitrião: todos voltam para a sala e ele abre a escolha */
function toCharSelect(){
  sfx('click');
  if(NET.role==='guest')return;
  if(NET.role==='host'){hostBackToLobby();openPick('lobby');return;}
  LOCAL.mode=G&&G.mode==='local'?'local':'solo';G=null;show('local');
}
$('#pChar').addEventListener('click',toCharSelect);
$('#rChar').addEventListener('click',toCharSelect);
/* Sair sempre pede confirmação, para ninguém largar a partida ou a sala sem querer */
function quitToMenu(){if(NET.role){leaveRoom();return;}G=null;show('menu');}
function confirmQuit(){
  sfx('click');
  const m=$('#modal');m.textContent='';m.hidden=false;
  const c=document.createElement('div');c.className='card';
  const h=document.createElement('h2');h.textContent='Sair para o menu?';
  const n=document.createElement('p');n.className='note';
  n.textContent=NET.role==='host'?'A sala será fechada e todos os jogadores voltam para a tela inicial.':NET.role==='guest'?'Você sai da sala. Para voltar, precisa do código de novo.':'A partida atual será encerrada.';
  const row=document.createElement('div');row.className='row between';
  const no=document.createElement('button');no.className='btn small';no.textContent='CANCELAR';no.addEventListener('click',()=>{sfx('click');m.hidden=true;});
  const ok=document.createElement('button');ok.className='btn small hot';ok.textContent='SAIR';ok.addEventListener('click',()=>{m.hidden=true;quitToMenu();});
  row.append(no,ok);c.append(h,n,row);m.append(c);no.focus();
}
$('#pQuit').addEventListener('click',confirmQuit);

/* ---------- Fim de partida ---------- */
/* w = vencedor; null = empate (a morte súbita terminou com mais de um vivo) */
function finish(w){
  if(G.over)return;G.over=true;
  // com times, vencem todos do time de quem sobrou (vivos ou não)
  const won=p=>!!w&&(p===w||mates(p,w));
  const rows=G.players.slice().sort((a,b)=>(won(b)-won(a))||(b.alive-a.alive)||(b.deadOrder-a.deadOrder)).map(p=>({nm:p.name,ch:p.char,sk:p.skin,tag:p.tag,k:p.kills,bl:p.blocks,win:won(p),pe:p.ctrl==='net'?p.peer:NET.role==='host'&&p.local?myPeer()||'':'',own:p.local,key:p.key}));
  rows.forEach(r=>{if(r.win)SCORE.w[r.key]=winsOf(r.key)+1;r.w=winsOf(r.key);});
  const wt=w&&w.team!=null?w.team:null;
  const R={m:G.match,wn:w?w.name:'',wt,rows};
  if(NET.role==='host'&&NET.room){NET.phase='result';NET.room.presence({v:1,role:'host',ph:'result',S:null,L:null,R:{m:R.m,wn:R.wn,wt,rows:rows.map(r=>({nm:r.nm,ch:r.ch,sk:r.sk,tg:r.tag,k:r.k,bl:r.bl,win:r.win?1:0,pe:r.pe,w:r.w}))}}).catch(()=>{});}
  setTimeout(()=>showResult(R),300);
}
function showResult(R){
  const own=R.rows.filter(r=>r.own),win=own.some(r=>r.win),winner=R.rows.find(r=>r.win);
  const lines=[];
  if(own.length){
    lines.push(['Participação',5]);
    const bl=own.reduce((s,r)=>s+r.bl,0),k=own.reduce((s,r)=>s+r.k,0);
    lines.push([`Blocos quebrados (${bl})`,bl],[`Adversários eliminados (${k})`,k*15]);
    if(win)lines.push(['Vitória',40]);
  }
  const total=lines.reduce((s,l)=>s+l[1],0);
  if(!NET.paid.has(R.m)){NET.paid.add(R.m);if(own.length){save.coins=Math.min(9999999,save.coins+total);save.games++;if(win)save.wins++;persist();}}
  const mode=G?G.mode:'online';
  const tw=R.wt!=null?'TIME '+TEAMS[R.wt].name.toUpperCase():'';
  $('#resTitle').textContent=!winner?'EMPATE':tw?(own.length&&mode!=='local'?(win?'VITÓRIA':'DERROTA'):tw+' VENCEU'):mode==='solo'?(win?'VITÓRIA':'DERROTA'):mode==='local'?(winner?`${winner.tag==='CPU'?winner.nm:winner.tag} VENCEU`:'FIM DE JOGO'):win?'VITÓRIA':winner?`${winner.nm} VENCEU`:'FIM DE JOGO';
  const rl=$('#resList');rl.textContent='';
  RES.rows=R.rows;ROWEMO.scope=null;
  R.rows.forEach((p,i)=>{const r=document.createElement('div');r.className='res-row'+(p.win?' win':'');const ps=document.createElement('span');ps.className='pos';ps.textContent=(i+1)+'º';r.append(ps,miniFace(p.ch,p.sk));const n=document.createElement('span');n.textContent=p.nm+(p.tag==='CPU'?' (CPU)':'')+(p.own&&mode!=='solo'?' · você':'');
    n.append(emoSlot('remo',i));const k=document.createElement('span');k.className='k';k.textContent=p.k+(p.k===1?' elim.':' elim.')+(p.w?` · ★ ${p.w}`:'');k.title='Eliminações nesta partida e vitórias acumuladas';r.append(n,k);rl.append(r);});
  const lg=$('#ledger');lg.textContent='';
  if(!lines.length){const x=document.createElement('span');x.textContent='Você assistiu esta partida.';lg.append(x,document.createElement('span'));}
  lines.forEach(([a,b])=>{const x=document.createElement('span');x.textContent=a;const y=document.createElement('span');y.textContent='+'+b;lg.append(x,y);});
  if(lines.length){const ta=document.createElement('span');ta.className='tot';ta.textContent='Total';const tb=document.createElement('span');tb.className='tot';tb.textContent='+'+total;lg.append(ta,tb);}
  const guest=NET.role==='guest',host=NET.role==='host';
  $('#rAgain').hidden=guest;$('#rChar').hidden=guest;
  setStatus('#resNote',(tw&&own.length&&mode!=='local'?`Time ${TEAMS[R.wt].name} venceu. `:'')+(guest?'Aguardando quem criou a sala começar outra partida.':''));
  show('result');snd('coin');
}
/* Continuar: nova partida com as mesmas configurações (no online, a mesma sala começa outra partida na hora) */
$('#rAgain').addEventListener('click',()=>{sfx('click');if(NET.role==='host'){hostStart();if(NET.phase!=='game')hostBackToLobby();return;}if(SETUP.rand)SETUP.mi=pickMap();newGame(SETUP);show(null);});
$('#rMenu').addEventListener('click',confirmQuit);

/* ---------- Rede: roda também num relógio próprio, porque o navegador para de desenhar
   quadros com a página em segundo plano (ex.: ao trocar de app para mandar o código) ---------- */
function netTick(now){
  if(NET.role==='guest'&&NET.room&&!NET.joining)netGuestTick();
  if(NET.role==='host')netHostTick(now);
  rowEmotesTick();
  chatTick();
}
setInterval(()=>{try{netTick(performance.now());}catch(e){}},250);
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible'||!NET.room)return;
  NET.hostSeen=Date.now();
  if(NET.role==='host'&&NET.phase==='lobby')hostPublishLobby();
  else if(NET.role==='guest')NET.room.presence({v:1,role:'guest',nick:save.nick,ch:save.char,sk:save.skin,tr:save.trail}).catch(()=>{});
});
