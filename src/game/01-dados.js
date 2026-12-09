/* Deslize de bomba: segundos por casa. Chute = metade da velocidade do Sopro */
const SLIDE_STEP=0.06,KICK_STEP=0.12;
const W=15,H=13,T=16,FLAME_T=0.55,ROUND_TIME=150,FUSE=2.6,STUN_T=1,CHARGE_T=2,HOLD_T=0.25,SD_STEP=0.28,INTRO_T=4.2;
/* Detonador: bomba remota explode sozinha depois de 12 s. Efeitos de item, em segundos */
const REMOTE_MAX=12,BLIND_T=10,REV_T=8,SHADE_T=10,BLIND_R=4,PULL_T=6,LOCK_T=5;
const $=s=>document.querySelector(s);
const cv=$('#cv'),ctx=cv.getContext('2d');
cv.width=W*T;cv.height=H*T;ctx.imageSmoothingEnabled=false;

/* ---------- Dados ---------- */
const CHARS={
  faisca:{name:'Faísca',ab:'Arrancada',desc:'Dispara até 3 casas para a frente, por cima do perigo.',cd:6,price:0,b:'#ffcf3f',d:'#d0782a',a:'#e8413c'},
  rocha:{name:'Rocha',ab:'Casca',desc:'Endurece e fica imune a explosões por 2,5 s.',cd:12,price:800,b:'#a8977f',d:'#6c5d4c',a:'#5fbf5a'},
  brisa:{name:'Brisa',ab:'Sopro',desc:'Empurra as bombas à sua frente até baterem em algo.',cd:5,price:1200,b:'#5fd0e8',d:'#2f80aa',a:'#ffffff'},
  vulto:{name:'Vulto',ab:'Névoa',desc:'Vira fumaça e atravessa blocos quebráveis por 3 s.',cd:12,price:2000,b:'#9a6ae0',d:'#563693',a:'#ff6fd1'},
  pulsar:{name:'Pulsar',ab:'Choque',desc:'Dispara um choque à frente: o primeiro jogador em até 2 casas fica tonto por 1,5 s.',cd:9,price:1500,b:'#7bd389',d:'#2f7a4a',a:'#f2f26b'},
  marrao:{name:'Marrão',ab:'Empurrão',desc:'Dá um tranco no jogador ou na bomba logo à frente e empurra 2 casas.',cd:6,price:1500,b:'#e08a4f',d:'#8a4a26',a:'#f2e3c4'},
  miragem:{name:'Miragem',ab:'Sumiço',desc:'Fica invisível para os outros por 4 s.',cd:13,price:6000,tok:25,b:'#c9d6ff',d:'#6f7fbf',a:'#8ff7ff'},
  muralha:{name:'Muralha',ab:'Barreira',desc:'Ergue um bloco quebrável na casa da frente, para se proteger ou fechar um corredor.',cd:10,price:1200,b:'#c9a46a',d:'#7a5a32',a:'#e8e2d0'},
  porter:{name:'Porter',ab:'Troca',desc:'Troca de lugar com o jogador mais próximo em linha reta (até um bloco ou parede).',cd:12,price:1600,b:'#5fd1b0',d:'#2b7d6a',a:'#ff6fd1'},
  eco:{name:'Eco',ab:'Eco',desc:'Cria 2 cópias da sua bomba nas casas à frente (não contam no seu limite).',cd:10,price:1800,b:'#f07ad8',d:'#9a3a8a',a:'#ffe066'},
};
const CHAR_IDS=Object.keys(CHARS);
const SKINS={
  padrao:{name:'Original',price:0},
  carmim:{name:'Carmim',price:150,b:'#e0505a',d:'#8a1f33'},
  menta:{name:'Menta',price:150,b:'#68d9a6',d:'#2a8566'},
  noite:{name:'Noite',price:250,b:'#4a4f86',d:'#23264a'},
  ouro:{name:'Ouro',price:350,b:'#f6cb52',d:'#a9701a'},
  anjo:{name:'Anjinho',price:1500,tok:10,b:'#f4f1ff',d:'#c4bce6',acc:'anjo'},
  urso:{name:'Ursinho',price:300,b:'#a8743f',d:'#6e4522',acc:'urso'},
  gato:{name:'Gatinho',price:300,b:'#f0a04b',d:'#b9652a',acc:'gato'},
  coelho:{name:'Coelhinho',price:300,b:'#f4f4f4',d:'#c9c4cc',acc:'coelho'},
  panda:{name:'Panda',price:400,b:'#f2f2f2',d:'#1d1d26',acc:'panda'},
  dragao:{name:'Dragão',price:2500,tok:15,b:'#5fbf6a',d:'#2f7a3a',acc:'dragao'},
  ninja:{name:'Ninja',price:2000,tok:12,b:'#2e2e3a',d:'#16161d',acc:'ninja'},
};
const SKIN_IDS=Object.keys(SKINS);
const PACKS=[
  {coins:500,price:'R$ 4,90'},
  {coins:1300,price:'R$ 9,90',tag:'+30% de bônus'},
  {coins:3000,price:'R$ 19,90',tag:'+50% de bônus'},
  {coins:7000,price:'R$ 39,90',tag:'+75% de bônus'},
];
/* Tokens: moeda que só se compra com dinheiro de verdade. Itens com tok podem ser comprados em moedas OU em tokens (bem mais barato em tokens) */
const TOKEN_PACKS=[
  {tokens:10,price:'R$ 4,90'},
  {tokens:25,price:'R$ 9,90',tag:'+25% de bônus'},
  {tokens:60,price:'R$ 19,90',tag:'+50% de bônus'},
];
/* Itens: def = quantos ficam escondidos nos blocos por padrão; max = limite por item.
   bad = item ruim para quem pega. A soma total nunca passa de ITEMS_TOTAL_MAX nem do número de blocos do mapa. */
const ITEMS={
  bomb:{name:'Bomba extra',tip:'+1 bomba ao mesmo tempo.',c:'b',def:7,max:12},
  fire:{name:'Pavio longo',tip:'+1 casa de alcance na explosão.',c:'f',def:7,max:12},
  speed:{name:'Tênis',tip:'Anda mais rápido.',c:'s',def:4,max:8},
  wave:{name:'Onda',tip:'Suas bombas explodem em círculo, com raio igual ao seu alcance (até 5), em vez de cruz.',c:'w',def:1,max:6},
  jump:{name:'Mola',tip:'AÇÃO pula 2 casas por cima de blocos, bombas e buracos. No ar você não é atingido.',c:'j',def:2,max:6},
  punch:{name:'Soco',tip:'AÇÃO de frente para uma bomba a arremessa 2 casas. Se passar da borda, volta pelo outro lado do mapa.',c:'p',def:2,max:6},
  kick:{name:'Chute',tip:'Ande contra uma bomba para chutá-la. Ela desliza até bater em algo.',c:'k',def:2,max:6},
  glove:{name:'Luva',tip:'Segure BOMBA para levantar a bomba. A cada 2 s segurando ela cresce e dobra de força (até 2 vezes). Solte para arremessar 3 casas.',c:'g',def:1,max:6},
  remote:{name:'Detonador',tip:'Suas bombas só explodem quando você aperta DETONAR (a mais antiga primeiro) ou depois de 12 s.',c:'r',def:1,max:6},
  blind:{name:'Breu',tip:'Escurece a visão de todos os outros jogadores por 10 s: eles só enxergam 4 casas em volta.',c:'n',def:1,max:6},
  shadow:{name:'Sombra',tip:'Você fica invisível para os outros por 10 s. Só você se vê.',c:'h',def:1,max:6},
  slow:{name:'Lama',tip:'Item ruim: deixa você mais lento (nunca abaixo da velocidade inicial).',c:'l',def:2,max:6,bad:true},
  weak:{name:'Pavio molhado',tip:'Item ruim: diminui o alcance das suas bombas (nunca abaixo do inicial).',c:'m',def:2,max:6,bad:true},
  rev:{name:'Avesso',tip:'Item ruim: inverte seus controles de movimento por 8 s.',c:'v',def:1,max:6,bad:true},
  pierce:{name:'Canhão',tip:'Suas bombas viram bombas canhão: o fogo atravessa os blocos quebráveis e quebra todos até o fim do alcance (só para em paredes e bombas).',c:'c',def:1,max:6},
  shield:{name:'Escudo',tip:'Uma bolha que aguenta uma explosão e some.',c:'e',def:1,max:4},
  pull:{name:'Ímã de itens',tip:'Por 6 s, puxa para você os itens a até 3 casas (os ruins ficam).',c:'i',def:1,max:4},
  lock:{name:'Trava',tip:'Item ruim: você não consegue soltar bomba por 5 s.',c:'t',def:1,max:6,bad:true},
};
const ITEM_IDS=Object.keys(ITEMS);
const ITEM_BY_CODE={};ITEM_IDS.forEach(k=>ITEM_BY_CODE[ITEMS[k].c]=k);
const ITEMS_TOTAL_MAX=60;
/* Itens que mostram explicação na primeira vez que o jogador pega */
const SPECIAL=ITEM_IDS.filter(k=>!['bomb','fire','speed'].includes(k));
/* Dificuldade da CPU: cada nível muda vários comportamentos de uma vez
   think = atraso para reagir e decidir (s) · speed = velocidade relativa · aware = de quantos segundos antes
   ela enxerga a explosão de uma bomba · panic = chance de fugir para o lado errado · hunt = chance de caçar
   jogadores (senão só quebra blocos) · safe = chance de conferir a rota de fuga antes de pôr bomba ·
   ab = chance de usar habilidade quando daria · items = chance de buscar itens · gap = pausa extra entre bombas (s) · chase = alcance da busca */
const CPU_LEVELS={
  easy:{name:'Fácil',think:0.7,speed:0.72,aware:1.3,panic:0.2,hunt:0.2,safe:0.88,ab:0.3,items:0.4,gap:1.4,chase:6,desc:'Lenta e distraída: percebe as bombas em cima da hora, às vezes foge para o lado errado, quase não persegue ninguém e pode se prender com a própria bomba.'},
  medium:{name:'Médio',think:0.35,speed:0.86,aware:1.8,panic:0.08,hunt:0.6,safe:0.95,ab:0.65,items:0.75,gap:0.6,chase:10,desc:'Um pouco mais lenta e demora meio segundo para reagir. Persegue jogadores às vezes e raramente erra a fuga.'},
  hard:{name:'Difícil',think:0,speed:1,aware:Infinity,panic:0,hunt:1,safe:1,ab:1,items:1,gap:0,chase:14,desc:'Reage na hora, vê todo o perigo, caça jogadores e usa a habilidade sempre que pode.'},
};
const MAPS=[
  {id:'pradaria',name:'Pradaria',tag:'Clássico',mech:'Campo aberto e fardos de feno. Só pavio e reflexo.',facts:['Sem obstáculos especiais','Bom para aprender o básico'],floor:['#5c9e41','#4a8834','#7cbf55'],hard:['#c3cad2','#8a929d','#575d68'],soft:['#d8b04f','#a98330','#6e5320'],style:'feno'},
  {id:'geleira',name:'Geleira',tag:'Gelo',mech:'Placas de gelo no centro: quem pisa corre 60% mais rápido.',facts:['Gelo no centro: +60% de velocidade','Ótimo para fugir de explosões'],floor:['#e3eff6','#c7dbe8','#ffffff'],ice:['#a7dcf2','#d8f3ff'],hard:['#7d9cc4','#56769f','#344d73'],soft:['#f7fcff','#c4dbe9','#86a4bb'],style:'neve',hasIce:true},
  {id:'cratera',name:'Cratera',tag:'Perigo',risk:true,mech:'Quatro fendas de lava entram em erupção. Fuja quando brilharem.',facts:['4 fendas de lava','Piscam antes de explodir','Explosão de alcance 2'],floor:['#3d2b2b','#2f2121','#6a2c1c'],hard:['#7a7092','#4b445f','#262131'],soft:['#c46d3c','#91492a','#5e2b16'],style:'rocha',vents:[[5,3],[9,3],[5,9],[9,9]]},
  {id:'fabrica',name:'Fábrica',tag:'Portais',mech:'Quatro portais coloridos: cada um leva ao outro da mesma cor. A cada 15 s as cores trocam e os pares mudam.',facts:['4 portais em 2 pares de cores','Os pares mudam a cada 15 s','Piscam antes de trocar','2 blocos fixos extras'],floor:['#5e6574','#4f5563','#7b8394'],hard:['#a9b2c1','#737c8c','#474e5b'],soft:['#c3925a','#93663a','#5e4024'],style:'caixa',pads:[[[5,1],[9,11]],[[1,5],[13,7]]],extraHard:[[7,3],[7,9]]},
  {id:'mirante',name:'Mirante',tag:'2 andares',up:true,mech:'Platô alto no centro com 4 rampas. Explosões não sobem nem descem o barranco.',facts:['Platô alto no centro','4 rampas de acesso','Explosões só passam pelas rampas'],floor:['#d2ad72','#bf9960','#e5c88f'],hard:['#ead7b0','#bca274','#806a49'],soft:['#c5683f','#94472a','#5e2a17'],cliff:'#8a6a43',style:'areia',hi:[[5,4,9,8]],ramps:[[7,3,'down'],[7,9,'up'],[4,5,'right'],[10,7,'left']]},
  {id:'aqueduto',name:'Aqueduto',tag:'2 andares',up:true,mech:'Uma ponte alta corta a arena. Suba pelas pontas ou pelas rampas do meio.',facts:['Ponte alta atravessando a arena','Rampas nas pontas e no meio','Por baixo, só dá para cruzar pelas laterais'],floor:['#8b979b','#76838a','#a5b0b3'],hard:['#c7ccd0','#939aa1','#5c636b'],soft:['#a3a9ad','#757c82','#41474d'],cliff:'#4f5960',style:'lajota',hi:[[3,5,11,7]],ramps:[[2,5,'right'],[12,7,'left'],[7,4,'down'],[7,8,'up']]},
  {id:'serraria',name:'Serraria',tag:'Perigo',risk:true,mech:'Serras correm pelos trilhos e eliminam quem encostam. Também detonam bombas.',facts:['3 serras em trilhos','Encostou, foi eliminado','Detonam bombas no caminho'],floor:['#a7743f','#8e6033','#bf8a52'],hard:['#9aa3ad','#6b737d','#424850'],soft:['#9a6b3a','#5c3c1f','#e0b679'],style:'tabua',saws:[{a:[3,3],b:[11,3],sp:2.2,o:0},{a:[3,9],b:[11,9],sp:2.2,o:0.5},{a:[7,1],b:[7,11],sp:1.7,o:0.25}]},
  {id:'confeitaria',name:'Confeitaria',tag:'Doce',mech:'Chão de glacê rosa, paredes de marshmallow tostado e biscoitos para quebrar.',facts:['Paredes de marshmallow tostado','Biscoitos quebráveis','Arena clássica, visual doce'],floor:['#f7b6d2','#ec9cc0','#ffd9ea'],hard:['#f6ead6','#d79a5c','#7a4320'],soft:['#d39550','#9a6330','#4a2a18'],style:'doce'},
  {id:'sobrado',name:'Sobrado',tag:'2 pisos',up:true,two:true,mech:'Dois pisos empilhados. Quem está no térreo não vê o andar de cima; de cima, os buracos mostram o térreo. Pise num buraco para cair e use as escadas para subir.',facts:['Térreo e andar de cima','Pelos buracos, quem está em cima vê e cai no térreo','4 escadas ligam os pisos'],floor:['#5b5a66','#4b4a55','#6e6d7a'],hard:['#9c9aa8','#6d6b78','#3e3d47'],soft:['#a5763e','#7a5228','#4d3218'],style:'porao',
    upper:{id:'sobrado1',floor:['#b98852','#a07243','#cf9f68'],hard:['#d8c8a8','#a8916a','#6b5a3e'],soft:['#c9a46a','#8f6e3e','#5a4224'],style:'assoalho'},
    holes:[[5,5],[9,7],[7,3],[7,9],[3,6],[11,6]],stairs:[[3,1],[11,11],[13,3],[1,9]],spawnZ:[0,0,1,1]},
  {id:'abismo',name:'Abismo',tag:'Perigo',risk:true,mech:'Buracos sem fundo. Quem pisa cai. Bombas chutadas ou jogadas lá somem.',facts:['13 buracos sem fundo','A Mola pula por cima','Bombas que caem somem'],floor:['#3a3350','#2e2842','#4c4466'],hard:['#5d5480','#3f3860','#221d38'],soft:['#e2c2ff','#9a5ce6','#5b2ea3'],style:'vazio',pits:[[6,5],[7,5],[8,5],[6,6],[7,6],[8,6],[6,7],[7,7],[8,7],[3,6],[11,6],[7,2],[7,10]]},
  {id:'imantado',name:'Ímã',tag:'Ímãs',mech:'Ímãs no meio da arena puxam as bombas que estão na frente deles. Quando o fogo pega num ímã, ele gira no sentido horário.',facts:['5 ímãs que não quebram','Puxam bombas na linha da frente','Fogo gira o ímã: cima, direita, baixo, esquerda'],floor:['#5a6378','#4c5468','#6e7891'],hard:['#b8c0cc','#7f8896','#4a515d'],soft:['#8fa0b5','#5f6e82','#38424f'],style:'lajota',mags:[[3,3,'right'],[11,3,'down'],[11,9,'left'],[3,9,'up'],[7,6,'up']]},
  {id:'correnteza',name:'Correnteza',tag:'Ondas',mech:'De tempo em tempo uma ondinha corre por 3 caminhos e leva junto jogadores e bombas. Dá para atravessar a onda, mais devagar.',facts:['3 caminhos de ondas','Levam jogadores e bombas','Dentro da onda se anda mais devagar'],floor:['#e6cf98','#d4bb80','#f3e2b4'],hard:['#8fb8c9','#5f8ea3','#36606f'],soft:['#7fae6b','#4f7f42','#2d4d25'],style:'areia',lanes:[[1,3,13,3],[13,9,1,9],[7,1,7,11]]},
  {id:'saltitante',name:'Pula-Pula',tag:'Trampolins',mech:'Trampolins lançam quem pisa 3 casas à frente, até em cima dos blocos quebráveis. Bombas chutadas ou jogadas neles também saltam.',facts:['5 trampolins','Dá para ficar em cima dos blocos','Bombas também saltam'],floor:['#6fb36a','#5d9f58','#86c97f'],hard:['#d9a1e6','#a86bb8','#6a3f78'],soft:['#f4c45a','#c9932f','#7f5a1a'],style:'feno',tramps:[[3,3],[11,3],[3,9],[11,9],[7,6]]},
  {id:'esteiras',name:'Esteiras',tag:'Esteiras',mech:'Esteiras rolantes levam devagar quem está em cima, e também as bombas. A cada 30 s elas invertem o sentido.',facts:['Um circuito de esteira e uma no meio','Levam jogadores e bombas devagar','Invertem o sentido a cada 30 s'],floor:['#4e5563','#434956','#5e6676'],hard:['#d6a13a','#a0741f','#5c4110'],soft:['#7f8a99','#566170','#333b47'],style:'caixa',belts:{loops:[[3,3,11,9]],lines:[[7,5,7,7]]}},
  {id:'colheita',name:'Colheita',tag:'Aberta',mech:'Nenhuma parede no meio: só fardos para quebrar. Abriu espaço, as explosões vão longe.',facts:['Sem paredes internas','Só blocos quebráveis','Explosões de longo alcance'],floor:['#b9873e','#a77634','#cf9a4c'],hard:['#8a5a2b','#6a4220','#3e2410'],soft:['#e8c25a','#b8902e','#6e521a'],style:'feno',open:true},
  /* Naufrágio: começa no convés de um navio pirata; na metade do tempo o navio quebra e a arena vira uma praia
     (paredes em outros lugares, outro visual). alt = o mapa depois da troca; os 6 s antes mostram onde vai mudar */
  {id:'naufragio',name:'Naufrágio',tag:'Muda',mech:'Começa no convés de um navio pirata. Na metade do tempo o navio quebra e a arena vira uma praia, com as pedras em outros lugares. Antes, as casas que vão mudar piscam.',facts:['Navio na 1ª metade, praia na 2ª','Casas marcadas 6 s antes da troca','Quem estiver numa casa que vira pedra é empurrado'],floor:['#9a6a3c','#7c5230','#b07c48'],hard:['#7a7f8c','#555a66','#30343c'],soft:['#c9924e','#93662f','#5e4020'],style:'navio',
    alt:{floor:['#ecd497','#d9bf7c','#f6e3b2'],hard:['#a3acb6','#727b86','#434a54'],soft:['#e8c27a','#c29a52','#7c5e2c'],style:'praia',
      hardAt:[[4,2],[10,2],[2,6],[12,6],[4,10],[10,10],[6,4],[8,4],[6,8],[8,8],[7,6]]}},
  /* Horta: de tempo em tempo abóboras brotam do chão em casas livres sorteadas; quem estiver na casa sobe em cima */
  {id:'horta',name:'Horta',tag:'Brotos',mech:'De tempo em tempo, abóboras (blocos quebráveis) brotam do chão em lugares sorteados. A terra treme antes. Quem estiver na casa sobe em cima da abóbora.',facts:['Blocos novos a cada ~3,5 s','A terra treme 1,2 s antes','Quem estiver ali sobe em cima'],floor:['#6e4b2c','#5a3c22','#86603a'],hard:['#a07a4c','#755632','#463219'],soft:['#f08a2a','#c25e14','#6e330a'],style:'horta',sprout:true},
  /* Cemitério: 2 criptas perto do centro soltam esqueletos (no máximo 2 vivos) que vagam e perseguem quem chega a 3 casas */
  {id:'cemiterio',name:'Cemitério',tag:'Mortos',risk:true,mech:'Duas criptas no meio da arena soltam esqueletos de tempo em tempo. Eles vagam a esmo e, se alguém chegar a 3 casas, perseguem devagar. Encostou, foi eliminado. Bombas desmancham os esqueletos.',facts:['No máximo 2 esqueletos ao mesmo tempo','A porta da cripta brilha antes de sair um','Perseguem quem chega a 3 casas','Explosão desmancha o esqueleto'],floor:['#34482f','#2a3c26','#46603e'],hard:['#a3a8b2','#737985','#454a54'],soft:['#8a5a32','#5e3a1e','#2e1a0c'],style:'cova',crypts:[[6,4],[8,8]]}
];
const SPAWNS=[[1,1],[13,11],[13,1],[1,11]];
/* Cores de time: cada vaga pode escolher uma; quem fica sem cor joga por si */
const TEAMS=[{name:'Vermelho',col:'#ff5b69'},{name:'Azul',col:'#4aa8ff'},{name:'Verde',col:'#72dd8f'}];
const mates=(a,b)=>!!a&&!!b&&a!==b&&a.team!=null&&a.team===b.team;
/* Emotes: balão sobre a cabeça por 2,2 s (8 opções, desenhadas em pixel art) */
const EMOTES=['Risada','GG','Joinha','Coração','Surpresa','Bravo','Choro','Dúvida'];
/* Rastros de passos (cosmético): partículas que ficam para trás quando o boneco anda */
const TRAILS={
  none:{name:'Nenhum',price:0},poeira:{name:'Poeira',price:150},estrelas:{name:'Estrelas',price:500},
  bolhas:{name:'Bolhas',price:500},coracoes:{name:'Corações',price:600},fogo:{name:'Fogo',price:700},
  arcoiris:{name:'Arco-íris',price:1500,tok:8},
};
const TRAIL_IDS=Object.keys(TRAILS);
const SLOT_COL=['#ffd23f','#38e1d6','#ff6fd1','#72dd8f'],CPU_COL='#a898c4';
const DIRV={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const DIRS=[[0,-1,'up'],[0,1,'down'],[-1,0,'left'],[1,0,'right']];
const DIR_IDS=['up','down','left','right'];
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const cleanName=(v,d)=>{const s=typeof v==='string'?v.replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,12):'';return s||d;};
