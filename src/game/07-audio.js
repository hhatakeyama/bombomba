/* ---------- Áudio ---------- */
let AC=null;
/* AUDIO_AWAY: o jogo está sem foco (outra aba, outro app ou clique fora); o som fica suspenso até voltar */
let AUDIO_AWAY=false;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return null;}}if(AC.state==='suspended'&&!AUDIO_AWAY)AC.resume();return AC;}
/* Efeitos passam por um ganho próprio (volume dos efeitos em Opções); a música passa pelo MUS.gain */
let SFXG=null;
function sfxOut(){const a=ac();if(!SFXG){SFXG=a.createGain();SFXG.connect(a.destination);applyVolume();}return SFXG;}
function tone(f,dur,type,vol,when,slide,dest){const a=ac();if(!a)return;const t=when||a.currentTime;const o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,slide),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g).connect(dest||sfxOut());o.start(t);o.stop(t+dur+0.02);}
let NOISE=null;
function noiseBuf(a){if(!NOISE){NOISE=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}return NOISE;}
function noise(dur,vol,freq,when,dest){const a=ac();if(!a)return;noiseBuf(a);const s=a.createBufferSource();s.buffer=NOISE;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=freq||1200;const g=a.createGain();const t=when||a.currentTime;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(f).connect(g).connect(dest||sfxOut());s.start(t);s.stop(t+dur);}
const SFX_NAMES=['place','boom','bigboom','pu','ab','die','fall','tp','coin','click','vent','warn','kick','punch','jump','lift','charge','bounce','stun','saw','crush','alarm'];
function sfx(n){
  if(!save.sfx)return;
  const now=AC?AC.currentTime:0;
  switch(n){
    case 'place':tone(220,0.08,'square',0.06,0,110);break;
    case 'boom':noise(0.45,0.35,900);tone(90,0.35,'triangle',0.2,0,40);break;
    case 'bigboom':noise(0.8,0.45,700);tone(70,0.6,'triangle',0.25,0,30);break;
    case 'pu':[523,659,784,1046].forEach((f,i)=>tone(f,0.08,'square',0.05,now+i*0.05));break;
    case 'ab':tone(330,0.18,'sawtooth',0.05,0,990);break;
    case 'die':tone(440,0.5,'square',0.07,0,60);break;
    case 'fall':tone(700,0.7,'sine',0.08,0,80);break;
    case 'tp':tone(880,0.2,'sine',0.07,0,220);tone(660,0.2,'sine',0.05,0,1320);break;
    case 'coin':tone(988,0.06,'square',0.05);tone(1319,0.12,'square',0.05,now+0.06);break;
    case 'click':tone(660,0.04,'square',0.04);break;
    case 'vent':noise(0.6,0.25,500);break;
    case 'warn':tone(180,0.1,'square',0.04);break;
    case 'kick':noise(0.08,0.2,2500);tone(160,0.08,'square',0.05,0,80);break;
    case 'punch':noise(0.1,0.25,1800);tone(260,0.12,'square',0.06,0,520);break;
    case 'jump':tone(300,0.18,'square',0.05,0,900);break;
    case 'lift':tone(200,0.12,'triangle',0.08,0,400);break;
    case 'charge':tone(440,0.1,'square',0.05);tone(660,0.1,'square',0.05,now+0.08);tone(880,0.14,'square',0.05,now+0.16);break;
    case 'bounce':tone(180,0.06,'triangle',0.08,0,120);break;
    case 'stun':[1200,900,1400].forEach((f,i)=>tone(f,0.07,'square',0.035,now+i*0.06));break;
    case 'saw':noise(0.15,0.12,3500);break;
    case 'crush':noise(0.12,0.2,600);tone(110,0.1,'square',0.06,0,70);break;
    case 'alarm':[660,520,660,520].forEach((f,i)=>tone(f,0.12,'square',0.05,now+i*0.14));break;
  }
}
/* Música das arenas, no mesmo estilo da intro (pop chiptune animado, ~144 BPM, semicolcheias o tempo todo,
   I–V–vi–V com acorde emprestado bVI). Cada arena descreve tom (root, MIDI), modo, andamento, duas progressões
   (A e B, graus do modo ou acordes emprestados 'b2','b3','b6','b7'), timbre do solo, desenho do arpejo e bateria.
   compose() monta 16 compassos (A A B B) a partir de uma semente fixa por arena: solo com motivo de 2 compassos
   que se repete sobre os acordes, arpejo de semicolcheias, baixo em oitavas e bateria com virada no fim */
const MODES={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],mix:[0,2,4,5,7,9,10],lyd:[0,2,4,6,7,9,11],phr:[0,1,3,5,7,8,10],hmin:[0,2,3,5,7,8,11]};
const BORROW={b2:[1,5,8],b3:[3,7,10],b6:[8,12,15],b7:[10,14,17]};
const SONGS={
  pradaria:   {bpm:144,root:60,mode:'maj', A:[1,5,6,5],     B:[4,6,'b6',5],   lead:'p25',arp:'up',    dr:'drive'},
  geleira:    {bpm:128,root:62,mode:'lyd', A:[1,2,1,5],     B:[6,2,4,5],      lead:'tri',arp:'updown',dr:'half'},
  cratera:    {bpm:152,root:52,mode:'min', A:[1,6,7,1],     B:[4,'b2',6,5],   lead:'saw',arp:'broken',dr:'drive'},
  fabrica:    {bpm:138,root:55,mode:'dor', A:[1,4,1,7],     B:[6,7,1,5],      lead:'p50',arp:'broken',dr:'march'},
  mirante:    {bpm:134,root:57,mode:'maj', A:[1,4,6,5],     B:[2,5,1,'b7'],   lead:'p25',arp:'updown',dr:'half'},
  aqueduto:   {bpm:140,root:53,mode:'mix', A:[1,'b7',4,1],  B:[6,4,5,5],      lead:'p25',arp:'up',    dr:'skip'},
  serraria:   {bpm:156,root:50,mode:'hmin',A:[1,6,4,5],     B:[1,7,6,5],      lead:'saw',arp:'up',    dr:'drive'},
  confeitaria:{bpm:146,root:64,mode:'maj', A:[1,4,2,5],     B:[6,4,1,5],      lead:'p12',arp:'updown',dr:'skip'},
  sobrado:    {bpm:124,root:48,mode:'min', A:[1,6,7,5],     B:[4,1,'b2',5],   lead:'tri',arp:'broken',dr:'half'},
  abismo:     {bpm:118,root:47,mode:'phr', A:[1,2,1,7],     B:[6,7,1,1],      lead:'tri',arp:'updown',dr:'half'},
  imantado:   {bpm:140,root:57,mode:'dor', A:[1,4,7,4],     B:[1,5,4,1],      lead:'p50',arp:'broken',dr:'march'},
  correnteza: {bpm:136,root:62,mode:'maj', A:[1,5,4,5],     B:[6,4,1,5],      lead:'p25',arp:'updown',dr:'skip'},
  esteiras:   {bpm:148,root:55,mode:'mix', A:[1,'b7',4,1],  B:[1,5,6,4],      lead:'p50',arp:'broken',dr:'march'},
  colheita:   {bpm:142,root:62,mode:'maj', A:[1,4,1,5],     B:[6,4,'b7',5],   lead:'p25',arp:'up',    dr:'drive'},
  naufragio:  {bpm:138,root:57,mode:'dor', A:[1,'b7',4,1],  B:[6,4,5,1],      lead:'p50',arp:'broken',dr:'skip'},
  cemiterio:  {bpm:126,root:50,mode:'hmin',A:[1,6,'b2',5],  B:[4,1,6,5],      lead:'tri',arp:'broken',dr:'skip'},
  horta:      {bpm:146,root:64,mode:'mix', A:[1,4,'b7',4],  B:[6,5,4,5],      lead:'p25',arp:'updown',dr:'drive'},
  saltitante: {bpm:152,root:65,mode:'maj', A:[1,5,6,4],     B:[4,5,3,6],      lead:'p12',arp:'up',    dr:'drive'},
};
/* Bateria e baixo de um compasso (16 semicolcheias): k bumbo, s caixa, h chimbal, o chimbal aberto;
   no baixo, R fundamental, 8 oitava acima, 5 quinta */
const GROOVE={
  drive:{k:'x.....x.x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.xo',b:'R.8.R.8.R.8.5.8.'},
  half: {k:'x.........x.....',s:'........x.......',h:'x.x.x.x.x.x.x.x.',b:'R...R.8.R...5.8.'},
  march:{k:'x...x...x...x...',s:'....x.......x.xx',h:'..x...x...x...x.',b:'R.R.8.R.R.R.8.5.'},
  skip: {k:'x.....x...x.....',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx',b:'R..8..R.R..8..5.'},
};
const RHYTHMS=['x.x.x.xxx.x.x...','x..x..x.x.xx....','x.xxx.x.x...x.x.','x...x.x.xx.x....','xx.x.x..x.x.x.x.','x.x..x.xx.x..x..'];
const CADENCE='x.x.x...x.......',ARP={up:[0,1,2,3],updown:[0,1,2,1],broken:[0,2,1,3]};
function compose(id){
  const S=SONGS[id],sc=MODES[S.mode];
  const r=mulberry([...id].reduce((h,c)=>h*31+c.charCodeAt(0)|0,7));
  const pick=a=>a[(r()*a.length)|0];
  const chord=d=>typeof d==='string'?BORROW[d]:[0,2,4].map(i=>{const k=d-1+i;return sc[k%7]+12*Math.floor(k/7);});
  const semi=p=>sc[((p%7)+7)%7]+12*Math.floor(p/7); // grau na escala (0 = tônica) → semitons
  const bars=[...S.A,...S.A,...S.B,...S.B],N=bars.length*16,G=GROOVE[S.dr];
  const out={lead:new Array(N).fill(0),len:new Array(N).fill(0),arp:new Array(N).fill(0),bass:new Array(N).fill(0),k:'',s:'',h:''};
  // motivo do solo: ritmo de 2 compassos e os passos na escala, reaproveitados sobre os acordes de cada parte
  const motif=()=>{const rh=[pick(RHYTHMS),pick(RHYTHMS)];return {rh,mv:rh.map(x=>[...x].map(()=>pick([1,1,-1,-1,2,-2,0,1])))};};
  const mA=motif(),mB=motif();
  let p=7;
  bars.forEach((d,b)=>{
    const ch=chord(d),bor=typeof d==='string',sec=b<8?mA:mB,lo=b<8?5:7;
    const rh=b%4===3?CADENCE:sec.rh[b%2],mv=sec.mv[b%2];
    if(b%8===0)p=b<8?7:9;
    const tones=[];for(let o=-1;o<3;o++)for(const t of ch)tones.push(t+12*o);
    const near=v=>tones.reduce((a,t)=>Math.abs(t-v)<Math.abs(a-v)?t:a,tones[0]);
    for(let i=0;i<16;i++){
      const n=b*16+i;
      // solo
      if(rh[i]==='x'){
        p=Math.max(lo,Math.min(lo+8,p+mv[i]));let v=semi(p);
        if(i%4===0||bor||b%4===3&&i>=8)v=near(v);   // tempos fortes, acorde emprestado e cadência: nota do acorde
        if(b%4===3&&i===8)v=near(semi(b%8===7?7:p)); // fim de frase: repousa
        let len=1;while(i+len<16&&rh[i+len]!=='x'&&len<4)len++;
        out.lead[n]=S.root+12+v;out.len[n]=len;
      }
      // arpejo
      const k=ARP[S.arp][i%4];out.arp[n]=S.root+12+(k===3?ch[0]+12:ch[k])+(b>=8?12:0);
      // baixo
      const bc=G.b[i];if(bc!=='.')out.bass[n]=S.root-24+ch[0]+(bc==='8'?12:bc==='5'?7:0);
    }
    // bateria: virada de caixa no último tempo de cada 8 compassos
    const fill=b%8===7;
    out.k+=G.k;out.s+=fill?G.s.slice(0,12)+'xxxx':G.s;out.h+=fill?G.h.slice(0,12)+'....':G.h;
  });
  return out;
}
/* Instrumentos: onda de pulso (12,5%, 25%, 50%), triângulo e dente de serra; bateria com ruído filtrado */
function pulseWave(a,duty){ // uma por contexto de áudio
  const c=a.__pw||(a.__pw={});if(c[duty])return c[duty];
  const n=32,re=new Float32Array(n),im=new Float32Array(n);
  for(let k=1;k<n;k++)re[k]=2*Math.sin(Math.PI*k*duty)/(Math.PI*k);
  return c[duty]=a.createPeriodicWave(re,im);
}
const LEAD_W={p12:0.125,p25:0.25,p50:0.5};
function voice(a,midiN,t,dur,type,vol,dest){
  const o=a.createOscillator(),g=a.createGain();
  if(LEAD_W[type])o.setPeriodicWave(pulseWave(a,LEAD_W[type]));else o.type=type;
  o.frequency.value=midi(midiN);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+0.006);g.gain.setValueAtTime(vol,t+dur*0.6);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  if(dur>0.3){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=5.5;lg.gain.value=12;l.connect(lg).connect(o.detune);l.start(t+0.15);l.stop(t+dur);} // vibrato nas notas longas
  o.connect(g).connect(dest);o.start(t);o.stop(t+dur+0.02);
}
function drum(a,kind,t,out=MUS.gain){
  if(kind==='k'){const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+0.12);g.gain.setValueAtTime(0.5,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.16);o.connect(g).connect(out);o.start(t);o.stop(t+0.18);return;}
  const cfg={s:['bandpass',1900,0.22,0.11],h:['highpass',7500,0.09,0.03],o:['highpass',6500,0.1,0.14],c:['highpass',5000,0.12,0.7]}[kind];
  const sN=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();
  sN.buffer=noiseBuf(a);f.type=cfg[0];f.frequency.value=cfg[1];g.gain.setValueAtTime(cfg[2],t);g.gain.exponentialRampToValueAtTime(0.0001,t+cfg[3]);
  sN.connect(f).connect(g).connect(out);sN.start(t,Math.random()*0.5);sN.stop(t+cfg[3]+0.02);
  if(kind==='s'){const o=a.createOscillator(),g2=a.createGain();o.type='triangle';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(140,t+0.08);g2.gain.setValueAtTime(0.16,t);g2.gain.exponentialRampToValueAtTime(0.0001,t+0.09);o.connect(g2).connect(out);o.start(t);o.stop(t+0.1);}
}
const SONG_VOL=0.5,LEAD_VOL={p12:0.06,p25:0.06,p50:0.05,tri:0.16,saw:0.045};
/* Toca uma semicolcheia i da música composta N no tempo t (out = saída, echo = entrada do eco) */
function playStep(a,S,N,i,t,st,out,echo){
  if(i===0)drum(a,'c',t,out); // prato no começo de cada volta
  if(N.lead[i]){const d=st*N.len[i]*0.92;voice(a,N.lead[i],t,d,S.lead,LEAD_VOL[S.lead],out);voice(a,N.lead[i],t,d,S.lead,LEAD_VOL[S.lead]*0.9,echo);}
  voice(a,N.arp[i],t,st*0.7,'p12',0.034,out);
  if(N.bass[i])voice(a,N.bass[i],t,st*1.7,'triangle',0.15,out);
  if(N.k[i]==='x')drum(a,'k',t,out);if(N.s[i]==='x')drum(a,'s',t,out);if(N.h[i]!=='.')drum(a,N.h[i]==='o'?'o':'h',t,out);
}
const MUS={timer:null,step:0,next:0,song:'menu',notes:null,gain:null,mix:null,echo:null,intro:null,introSrc:null,introLoading:false};
const midi=n=>440*Math.pow(2,(n-69)/12);
/* Volume (Opções): 0–100 para música e efeitos, aplicado nos ganhos MUS.gain e SFXG */
function applyVolume(){if(MUS.gain)MUS.gain.gain.value=save.vol.mus/100;if(SFXG)SFXG.gain.value=save.vol.sfx/100;}
/* Intro dos menus: faixa em MP3 (INTRO_SRC), tocada em loop enquanto não há partida.
   No Claude vem embutida em base64; no site vem do arquivo intro.mp3 ("url:..."). Decodificada uma vez só */
const INTRO_SRC='url:/intro.mp3',INTRO_VOL=0.32; // no artifact do Claude, o MP3 vai embutido em base64 (scripts/build-artifact.mjs)
function introLoad(){
  const a=ac();if(!a||MUS.intro||MUS.introLoading)return;MUS.introLoading=true;
  const bytes=INTRO_SRC.startsWith('url:')?fetch(INTRO_SRC.slice(4)).then(r=>{if(!r.ok)throw new Error('intro');return r.arrayBuffer();})
    :Promise.resolve(Uint8Array.from(atob(INTRO_SRC),c=>c.charCodeAt(0)).buffer);
  bytes.then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>{MUS.intro=buf;if(MUS.song==='menu'&&save.music)musicStart();}).catch(()=>{MUS.introLoading=false;});
}
function introStop(){const s=MUS.introSrc;if(!s)return;MUS.introSrc=null;try{const a=ac();s.g.gain.setTargetAtTime(0,a.currentTime,0.08);s.stop(a.currentTime+0.4);}catch(e){}}
function musicStart(){
  const a=ac();if(!a)return;
  if(!MUS.gain){MUS.gain=a.createGain();MUS.gain.connect(a.destination);applyVolume();}
  if(MUS.song==='menu'){
    if(MUS.introSrc)return;if(!MUS.intro){introLoad();return;}
    const s=a.createBufferSource(),g=a.createGain();s.buffer=MUS.intro;s.loop=true;g.gain.value=INTRO_VOL;s.connect(g).connect(MUS.gain);s.g=g;s.start();MUS.introSrc=s;return;
  }
  if(MUS.timer)return;
  if(!MUS.echo){ // mixagem das arenas (SONG_VOL, no nível da intro) e eco do solo: 3 semicolcheias, com realimentação
    MUS.mix=a.createGain();MUS.mix.gain.value=SONG_VOL;MUS.mix.connect(MUS.gain);
    MUS.echo=a.createDelay(1);const fb=a.createGain(),wet=a.createGain();fb.gain.value=0.28;wet.gain.value=0.3;
    MUS.echo.connect(fb).connect(MUS.echo);MUS.echo.connect(wet).connect(MUS.mix);
  }
  MUS.next=a.currentTime+0.05;
  MUS.timer=setInterval(()=>{
    const S=SONGS[MUS.song],N=MUS.notes||(MUS.notes=compose(MUS.song)),st=60/S.bpm/4,len=N.lead.length;
    MUS.echo.delayTime.value=st*3;
    while(MUS.next<a.currentTime+0.2){
      playStep(a,S,N,MUS.step%len,MUS.next,st,MUS.mix,MUS.echo);
      MUS.next+=st;MUS.step++;
    }
  },40);
}
function musicStop(){clearInterval(MUS.timer);MUS.timer=null;introStop();}
/* Troca a faixa: menu (intro em MP3) ou a da arena (gerada) */
function setSong(id){
  id=has(SONGS,id)?id:'menu';if(MUS.song===id)return;
  const was=MUS.song;MUS.song=id;MUS.notes=null;MUS.step=0;
  if(was==='menu'||id==='menu'){musicStop();if(save.music&&AC)musicStart();}
}
function syncMusic(){save.music?musicStart():musicStop();}
