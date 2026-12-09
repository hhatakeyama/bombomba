# BomBomBa

> Nome atual do jogo, adotado em 29/10/2026. O nome anterior era "Estopim". Ele ainda aparece na chave antiga do save, que é migrada automaticamente. Uma busca por "BomBomBa" não achou jogo com esse nome exato. Há nomes parecidos (Bombombo, Bomb Ba), então vale checar a marca antes de lançar comercialmente.

Arena de bombas em pixel art para até 4 jogadores. O jogo é JavaScript puro em `<canvas>`, com canvas de 240×208 (grade de 15×13 casas, tiles de 16 px). O código fica num projeto Vite; a estrutura e os comandos estão no `README.md` da raiz. O mesmo jogo roda em dois lugares:
- **Dentro do Claude** (artifact): é gerado com `npm run build:artifact`, um arquivo único. O online usa o recurso `room` dos Artifacts.
- **No site próprio** (Vercel, https://bombomba.vercel.app): é gerado com `npm run build`. O online usa o Firebase Realtime Database ou o Supabase Realtime. Ver a seção "Site e servidores de salas".

## Identidade e logo
- Título da página e do menu: **BomBomBa**.
- **Logo** no menu (`.brand`): imagem em pixel art com explosão, bombas, "BomBomBa" e "ARENA DE BOMBAS", enviada pelo dono do jogo em 29/10.
  - Fica em `src/assets/logo.webp` (1100×523, ~140 KB).
  - O fundo azul-escuro original já foi removido: as bordas somem aos poucos, e as partes sólidas ficam opacas sobre a cor do jogo (`--bg`, `#15111d`). Assim não aparece retângulo de outra cor.
  - Para trocar o logo, use uma imagem sem fundo ou com o fundo na cor `#15111d`.
  - Animação em CSS: pulsa de leve a cada 1,6 s (`logoPulse`). Com "reduzir movimento" ligado no sistema, fica parado.
- **Fundo ilustrado**: colagem em pixel art das arenas (grama, gelo, cristais, doces, deserto, fábrica, lava e mina), enviada pelo dono do jogo em 29/10.
  - Fica atrás de todas as telas e em volta da arena, coberta por 84% da cor de fundo (`--bg`) para não competir com o jogo.
  - Arquivo `src/assets/bg.webp` (1200×896, ~105 KB), usado pela variável de CSS `--bgart` em `src/styles/game.css`.
  - Telas que já escurecem a partida (pausa e resultado, `.scr.dim`) mantêm o fundo semitransparente.
- **Tela inicial**: logo, botões e o placar de vitórias e partidas.

## Interface (identidade visual)
Desde 29/10 toda a interface segue o logo: fogo amarelo→laranja→vermelho, contorno preto grosso, degrau de sombra e a noite roxa do fundo. Tudo é CSS (sem imagens extras), com as variáveis em `:root`:

| Variável | Uso |
|---|---|
| `--fire` | degradê de fogo (`#fff27a` → `#ffd23f` → `#ffa62b` → `#ff6a1f`): botão principal, opção escolhida, barras de progresso |
| `--fire-ink`, `--fire-hi`, `--fire-lo` | texto escuro sobre o fogo (contraste alto) e as luzes de cima e de baixo do botão |
| `--night` | degradê roxo dos botões secundários |
| `--surface` | degradê dos painéis |
| `--px`, `--px2` | contorno preto de 3 px e 2 px com cantos recortados (pixel), feito com sombras |

- **Botões** (`.btn`):
  - Contorno preto com cantos em pixel e degrau de sombra embaixo; o botão afunda 4 px ao apertar.
  - Luz em cima e sombra embaixo por dentro.
  - O principal (`.btn.hot`: JOGAR, COMEÇAR, CONTINUAR, CONFIRMAR, preços) é de fogo com texto escuro. Os outros são roxos com texto claro e sombra preta.
  - Desativado fica cinza e escuro. Com mouse, passar por cima clareia.
- **Botões pequenos** (`.mini`, ícones do HUD, teclas da tela Controles, setas da arena, emotes): o mesmo desenho em tamanho menor. Destacado (controle ou tecla esperando) fica de fogo.
- **Seletores** (`.seg`, também as abas): trilho escuro afundado. A opção escolhida vira um bloco de fogo; as outras ficam em texto apagado.
- **Painéis** (cartões, linhas de ajuste, vagas, grades, resultado, HUD): contorno preto e borda interna roxa, como o contorno das letras do logo.
  - **Escolhido** (personagem, visual, rastro, arena, vencedor no resultado) ganha anel amarelo por dentro e laranja por fora.
  - A sua vaga na sala fica com borda amarela.
- **Títulos** (`h2`, título do resultado, código da sala, nome na escolha de personagem): letreiro com o degradê do logo, contorno marrom e degrau preto. **Seções** (`h3`): laranja, com um quadradinho de pavio aceso antes.
- **Deslizantes**: trilho escuro com a parte preenchida em fogo (`--p`, atualizado por `fillRange`) e uma bombinha roxa como botão.
- **Arena**: moldura preta, laranja e amarela em volta do mapa. `fit` deixa 12 px de folga de cada lado para ela.
- **Toque**: BOMBA é uma esfera de fogo; HAB., AÇÃO e DETONAR são bombas roxas com brilho; o analógico tem o centro em fogo.
- Telas de menu opacas escondem a partida que fica atrás (`body.menu`). Pausa e resultado (`.scr.dim`) deixam a partida aparecer escurecida.
- **Partida bloqueada atrás das telas** (correção de 30/10: em alguns celulares dava para tocar no botão de pausa por trás do resultado):
  - Pausa e resultado são `position: fixed` cobrindo a janela inteira, inclusive margens e áreas seguras (z-index 30).
  - Com qualquer tela aberta, HUD, arena, mensagens, barra de habilidade, botões de toque e analógico ficam `inert` (`GAME_PARTS` em `show`): não recebem toque, clique nem foco.
  - A confirmação (`#modal`, z-index 40) e os avisos (`#toast`, 50) também são fixos, sempre por cima.
- Contraste: texto claro `--ink` sobre os painéis escuros e texto escuro sobre o fogo. O texto secundário (`--muted`) foi clareado para `#b9acd9`.

## Modos de jogo
| Modo | Quem joga | Observações |
|---|---|---|
| Solo | Você + até 3 CPUs | Sala igual à do Local e do online: sua vaga (todos os controles comandam você) e 3 vagas que alternam entre CPU e fechada |
| Local | Até 4 pessoas no mesmo aparelho | Cada vaga escolhe: Teclado 1, Teclado 2, Controle 1–4, Toque, CPU ou Fechada. Um dispositivo só pode estar em uma vaga. Mínimo de 2 participantes e pelo menos 1 pessoa |
| Online | Até 4 pessoas, cada uma no seu aparelho | Sala com código de 5 caracteres. Vagas vazias podem virar CPU |

- Personagens e visuais de pessoas: só os que o dono do aparelho já liberou. No Local, cada vaga de pessoa tem botão VISUAL para trocar entre os visuais liberados. CPUs usam qualquer personagem, sempre com o visual Original.
- CPUs novas na sala online pegam um personagem que ainda não está em uso.

## Times
Não há modo de times em Ajustes (removido em 30/10). **Toda partida começa com cada um por si.** Cada vaga pode escolher a cor de um time na **bandeira** da vaga: sem time (bandeira listrada) → Vermelho → Azul → Verde → sem time. Quem escolhe a mesma cor joga junto.

- **Cores dos times** (`TEAMS`): Vermelho `#ff5b69`, Azul `#4aa8ff`, Verde `#72dd8f`. O boneco, a setinha sobre a cabeça (também nas CPUs), o selo da vaga e a borda da ficha no HUD usam a cor do time.
- **Quem escolhe**:
  - No Solo e no Local, cada vaga tem a sua bandeira.
  - No online, cada pessoa troca a própria cor: o anfitrião na vaga dele, o convidado pela presença (campo `tm`, de −1 a 2, validado). O anfitrião troca a cor das CPUs.
- **Lados da partida**: cada time conta como um lado, e cada jogador sem cor também (`teamsOk`, igual ao `sides` do núcleo). Se todos ficarem na mesma cor, COMEÇAR fica desativado com o aviso "Todos estão no mesmo time".
- **Regras**:
  - Chama de companheiro de time não elimina. A própria bomba ainda elimina.
  - Eliminar companheiro não conta, e a bomba de fantasma não traz ninguém de volta eliminando companheiro.
  - A partida acaba quando sobra um só time vivo (`sides`). Na morte súbita, o empate também conta times.
- **Vitória**: vencem todos do time de quem sobrou, inclusive os já eliminados. Todos ganham ★ e o bônus de vitória.
  - O resultado mostra VITÓRIA ou DERROTA para quem joga no aparelho, com "Time Azul venceu." embaixo. No Local, mostra "TIME AZUL VENCEU".
  - No online, o time vencedor vai no resultado (`wt`).
- CPUs não miram em companheiros (ameaças, caça, Choque do Pulsar, Empurrão do Marrão e fantasmas).

## Emotes
- **Como abrir**: o botão de carinha no HUD (`#btnEmote`), a tecla **Emotes** ou o SELECT do controle abrem a lista sobre a arena (`#emoPick`).
  - A tecla é configurável em Controles. Padrão: T no Teclado 1 e O no Teclado 2.
  - São 8 emotes em pixel art (`EMOTES`, `EMO_IMG`): Risada, GG, Joinha, Coração, Surpresa, Bravo, Choro e Dúvida.
- **Escolher**: no teclado, com a lista aberta, 1 a 8 escolhem. No controle, o direcional move o destaque (`EMO.hl`), A manda e B ou SELECT fecham. Enquanto a lista está aberta, o boneco daquele controle fica parado.
- O emote aparece num balão sobre a cabeça por 2,2 s. Entre um emote e outro há espera de 1,5 s (`emCd`).
- Fantasmas também podem mandar. Quem está invisível (Sombra, Miragem) não mostra o balão para os outros.
- CPUs às vezes mandam um emote quando eliminam alguém.
- **Online**: o convidado manda `em: [contador, id]` na entrada. O anfitrião aplica quando o contador muda e devolve o emote no estado (posições 32 e 33 de cada jogador). O convidado vê o próprio emote na hora.
- O emote sai no boneco de quem abriu a lista (`EMO.dev`, `emoPlayer`): no Local, o da vaga daquele teclado, controle ou toque; no Solo e no online, o seu.
- Os emotes ficam com fundo branco fora do balão (lista, botão do HUD e resultado), para os escuros, como Dúvida, aparecerem.
- **Na tela de resultado**: uma barra com os 8 emotes fica logo abaixo da classificação (`#resEmo`). O emote aparece por 2,6 s na própria linha de quem mandou, depois do nome (`.remo`), sem cobrir a tela. Espera de 1,5 s por linha.
- **Nas salas** (Solo, Local e online): a mesma barra fica embaixo das vagas (`#locEmo`, `#lobEmo`).
  - O emote aparece no meio da altura da vaga, logo depois do nome de quem mandou (`.who` em linha: texto e emote).
  - No online, passa pela presença (`rx`), como no resultado.
  - O estado fica em `ROWEMO` e é redesenhado (`paintEmotes`) sempre que a sala muda. Assim o emote não some quando alguém entra ou troca de personagem.
  - Toque ou clique na barra manda pelo seu boneco.
  - No teclado, 1 a 8 mandam. No Local, apertar antes a tecla de Emotes de um teclado faz os números valerem para a vaga dele.
  - No controle, SELECT seleciona a barra, o direcional move, A manda e B solta.
- **Online, no resultado e nas salas**:
  - Cada pessoa publica `rx: [contador, id]` na própria presença (`resultEmote`), e todos leem a dos outros (`resultEmotesTick`).
  - A linha de cada pessoa é achada pelo id dela (`pe` de cada linha do resultado; a linha do anfitrião leva o id dele).
  - Emotes publicados antes do resultado não se repetem (`RES.seen`). O `rx` é validado (inteiros, emote de 0 a 7).
  - O convidado só remonta o resultado quando chega uma partida nova (`R.m`), não a cada mudança na presença do anfitrião.

## Rastros de passos
Cosmético comprável (`TRAILS`): partículas que ficam no chão quando o boneco anda e somem em 1 s.

| Rastro | Preço |
|---|---|
| Nenhum | grátis |
| Poeira | 150 |
| Estrelas | 500 |
| Bolhas | 500 |
| Corações | 600 |
| Fogo | 700 |
| Arco-íris | 1.500 ou 8 tokens |

- Escolhido na aba RASTRO da tela de personagem ou na aba RASTROS da loja. Fica em `save.trail`; os comprados, em `save.trails`. No Local, cada vaga de pessoa guarda o seu.
- CPUs não têm rastro. O rastro não aparece em quem está pulando, é fantasma ou está invisível para quem olha.
- As partículas são criadas em cada aparelho a partir do movimento visto (`updateDust`). Pela rede vai só o rastro de cada jogador (posição 8 das informações `I`).

## Ajustes da partida
Tela em abas: CPU, ITENS, ARENAS e PARTIDA (Segunda chance e Tremer a tela).
- **Onde abre**:
  - botão AJUSTES DA PARTIDA, na tela de modo;
  - AJUSTAR, na sala do Solo e do Local;
  - AJUSTAR, na sala online (só o anfitrião). Os convidados veem um resumo, por exemplo "CPU Médio · 35 itens".
- Fica salva no aparelho.

- **Dificuldade da CPU** (`CPU_LEVELS`, padrão Médio). Vale para todas as CPUs da partida. Cada nível muda vários comportamentos de uma vez:

  | Campo | O que faz | Fácil | Médio | Difícil |
  |---|---|---|---|---|
  | `think` | atraso para reagir a perigo novo e para decidir pôr bomba (sorteado entre 0,6× e 1,4×) | 0,7 s | 0,35 s | 0 |
  | `speed` | velocidade em relação a um jogador com os mesmos itens | 72% | 86% | 100% |
  | `aware` | quantos segundos antes da explosão a CPU enxerga uma bomba (ela pode andar para a linha de uma bomba que ainda "não viu") | 1,3 s | 1,8 s | sempre |
  | `panic` | chance de, ao fugir, ir para uma casa vizinha qualquer em vez da rota segura | 20% | 8% | 0 |
  | `hunt` | chance de, a cada 2 s, decidir caçar jogadores (senão só quebra blocos) | 20% | 60% | 100% |
  | `safe` | chance de conferir a rota de fuga antes de pôr bomba (sem conferir, pode se prender) | 88% | 95% | 100% |
  | `ab` | chance de usar a habilidade quando daria (também vale para Soco e Sopro) | 30% | 65% | 100% |
  | `items` | chance de ir buscar itens | 40% | 75% | 100% |
  | `gap` | pausa extra entre uma bomba e outra | 1,4 s | 0,6 s | 0 |
  | `chase` | até quantas casas procura alvos | 6 | 10 | 14 |

  - Medido em simulação (36 partidas por grupo, mesmo personagem):
    - 1 Difícil contra 3 Fácil vence 97% das partidas;
    - 1 Médio contra 3 Fácil, 72%;
    - 1 Difícil contra 3 Médio, 61%.
    - Sem diferença entre os níveis, cada um venceria 25%.
  - Fantasmas da CPU (segunda chance) também esperam mais entre arremessos no Fácil e no Médio, e no Fácil às vezes erram a distância.
- Cada linha de ajuste tem o texto sempre à esquerda e a ação (seletor, deslizante) sempre à direita, também no celular (`.setrow` em grade de 2 colunas).
- **Segunda chance** (SIM/NÃO, padrão SIM): ver "Segunda chance" em Regras. É uma regra da partida: no online vale a do anfitrião.
- **Tremer a tela** (SIM/NÃO): liga ou desliga o tremor das explosões. Vale só para o aparelho (`save.shake`).
- **Arenas no sorteio**: grade com as 18 arenas. Tocar liga ou desliga cada uma no card Aleatório (`save.mapsOn`). Pelo menos uma fica sempre ligada.
- **Itens escondidos nos blocos**: quantos de cada item aparecem por partida, com − e +.
  - Cada item tem um limite (`max` em `ITEMS`), e a soma não passa de 60 (`ITEMS_TOTAL_MAX`).
  - PADRÃO volta aos valores `def`; NENHUM zera tudo.
  - Se o mapa tiver menos blocos quebráveis que itens, entram só os que couberem.

## Online
- **Quem pode entrar (dentro do Claude)**: só contas que a plataforma admite na sala, ou seja, membros da organização dona do jogo. Testado: convidar outra conta pessoal pelo Compartilhar **não** libera as salas para ela. Para online aberto, use a versão do site.
- **Quem pode entrar (site)**: qualquer pessoa com o link do site e o código da sala.
- **Quando o online não libera**: o botão ONLINE continua clicável. A tela Online mostra o motivo com o passo a passo e um botão TENTAR DE NOVO.
  - No site, o motivo é `server`: servidor de salas indisponível ou chaves não configuradas.
  - No Claude, o jogo pede `claude.use('room')` e, se vier `null`, consulta `permissions.state('room')`:
    - `noclaude`: o jogo foi aberto fora do Claude (também acontece no `npm run dev`, que não tem `/api/config`);
    - `denied`: a permissão foi recusada (aparece ABRIR PERMISSÕES, que chama `permissions.manage()`);
    - `unavailable`: a conta não tem acesso.
- **Criar sala**: gera um código de 5 caracteres (letras sem I, L e O; números sem 0 e 1) e entra na sala `bombomba-<código>`. Se já houver anfitrião com esse código, gera outro. Se a conexão falhar, tenta de novo, até 3 códigos.
- **Entrar**:
  - Até 3 tentativas de conexão ("Conexão lenta, tentando de novo…").
  - Depois, procura o anfitrião por até 15 s, reenviando a presença a cada 2 s.
  - Durante a busca, `NET.joining` impede o laço de rede de concluir "quem criou a sala saiu".
  - Se não achar, a mensagem diz o motivo provável.
- **Rede em segundo plano**: o navegador para de desenhar quadros com a página atrás, e o celular pode cortar a conexão.
  - A rede roda também num relógio próprio de 250 ms (`netTick`).
  - Ao voltar para a frente, o anfitrião reanuncia a sala e o convidado reenvia a presença.
  - Limite: com o jogo do anfitrião em segundo plano no meio da partida, a simulação pausa até ele voltar.
- **Movimento do convidado sem atraso** (previsão no cliente):
  - O convidado move o próprio boneco na hora (`predictMe`), com as mesmas regras de colisão, andares, gelo e Avesso. Ele envia a posição prevista junto da entrada, no máximo 20 vezes por segundo. Botões vão na hora.
  - O anfitrião aceita essa posição quando é plausível (`netPos`): mesmo piso, dentro da arena, casa andável e perto da posição atual.
  - Se a posição oficial divergir demais (teleporte, Arrancada, pulo, morte, troca de piso), o convidado volta para ela.
  - Parado por mais de 0,5 s, o convidado converge suavemente para a posição oficial.
  - O resto (outros jogadores, bombas, explosões) ainda chega com o atraso da rede.
- **Identidade na sala**: no Claude, `isMe` vale para qualquer aba ou aparelho da mesma conta. Por isso "eu" é só `isMe && sameTab`.
- **Presença do anfitrião**: na sala de espera, é reenviada a cada 2 s. Leva a arena, as vagas (com o time de cada uma), a dificuldade da CPU e o total de itens.
- **Vagas** (definidas pelo anfitrião):
  - P1 é sempre o anfitrião. P2–P4 alternam entre Aberta, CPU e Fechada.
  - "Preencher vagas com CPU" transforma todas as abertas em CPU.
  - Convidados ocupam vagas abertas na ordem de chegada. Sem vaga aberta, substituem uma CPU. Se não houver vaga, o convidado assiste.
- **Vitórias na sala**: o anfitrião conta as vitórias de cada participante enquanto a sala existir.
  - Chave: `h` para o anfitrião, o identificador do convidado ou `c<vaga>` para CPU.
  - Aparecem na sala de espera (★ N vitórias), nas fichas do HUD e no resultado. Somem quando a sala fecha.
- **Arena e ajustes**: só o anfitrião escolhe.
  - Cada pessoa troca o próprio personagem na sala (◀ ▶) ou abre o cabide (personagem, visual e rastro), que é a mesma tela de escolha do Solo.
  - Lá escolhe personagem e visual: só os liberados; os bloqueados mostram preço e botão de compra.
  - CONFIRMAR volta para a sala e já avisa os outros.
- **Arquitetura**: o aparelho do anfitrião roda a simulação inteira, igual ao Solo.
  - A rede é uma "sala" com a interface `join(nome) → {peers(), presence(patch), onPeers(fn), connected(), leave()}`. No Claude é o `room` da plataforma; no site, os adaptadores `public/net-firebase.js` e `public/net-supabase.js` imitam a mesma interface.
  - Cada participante publica o próprio estado absoluto (presença), que substitui o anterior.
  - O anfitrião envia o estado da partida 20 vezes por segundo no Claude e cerca de 15 no site (`rateMs: 66`), sempre com menos de 4 KiB.
    - Grades do térreo vão em `g`, `fl` e `pu`. No Sobrado, o andar de cima vai em `g1`, e `f1`/`p1` só quando há chamas ou itens nele. Medido: até ~2,3 KB no Sobrado e ~1,7 KB nos outros mapas.
    - Cada jogador leva o piso, a contagem de itens pegos (um caractere base 36 por item), os segundos restantes de Sombra, Breu e Avesso, e se tem Detonador. Bombas e efeitos levam o piso.
  - Cada convidado envia a própria entrada `{d, b, bp, bx, by, ab, ac, rm, q, gn, x, y, z, f}`:
    - `d`: direção;
    - `b`: bomba segurada;
    - `bp`, `bx`, `by`: contador de apertos de BOMBA e a casa do último aperto;
    - `ab`, `ac`, `rm`: contadores de habilidade, ação e detonar;
    - `q`: número do envio;
    - `gn`: distância da mira de fantasma;
    - `x`, `y`, `z`, `f`: posição, piso e direção previstos.
- **Contra atraso e teletransporte** (versão de 29/10):
  - **Relógio do anfitrião**: cada estado leva `ht` (ms desde o começo da partida). O convidado usa o menor atraso visto nos últimos ~60 estados como referência, estimando o intervalo entre estados e a variação da rede (jitter).
  - **Interpolação dos outros jogadores**: o convidado desenha os outros um pouco no passado (`NET.idelay`, de 60 a 320 ms, calculado do intervalo e do jitter), interpolando entre dois estados. Se passar do último estado, continua no mesmo ritmo por até 120 ms. Rajadas e buracos da rede não fazem mais ninguém pular.
  - **Confirmação (ack)**:
    - Cada envio com posição ganha um número `q`. O anfitrião devolve no estado o último `q` que o boneco alcançou.
    - O convidado guarda o histórico das posições enviadas. Ele compara a posição oficial com o caminho enviado a partir daquele envio, no ponto mais próximo do caminho, porque o anfitrião pode estar alcançando (`reconcile`).
    - Só corrige se a diferença passar de 0,6 casa por 3 estados seguidos, deslocando pelo erro em vez de voltar no tempo. Diferença acima de 4 casas volta direto para a posição oficial.
  - **Rede de segurança**: diferença grande que dura mais de 0,6 s também volta para a posição oficial.
  - **Tolerância do anfitrião**: aceita posições a até 4 casas e alcança a até 2,2× a velocidade do boneco.
  - **Bomba do convidado**:
    - Cada aperto de BOMBA soma 1 num contador (`bp`). O anfitrião coloca uma bomba a cada mudança do contador, então um toque rápido entre dois envios da rede não se perde.
    - O convidado manda a casa onde estava ao apertar (`bx`, `by`). O anfitrião usa essa casa se for a mesma do boneco ou uma vizinha (e passável), para a bomba não cair uma casa atrás por causa do atraso.
    - **Bomba prevista**: o convidado vê a bomba na hora, mas só se o anfitrião também for aceitar. Para isso, ele precisa estar vivo, sem tontura e sem carregar bomba, com a casa livre e com menos bombas na arena (contando as previstas) que o seu limite. O estado da partida informa o dono de cada bomba.
    - A prevista usa o visual da Onda quando o jogador tem Onda e é trocada pela bomba real quando ela chega. Se não chegar em 1,4 s, some.
- **Nome na sala**:
  - A tela Online mostra o campo "Seu nome na sala" com a carinha do personagem.
  - O nome aceita até 12 caracteres: letras, números, espaço e `._-` (`cleanName`). Vale ao criar ou entrar.
  - Dentro da sala, o **lápis** na própria vaga abre uma janela para trocar o nome. O anfitrião republica a sala, e o convidado manda o novo `nick` na presença.
- **Chat da sala** (`#lobChat`, aberto pelo botão CHAT, embaixo das vagas): registro das últimas 40 mensagens e campo com ENVIAR (ou Enter).
  - Cada pessoa publica as suas últimas 4 mensagens na presença (`chat: [[n, texto], ...]`, com `n` crescente).
  - Todos leem as dos outros e guardam o último `n` visto de cada um (`CHAT.seen`). Assim nada aparece repetido, e quem entra depois ainda vê as últimas mensagens de cada um.
  - **Segurança**:
    - o texto é limpo dos dois lados (`cleanChat`): só letras, números, pontuação, símbolos e emoji, espaços juntados, até 80 caracteres;
    - vai para a tela só com `textContent` (HTML aparece como texto);
    - cada pessoa manda no máximo uma mensagem a cada 1,2 s;
    - nome e cor de quem mandou vêm da vaga dela na sala.
  - O chat é zerado ao criar, entrar ou sair de uma sala. Mensagens que chegam durante a partida ficam no registro e aparecem ao voltar para a sala.
- **Saídas**: se um convidado sai no meio da partida, uma CPU assume o boneco (aviso na linha de mensagens). Se o anfitrião sai, os convidados recebem "Quem criou a sala saiu" e voltam à tela Online.
- **Pulo no online** (Mola e trampolim):
  - O estado de cada jogador leva o pulo completo: casa de destino, duração, altura e tempo já passado (posição 28).
  - O convidado anima o arco inteiro no próprio aparelho, do ponto em que o boneco está até a casa de destino, em vez de seguir as posições que chegam aos trancos.
  - O próprio convidado começa o pulo na hora em que aperta AÇÃO (com Mola) ou para no centro do trampolim, com as mesmas regras do anfitrião (`jumpTarget`, `trampTarget`). Durante o pulo, não envia posição.
  - Se o anfitrião calcular outro destino, o convidado faz um segundo arco curto até lá.
- **Pausa online**: abre o menu, mas a partida continua.
- **Botões de fim de partida e pausa** (iguais em todos os modos):
  - **Resultado**: três botões do mesmo tamanho, lado a lado.
    - **CONTINUAR**: nova partida com as mesmas configurações.
      - No Solo e no Local, joga o mesmo grupo; com arena Aleatório, sorteia outra.
      - No online, o anfitrião começa outra partida na mesma sala na hora. Se não houver jogadores suficientes, volta para a sala.
    - **SALA**: volta para a escolha de personagens.
      - No Solo, abre a escolha de personagem e visual e dali segue para a arena.
      - No Local, abre a sala local.
      - No online (anfitrião), todos voltam para a sala e abre a escolha do anfitrião.
    - **SAIR**: volta para o menu inicial depois de uma confirmação ("Sair para o menu?", com CANCELAR e SAIR). No online, sair fecha a sala (anfitrião) ou deixa a sala (convidado).
    - Convidados online veem só SAIR e o aviso de que o anfitrião vai começar outra partida.
  - **Pausa**: CONTINUAR (volta ao jogo), SALA (igual ao resultado; escondido para convidados), CONTROLES e SAIR (com a mesma confirmação).

## Site e servidores de salas
A Vercel publica o `dist/` (gerado por `npm run build`) e as funções de `api/`. As salas passam por um serviço de tempo real porque a Vercel não mantém as conexões abertas que uma sala de jogo precisa. A configuração passo a passo está no `README.md`.

- **Serviço de salas**: Firebase e Supabase, cada um com seu adaptador em `public/`. Os dois imitam a interface de sala do Claude. A variável `NET_PROVIDER` define o padrão do site (`firebase` se não for definida).
  - Com os dois configurados, cada jogador escolhe em **Opções → Servidor online** (`save.server`):
    - **Automático** (padrão): ao entrar no online, mede o tempo de resposta dos dois e usa o mais rápido.
    - **Firebase** ou **Supabase**.
  - A tela mostra o tempo de cada um, qual é o mais rápido e qual está em uso. O tempo é o melhor de 3 pedidos HTTP, refeito a cada minuto ou em MEDIR DE NOVO.
  - Trocar não recarrega a página. Dentro de uma sala, a troca vale depois de sair.
  - **Entrar numa sala** procura o código nos dois servidores ao mesmo tempo e fica no primeiro onde o anfitrião aparece. Então anfitrião e convidados podem ter escolhido servidores diferentes. A sala mostra "Servidor: Firebase" ou "Servidor: Supabase" abaixo do título.
  - Com só um configurado, a escolha não aparece. Dentro do Claude, a tela de Opções explica que o online usa as salas do próprio Claude.
- `index.html`: no `<head>`, carrega `/api/config` e depois `/net-loader.js`. O `build:artifact` tira essas duas linhas.
- `public/intro.mp3`: música da tela inicial (~1,7 MB). O jogo baixa com `fetch` só quando o som é liberado.
- `public/net-loader.js`: expõe `window.BOMBOMBA_SERVERS = {def, list, load(p), ping(p), up(p)}`.
  - `load` carrega sob demanda a biblioteca com versão fixa (Firebase 10.12.2 pelo gstatic; supabase-js 2.45.4 pelo jsDelivr) e o adaptador, que se registra em `window.BOMBOMBA_NETS[p]`. Não baixa de novo o que já estiver carregado.
  - `ping` mede o tempo de resposta sem carregar biblioteca (Firebase: `/.json?shallow=true`; Supabase: `/auth/v1/health`).
  - Sem `BOMBOMBA_SERVERS`, o jogo usa o `room` do Claude.
  - **Servidor fora do ar**: a medição só aceita resposta HTTP de sucesso.
    - O primeiro erro, resposta 5xx ou demora acima de 4 s marca o servidor como fora do ar por 60 s (`up(p)` falso).
    - Nesse tempo ele não é medido de novo, o Automático usa o outro, e Opções mostra "fora do ar agora".
    - Medições recentes (30 s) são reaproveitadas, e MEDIR DE NOVO força uma nova.
    - Para entrar numa sala, o jogo continua procurando o código nos dois servidores.
- `api/config.js`: entrega `window.BOMBOMBA_CONFIG = {provider, firebase:{apiKey, authDomain, databaseURL, projectId, appId}, supabase:{url, key}}`, lido das variáveis de ambiente e validado por formato. Um valor fora do formato vai vazio. Nunca usar a `service_role` do Supabase nem credenciais de administrador do Firebase.
- `api/keepalive.js` + `crons` em `vercel.json`: a Vercel chama a rota uma vez por dia (15:17 UTC), e ela executa a função `public.keepalive()` (só `select 1`) no Supabase. Assim o projeto gratuito não é pausado por pouca atividade. Só responde com o `CRON_SECRET`, que a Vercel envia sozinha nas chamadas agendadas.
- **Logs do Supabase em 30/10**: o projeto foi pausado às 00:40 UTC e voltou às 02:33–02:37 UTC, com a restauração do backup.
  - Nesse intervalo, todos os pedidos receberam 521, incluindo 6 medições do jogo vindas de um Android.
  - O reinício gerou `57P01`, `57P03`, `realtime.subscription does not exist` e `Connection reset by peer`.
  - São mensagens do reinício do banco, não do código do jogo.
- `public/net-firebase.js` (Firebase Realtime Database):
  - Login anônimo sem persistência; o `uid` é o id do participante.
  - Estado de cada um em `rooms/<sala>/peers/<uid>` = `{p: JSON do estado inteiro, t: hora do servidor}`. As escritas vão direto, sem esperar confirmação (o banco mantém a ordem).
  - Quem está na sala vem dos eventos `child_added/changed/removed` do nó `peers`. A conexão vem de `.info/connected`. Ao conectar, o adaptador registra `onDisconnect().remove()`, então quem cai sai da sala sozinho.
  - Estados de outros só entram se forem JSON de objeto com até 8 KiB.
  - `database.rules.json`: leitura só para quem está logado e em salas `bombomba-` + 5 caracteres; escrita só no próprio nó, com `p` texto de até 8 KiB e `t` numérico; o resto do banco fechado.
  - **Região**: o Realtime Database não tem servidor na América do Sul (opções: us-central1, europe-west1, asia-southeast1). Para jogadores no Brasil, us-central1. O Supabase em São Paulo tende a ter menos atraso.
  - **Custos** (plano Spark, gratuito): 100 conexões simultâneas e 10 GB de download por mês. Uma partida de 4 baixa ~5 MB por minuto (~2.000 minutos por mês).
- `public/net-supabase.js` (Supabase Realtime):
  - Canal `bombomba:<sala>`. Quem está na sala vem da Presence.
  - O estado de cada um vai por Broadcast `st`, sempre o estado inteiro (limite de 8 KiB). Ele é reenviado:
    - a cada 1,5 s;
    - quando alguém entra;
    - quando chega a primeira mensagem de alguém novo;
    - quando o canal reconecta;
    - quando a página volta para a frente.
  - Cliente com `eventsPerSecond: 40`, `heartbeatIntervalMs: 15000` e `timeout: 10000`. Não precisa de tabelas, só Realtime com acesso público permitido. Região recomendada: South America (São Paulo).
- `vercel.json`: build (`npm run build` → `dist`), CSP, `nosniff`, `Referrer-Policy`, `Permissions-Policy` e `COOP`.
  - Scripts permitidos: do site, do jsDelivr, do gstatic e do Firebase.
  - Conexões permitidas: só com o site, o Supabase, o Firebase e o login do Google.
  - Frames permitidos: só do Firebase.
- Versões com o nome antigo do jogo não entram nas mesmas salas: todos precisam da versão atual.
- A Vercel Hobby é só para uso não comercial. Com venda real de moedas, é preciso o plano Pro.

## Regras
- Vence o último de pé. **A partida só termina com um vencedor** ou se o jogador sair pelo menu.
  - Quem é eliminado continua assistindo até o fim.
  - **Morte súbita**: o relógio conta 2:30. Ao zerar, a linha de mensagens avisa "MORTE SÚBITA!".
    - Blocos fixos caem um a um, a cada 0,28 s, em espiral das bordas para o centro, na mesma casa de todos os pisos.
    - Quem estiver na casa é esmagado. Bombas e itens ali somem. Buracos, rampas e escadas viram bloco.
  - Se todos morrerem juntos, aparece "EMPATE!" e começa uma nova rodada com a mesma configuração.
  - **Fim da morte súbita**: quando o último bloco cai e, 1 s depois, ainda há mais de um vivo (por exemplo, alguém no ar ou numa casa que não fecha), a partida termina **empatada**. A tela de resultado mostra EMPATE, sem vencedor e sem bônus de vitória. Assim nenhuma arena fica presa sem fim.
- **Nada cobre a arena durante a partida.** Só a contagem inicial (PRONTO? / VAI! / EMPATE!) aparece sobre o mapa, antes de o jogo começar.
  - Dicas de item, morte súbita, Breu, "você foi eliminado" e saídas de jogadores vão para a **linha de mensagens** logo abaixo da arena (até 3 linhas).
  - Os balões (`#toast`) só aparecem nas telas de menu.
- **Segunda chance** (ligada em Ajustes): 1 s depois de eliminado, o jogador vira **fantasma** na borda da arena (sobre as paredes externas), no ponto mais próximo de onde caiu.
  - O direcional anda pela borda (5 casas/s). Nos cantos, só vira se a direção apontar para o outro lado.
  - Segurar BOMBA mira: a distância vai e volta entre 1 casa e o limite (1 casa a cada 0,16 s), com mira tracejada na cor do jogador. Soltar arremessa na direção do centro. Cantos não arremessam.
  - **Distância máxima**: metade do mapa (`ghostMax`): até 6 casas na vertical e 7 na horizontal. As CPUs fantasmas só escolhem alvos ao alcance.
  - **Bomba de fantasma**: alcance 2, uma por vez, 1,2 s de recarga. Quica em blocos como um arremesso de Soco e deixa tonto quem acertar na cabeça.
  - **Volta**: se a bomba do fantasma eliminar alguém, o fantasma **volta no lugar dele**.
    - Ele volta com os valores iniciais (1 bomba, alcance 2, velocidade inicial, sem itens) e 1,5 s de proteção.
    - O eliminado vira fantasma, e os itens dele se espalham como espólio.
  - Quando a morte súbita começa, todos os fantasmas saem e só os vivos ficam até o fim.
  - **Sobrado**: o fantasma começa no piso em que caiu. AÇÃO troca o fantasma de andar, no mesmo ponto da borda (`ghostFloor`, espera de 0,4 s). CPUs fantasmas trocam de andar quando não há adversário no andar delas.
  - CPUs fantasmas vão até a casa da borda alinhada com um adversário e arremessam na distância certa (no Fácil, às vezes erram e esperam mais).
- **Indicador de jogador**: nos primeiros ~4 s de cada partida, uma etiqueta colorida com seta aparece sobre cada boneco: P1 amarelo, P2 ciano, P3 rosa, P4 verde, CPU lilás. Depois disso, pessoas mantêm uma setinha da sua cor.
- Bombas explodem em 2,6 s. Explosões encadeiam outras bombas e quebram blocos.
- **Itens nos blocos**: no começo da partida, a quantidade configurada em Ajustes é escondida em blocos quebráveis sorteados, de todos os pisos (`hideItems`). O item aparece quando a chama do bloco quebrado apaga.
- **Espólio**: quem é eliminado espalha todos os itens que pegou nas casas livres mais próximas (até 6 casas). Os itens voam até o lugar, aparecem depois de 0,4 s e ficam imunes a explosões por 1,3 s.
- **Atordoamento**:
  - Uma bomba arremessada (Soco ou Luva) que cai numa casa com alguém deixa a pessoa tonta por 1 s, com estrelinhas girando na cabeça. A bomba quica 1 casa para a frente.
  - Tonto não anda nem age e solta a bomba que estiver segurando.
  - O Choque do Pulsar deixa tonto por 1,5 s, e a queda do andar de cima por 0,6 s.
- **Bomba arremessada no fogo**: bomba que termina o voo numa casa ainda com chama estoura na hora. Vale para a bomba dos fantasmas, o Soco e a Luva.
- **Arremesso com volta**: bomba arremessada que passa da borda reaparece do lado oposto do mapa. Se cair em bloco, bomba ou pessoa, quica 1 casa por vez até achar chão livre. Se cair em buraco, some.
- **Bomba deslizando**: o Sopro da Brisa empurra a 1 casa a cada 0,06 s (`SLIDE_STEP`). O Chute anda na metade dessa velocidade, 1 casa a cada 0,12 s (`KICK_STEP`).

## Personagens (1 habilidade com recarga)
| Personagem | Habilidade | Efeito | Recarga | Preço |
|---|---|---|---|---|
| Faísca | Arrancada | Avança até 3 casas livres à frente (passa por cima de buracos) | 6 s | grátis |
| Rocha | Casca | Imune a explosões por 2,5 s (não protege de serra, buraco nem morte súbita) | 12 s | 800 moedas |
| Brisa | Sopro | Empurra bombas à frente até baterem (1 casa a cada 0,06 s) | 5 s | 1.200 moedas |
| Vulto | Névoa | Atravessa blocos quebráveis por 3 s | 12 s | 2.000 moedas |
| Pulsar | Choque | Raio em linha reta: o primeiro jogador em até 2 casas à frente fica tonto por 1,5 s. Para em blocos e desníveis | 9 s | 1.500 moedas |
| Marrão | Empurrão | Dá um tranco no jogador ou na bomba da casa logo à frente: o jogador vai até 2 casas para trás (para em bloco, bomba ou outro jogador); a bomba desliza exatamente 2 casas. Sem nada na frente, não gasta a recarga | 6 s | 1.500 moedas |
| Miragem | Sumiço | Fica invisível para os outros por 4 s (igual à Sombra) | 13 s | 6.000 moedas ou 25 tokens |
| Muralha | Barreira | Ergue um bloco quebrável na casa livre da frente (não em buraco, escada, trampolim, portal, item, bomba ou jogador). Sem casa livre, não gasta a recarga | 10 s | 1.200 moedas |
| Porter | Troca | Troca de lugar com o jogador mais próximo em linha reta nas 4 direções (a busca para no primeiro bloco ou parede). Sem ninguém na linha, não gasta a recarga | 12 s | 1.600 moedas |
| Eco | Eco | Coloca cópias da sua bomba (mesmo alcance e Onda) nas 2 casas à frente, parando no primeiro obstáculo. As cópias não ocupam vaga no limite de bombas (`copy`) | 10 s | 1.800 moedas |

## Itens
`def` é quantos ficam escondidos por padrão; `máx.` é o limite por item em Ajustes.

| Item | Efeito | def | máx. |
|---|---|---|---|
| Bomba extra | +1 bomba ao mesmo tempo (máx. 8) | 7 | 12 |
| Pavio longo | +1 de alcance (máx. 8) | 7 | 12 |
| Tênis | +velocidade (máx. 5,6 casas/s) | 4 | 8 |
| Onda | Bombas explodem em círculo de raio = alcance (máx. 5), em vez de cruz. O círculo respeita paredes e andares | 1 | 6 |
| Canhão | Bomba canhão (`p.pierce`, `b.pierce`): o fogo atravessa os blocos quebráveis e quebra todos até o fim do alcance, em cruz ou com a Onda. Ainda para em paredes, bombas e mudanças de andar. A bomba ganha um aro de aço no meio. A CPU calcula perigo e alvo com o fogo atravessando | 1 | 6 |
| Mola | AÇÃO pula 2 casas (ou 1) por cima de blocos, bombas e buracos. Invulnerável no ar. Recarga de 0,8 s | 2 | 6 |
| Soco | AÇÃO de frente para uma bomba a arremessa 2 casas, com volta pela borda | 2 | 6 |
| Chute | Andar contra uma bomba a chuta; ela desliza até bater. Cai se passar por buraco | 2 | 6 |
| Luva | Segurar BOMBA por 0,25 s levanta a bomba. A cada 2 s segurando, sobe de nível (força ×2, depois ×4). Soltar arremessa 3 casas | 1 | 6 |
| Detonador | Suas bombas novas só explodem quando você aperta DETONAR (a mais antiga primeiro) ou depois de 12 s (`REMOTE_MAX`). Bomba remota tem um ponto piscando | 1 | 6 |
| Breu | Todos os **outros** jogadores vivos ficam 10 s enxergando só um círculo de 4 casas em volta de si (`BLIND_R`); o resto da arena fica preto | 1 | 6 |
| Sombra | Você fica invisível para os outros por 10 s. Você se vê semitransparente | 1 | 6 |
| Lama (ruim) | −velocidade, nunca abaixo da inicial. Tira um Tênis da lista de itens pegos | 2 | 6 |
| Pavio molhado (ruim) | −1 de alcance, nunca abaixo do inicial (2). Tira um Pavio longo da lista de itens pegos | 2 | 6 |
| Escudo | Bolha em volta do boneco que aguenta uma explosão e some (dá 1 s de proteção ao estourar). Só cabe uma bolha por vez | 1 | 4 |
| Ímã de itens | Por 6 s (`PULL_T`), puxa para você os itens bons a até 3 casas; os ruins ficam no lugar | 1 | 4 |
| Avesso (ruim) | Inverte os controles de movimento de quem pega por 8 s | 1 | 6 |
| Trava (ruim) | Quem pega não consegue soltar bomba (nem cópias do Eco) por 5 s (`LOCK_T`) | 1 | 6 |

- **Itens ruins** (Lama, Pavio molhado, Avesso, Trava):
  - **No chão**: moldura vermelha piscando e um selo vermelho com seta para baixo no canto, para não serem confundidos com melhorias.
  - **Depois de pegos**: não entram na lista de itens (`p.got`) nem no inventário do HUD.
    - Lama e Pavio molhado só subtraem: tiram um Tênis ou um Pavio longo já pego, se houver. Assim o número no HUD e o espólio refletem o poder real.
    - O Avesso e a Trava aparecem como efeito com tempo (ícone + segundos), assim como o Ímã de itens.
- Itens especiais (todos menos Bomba extra, Pavio longo e Tênis) mostram uma dica na linha de mensagens na primeira vez que o jogador pega cada um (no Local, com a etiqueta P1–P4). Quem é atingido pelo Breu também recebe um aviso.
- O Breu só escurece a tela quando **todos** os que olham a tela estão com Breu. No Local, se um jogador do aparelho não está, a tela fica normal.
- Sombra: no Local, os jogadores do mesmo aparelho continuam se vendo (a tela é compartilhada).

## Mapas
| Mapa | Tipo | Mecânica |
|---|---|---|
| Pradaria | Clássico | Sem mecânica extra |
| Geleira | Gelo | Gelo no centro, +60% de velocidade |
| Cratera | Perigo | 4 fendas de lava piscam e explodem (alcance 2) a cada 7–10 s |
| Fábrica | Portais | 4 portais coloridos em 2 pares que trocam a cada 15 s (ver abaixo); 2 blocos fixos extras |
| Mirante | 2 andares | Platô alto (x 5–9, y 4–8) com 4 rampas |
| Aqueduto | 2 andares | Ponte alta (x 3–11, y 5–7) com rampas nas pontas e no meio |
| Serraria | Perigo | 3 serras em trilhos (2 horizontais, 1 vertical) vão e voltam. Eliminam quem encostam e detonam bombas |
| Confeitaria | Doce | Arena clássica: chão de glacê rosa com granulado, paredes de marshmallow tostado e biscoitos com gotas de chocolate como blocos quebráveis |
| Sobrado | 2 pisos | Térreo (porão com barris) e andar de cima (assoalho com caixas), com 6 buracos e 4 escadas |
| Abismo | Perigo | 13 buracos (bloco 3×3 no centro + 4 isolados). Quem pisa cai |
| Ímã | Ímãs | 5 ímãs fixos que puxam bombas (ver abaixo) |
| Correnteza | Ondas | Ondinhas que passam de tempo em tempo por 3 caminhos e empurram jogadores e bombas (ver abaixo) |
| Pula-Pula | Trampolins | 5 trampolins; dá para ficar em cima dos blocos quebráveis (ver abaixo) |
| Esteiras | Esteiras | Esteiras rolantes levam jogadores e bombas e invertem a cada 30 s (ver abaixo) |
| Colheita | Aberta | Nenhuma parede interna: só fardos de feno quebráveis (`open: true`). É a única arena onde dá para **andar na diagonal** (ver abaixo) |
| Naufrágio | Muda | Convés de navio pirata na 1ª metade; na metade do tempo o navio quebra e vira praia, com pedras em outros lugares (ver abaixo) |
| Horta | Brotos | Abóboras (blocos quebráveis) brotam do chão em casas sorteadas; quem estiver na casa sobe em cima (ver abaixo) |
| Cemitério | Mortos | Duas criptas perto do centro soltam esqueletos (no máximo 2 vivos) que vagam e perseguem quem chega a 3 casas; encostou, foi eliminado; bomba desmancha (ver abaixo) |

As arenas novas entram no fim da lista. Assim, o número da arena salvo (`save.map`) continua apontando para a mesma arena. Uma arena nova também entra em `LATE_MAPS`, para ficar ligada no sorteio de quem já tinha o jogo.

### Ímã
- 5 ímãs (`mags`):
  - em (3,3), virado para a direita;
  - em (11,3), virado para baixo;
  - em (11,9), virado para a esquerda;
  - em (3,9), virado para cima;
  - em (7,6), virado para cima.
- Os ímãs ocupam a casa como bloco fixo: não quebram e bloqueiam passagem e fogo. São desenhados na hora, porque giram.
- **Atração** (`magnets`): a cada quadro, cada ímã olha a linha à frente até o primeiro bloco. A primeira bomba nessa linha (que não esteja já deslizando nem colada no ímã) desliza até encostar nele, na velocidade do Chute. Partículas azuis mostram a linha de atração.
- **Fogo gira o ímã**: se alguma casa de uma explosão for vizinha do ímã, ele gira uma vez no sentido horário (cima → direita → baixo → esquerda), nunca na diagonal. Uma explosão em cadeia gira cada ímã só uma vez.
- No online, a direção de cada ímã vai no estado (`mg`).

### Correnteza
- Não há piso de água. São 3 **caminhos de onda** (`lanes`), sempre sem blocos quebráveis:
  - linha 3, da esquerda para a direita;
  - linha 9, da direita para a esquerda;
  - coluna 7, de cima para baixo.
- A cada 4,5 s (`WAVE_GAP`), cada caminho solta uma **ondinha de 1 casa**. Ela anda a 4,5 casas/s (`WAVE_SPEED`) e **some ao chegar no fim do mapa**. Os caminhos começam defasados. Meio segundo antes de uma onda nascer, ondulações piscam no começo do caminho.
- **Jogador**: a onda **nunca impede de andar**. Enquanto ela passa por cima de alguém (`waveOn`):
  - o boneco anda a 55% da velocidade (`WAVE_SLOW`, em `flowSlow`), em qualquer direção, então dá para atravessar a correnteza mais devagar;
  - se estiver parado ou andando ao longo do caminho, é levado junto a 2,4 casas/s (`WAVE_DRIFT`, em `flowStep`), respeitando blocos e bombas; andando para o lado, não é levado.
  - Como a onda é mais rápida que o boneco, ela passa em ~0,3 s, levando quem está parado por pouco mais de 1 casa.
- **Bomba**: parada no caminho, é empurrada uma casa por vez à frente da onda, enquanto a casa seguinte estiver livre.
- CPUs também ficam mais lentas e são levadas pela onda.
- **Online**: o estado leva as ondas (`wv`: caminho e posição) e o tempo até a próxima (`lt`).
  - O convidado continua movendo as ondas entre um estado e outro e aplica a lentidão e o arrasto no próprio boneco, na previsão.
  - O anfitrião não arrasta o convidado, para os dois não brigarem.

### Pula-Pula
- 5 trampolins (`tramps`) em (3,3), (11,3), (3,9), (11,9) e (7,6), sempre livres.
- **Jogador** (`trampJump`): parar no centro de um trampolim lança 3 casas na direção em que está virado, com salto alto e sem ser atingido no ar.
  - Se a casa de destino for uma parede, uma bomba ou ficar fora da arena, o salto encurta para 2 casas ou 1.
  - Pode cair em cima de **blocos quebráveis**, nunca em cima de paredes (fixas ou da borda).
- **Em cima dos blocos** (`onTop`): quem está em cima de um bloco quebrável anda por cima de outros blocos quebráveis ou desce para o chão.
  - Paredes continuam bloqueando.
  - Lá em cima o fogo não alcança, mas, se o bloco quebrável embaixo explodir, a pessoa cai no fogo.
  - Não dá para pôr bomba lá em cima. O boneco aparece 6 px mais alto.
- **Bomba**: chutada ou empurrada até um trampolim, ou caindo nele depois de um arremesso, salta 3 casas na mesma direção (com volta pela borda, como o Soco).
- CPUs conseguem descer dos blocos. Não usam trampolins de propósito.

### Colheita (movimento livre)
- Na Colheita (sem paredes internas), o boneco anda **livre**, sem se prender às linhas da grade (`moveOpen`), em uma direção ou na diagonal.
- **Diagonal**: segurando duas direções perpendiculares, anda a 1/√2 da velocidade em cada eixo. Vale para:
  - duas teclas;
  - o analógico de toque ou do controle inclinado, com o eixo menor acima de ~42% do maior;
  - o direcional do controle com duas setas.
- **Corpo**: um quadrado de 0,72 casa (`BODY_R`).
  - Não entra em casa bloqueada (fardo, bomba) nem corta quina, mas sempre pode sair de uma casa em que já está (a própria bomba).
  - Se a diagonal travar, desliza no eixo livre.
  - Andando reto rente a um bloco, escorrega para o lado livre (quina macia).
- **Online**: a segunda direção vai na entrada como `d2`, validada (precisa ser perpendicular a `d`). O convidado prevê o próprio movimento com a mesma regra.
- O Avesso inverte as duas direções. CPUs continuam andando pela grade.

### Naufrágio (o mapa muda na metade)
- **1ª metade: navio pirata** (`style: 'navio'`): convés de tábuas com pregos, barris com aros como paredes, caixotes como blocos quebráveis e o casco com amurada na borda (`t.edge`).
- **Aviso**: 6 s antes da metade do tempo (`SHIP_WARN`):
  - a linha de mensagens avisa "O navio vai quebrar!";
  - as casas onde vão surgir pedras piscam em vermelho com um X;
  - os barris que vão sumir racham (`drawShipWarn`).
- **Na metade (75 s, `SHIP_HALF`)** (`shipBreak`):
  - os barris somem, e 35% deles viram destroços quebráveis;
  - surgem 11 pedras nas posições de `alt.hardAt`;
  - o visual vira **praia** (`alt`): areia com espuma, pedras com musgo, castelos de areia como blocos quebráveis e mar com espuma na borda (`TILES_ALT`, fundo refeito com `bakeBg(..., alt)`);
  - tremor forte e som de explosão;
  - quem estiver numa casa que vira pedra vai para a casa livre mais próxima (`nearFree`). Bomba, item, item escondido e fogo nessas casas somem.
  - Na morte súbita, o mapa não muda mais.
- No online, o estado leva `al` (1 depois da troca). O convidado refaz o visual (`shipVisual`) e calcula o aviso pelo relógio da partida.

### Horta (blocos que brotam)
- A cada 3,5 s (`SPROUT_GAP`), 2 abóboras são sorteadas em casas livres (sem bomba, item ou fogo), até 70 blocos quebráveis na arena (`SPROUT_MAX`).
- **Aviso** de 1,2 s (`SPROUT_WARN`): a terra treme, racha e um broto cresce na casa (`drawSprouts`).
- **Ao brotar**, a abóbora sobe do chão em 0,35 s (`riseT`).
  - Quem estiver na casa fica **em cima** dela, como no Pula-Pula (`tops()`: Pula-Pula e Horta): anda por cima de outras abóboras ou desce para o chão.
  - O fogo não o alcança lá em cima, mas, se a abóbora explodir, ele cai no fogo.
  - Se uma bomba ou item ocupar a casa durante o aviso, ela não brota.
- 20% das abóboras novas escondem Bomba extra, Pavio longo ou Tênis. Na morte súbita, não brotam mais.
- **Visual** (`style: 'horta'`): terra com sulcos e brotinhos; mourões de cerca com arame como paredes.
- No online, o estado leva os avisos (`sp`: casa e tempo), e o convidado anima a abóbora subindo quando ela aparece no estado.

### Cemitério (esqueletos)
- **Criptas** (`crypts`: casas 6,4 e 8,8, perto do centro e longe dos cantos de início): mausoléus de pedra que contam como parede (o fogo para nelas). As 8 casas em volta de cada cripta começam sem blocos, para os esqueletos conseguirem sair.
- **Quantidade**: nunca mais de 2 esqueletos vivos (`SKEL_MAX`). Enquanto houver 2, nenhum nasce.
  - O primeiro sai depois de 7 s (`SKEL_FIRST`), e os seguintes a cada 9 s (`SKEL_GAP`), sempre que houver vaga.
  - Depois que um esqueleto é desmanchado com a arena cheia, o próximo ainda espera pelo menos 5,4 s.
  - As criptas se alternam.
- **Aviso e nascimento**:
  - A porta da cripta pisca em roxo 1,5 s antes (`SKEL_WARN`).
  - O esqueleto nasce na casa livre colada na cripta (primeiro a de baixo) e sobe do chão em 0,9 s (`SKEL_RISE`). Enquanto sobe, não elimina ninguém.
- **Movimento**: anda de casa em casa a 1,7 casa/s (`SKEL_SPEED`; o jogador começa com 3,3).
  - Vaga a esmo: 70% das vezes segue em frente; senão, vira para um lado.
  - Se alguém visível chega a 3 casas (`SKEL_SEE`), os olhos ficam vermelhos, ele estica os braços e persegue pelo caminho mais curto (`skelPath`), até a pessoa passar de 4,5 casas (`SKEL_LOSE`).
  - Não enxerga quem está invisível (Sombra, Miragem).
- **Bloqueios**: blocos, paredes, bombas e outros esqueletos fecham o caminho. Se uma bomba aparece na casa da frente, ele volta.
- **Eliminação**: encostou (distância < 0,6 casa, `SKEL_HIT`), o jogador é eliminado (`how: 'skel'`).
  - Quem está no ar (Mola) ou protegido (Casca, ou o 1 s depois do Escudo) não é pego.
  - A bolha do Escudo estoura e salva uma vez (`popBubble`).
- **Matar**: fogo na casa do esqueleto, ou um bloco da morte súbita caindo nela, desmancha o esqueleto em ossos (efeito `bones`). Na morte súbita, não nascem mais.
- **CPU**: trata o esqueleto e as casas em volta como perigo, e coloca bomba quando o fogo pegaria um esqueleto.
- **Visual** (`style: 'cova'`): grama escura com terra de cova, lápides com cruz como paredes, caixões de madeira como blocos quebráveis, ossos e velas soltos no chão, cerca de ferro em volta da arena.
- **Online**: o estado leva `sk` (id, posição, se está perseguindo e tempo subindo; no máximo 4) e `kw` (cripta que vai soltar o próximo). O convidado suaviza o movimento e valida tudo.

### Fábrica (portais)
- 4 portais (`portals`) em (5,1), (9,11), (1,5) e (13,7), sempre livres.
- A cada partida e a cada 15 s (`PAIR_T`), os pares mudam pela ordem de `PAIRS`:
  - 1º com 2º e 3º com 4º;
  - depois 1º com 3º;
  - depois 1º com 4º.
- Cada par tem uma cor (`PAIR_COL`: verde-água e rosa), e cada portal leva ao outro da mesma cor (`buildPads`).
- 2 s antes de trocar, os portais piscam. Parar no centro de um portal teleporta. Bombas chutadas também passam.
- No online, o estado leva o par atual (`pp`) e o tempo até a troca (`pt`).

### Esteiras
- Um circuito retangular de esteira de (3,3) a (11,9) e uma esteira reta na coluna 7, de y 5 a 7 (`belts`), sempre livres de blocos. `beltPaths` calcula a direção de cada casa nos dois sentidos (`beltF`, `beltB`).
- **Jogador**: quem está em cima anda junto a 1,6 casa/s (`BELT_SPEED`, em `flowStep`), somado ao próprio movimento, com as mesmas colisões (`move`).
  - Dá para sair para qualquer lado: quem anda para o lado da esteira não é levado naquele quadro, então o boneco se alinha e sai.
  - Andando contra, avança mais devagar.
- **Bombas** paradas também são levadas, uma casa de cada vez, enquanto a casa seguinte estiver livre (`beltBombs`).
- A cada 30 s (`BELT_FLIP`), todas invertem o sentido. Antes, as listras ficam vermelhas.
- No online, o estado leva o sentido (`br`) e o tempo até inverter (`bt`). O convidado aplica a esteira no próprio boneco na previsão; o anfitrião não aplica no convidado.

### Sobrado (dois pisos)
- Cada piso tem a sua grade, chamas, itens e fundo (`makeLevel`). `G.levels[0]` é o térreo e `G.levels[1]` o andar de cima. `useLevel(z)` aponta `G.grid`, `G.fl`, `G.pu` etc. para o piso em uso.
- Jogadores, bombas e efeitos têm `z`, e `bombAt`/`playerAt` só enxergam o piso em uso.
- Nascimento: P1 e P2 no térreo, P3 e P4 em cima (`spawnZ`).
- **Escadas** em (3,1), (11,11), (13,3) e (1,9), nos dois pisos. Parar no centro de uma escada troca de piso. Para usar de novo, é preciso sair da casa.
- **Buracos** só no andar de cima: (5,5), (9,7), (7,3), (7,9), (3,6) e (11,6). Todo o andar de cima é alcançável a pé.
  - Quem pisa num buraco cai no térreo, na mesma casa, e fica tonto por 0,6 s.
  - Bomba que cai num buraco some.
  - As casas do térreo embaixo dos buracos e em volta das escadas ficam sempre livres.
- **Visão**: a tela mostra o piso de quem está olhando: no Solo e no online, você; no Local, o primeiro jogador vivo do aparelho.
  - Do térreo, não se vê nada do andar de cima.
  - De cima, o térreo aparece escurecido pelos buracos, com quem estiver lá embaixo.
- Explosões, fendas e serras ficam no próprio piso. A morte súbita fecha a mesma casa nos dois pisos.
- A miniatura do Sobrado mostra o andar de cima sobre o térreo escurecido.

### Tela de arena
- O primeiro card é **Aleatório**: sorteia uma das arenas ligadas em Ajustes a cada partida, inclusive em CONTINUAR e em cada nova partida na sala. Fica salvo como `map: -1`. O EMPATE repete a mesma arena.
- Imagem grande da arena de um lado, com botões ◀ ▶ nas laterais. Do outro lado:
  - o número (por exemplo, "ARENA 9 DE 18");
  - o nome e a etiqueta de tipo;
  - a descrição e 2–3 tópicos de destaque (`facts` em `MAPS`).
- Embaixo, uma **grade com todas as arenas** (o card Aleatório primeiro), que se ajusta à largura da tela, sem rolagem lateral. A selecionada fica destacada. No celular, a imagem grande fica mais baixa para a grade caber.
- No teclado, ← e → também trocam a arena.
- O botão CONFIRMAR guarda a arena e volta para a sala de onde veio (Solo, Local ou online).

### Regras de andares (Mirante e Aqueduto)
- Cada casa tem altura 0 (chão) ou 1 (alto). Uma rampa liga os dois andares só ao longo do próprio eixo; não dá para entrar nela de lado.
- Movimento, chute, sopro e explosões só passam entre casas da mesma altura ou pelo eixo de uma rampa. Uma bomba no alto não atinge quem está embaixo do barranco.
- Pulo e arremessos ignoram a altura.

## Visual das arenas
Acabamento aplicado em todas as arenas, além do desenho próprio de cada estilo:
- **Chão**: granulado claro e escuro em cada tile (`grain`).
  - Decorações soltas em ~1 de cada 7 casas, no estilo da arena (`decal`): flores na grama, brilhos na neve, rachaduras de lava, manchas de óleo, conchas na areia, confeitos, musgo nas lajotas e pregos nas tábuas.
- **Sombras**: paredes projetam sombra no chão logo abaixo (2 px fortes + 2 px suaves) e à direita (2 px). Blocos quebráveis têm sombra embaixo, em duas faixas.
- **Paredes** (`wallFinish`):
  - luz no topo, face da frente mais escura embaixo, contorno à direita e textura granulada;
  - linha escura embaixo, separando do chão;
  - a borda da arena é um pouco mais escura que as paredes de dentro.
- **Blocos quebráveis** (`rim`): contorno quase preto (`#0b0810`, como o do logo) em volta do desenho e luz na borda de cima.

## Visual dos personagens, bombas, explosões e itens (identidade do logo)
- **Personagens**: contorno preto do logo (`#0b0810`), brilho em cima à esquerda e sombra no lado direito, dando o volume das letras do logo. O brilho usa a cor `l` da paleta: a cor do corpo misturada com 45% de branco (`lighten`).
- **Bomba** (`BOMB`): esfera azul-noite com contorno preto, sombra embaixo à direita, brilho branco em cima à esquerda, tampa de metal e pavio.
  - A da Onda (`BOMB_W`) ganha uma faixa verde-água com contorno.
  - A bomba canhão ganha um aro de aço cinza com contorno preto (também no online: campo 10 de `B` no estado).
  - A faísca do pavio (`sparkAt`) é desenhada na hora: miolo branco com raios amarelos e laranja que piscam.
- **Explosões** (`drawFlames`): camadas do logo, vermelho por fora, laranja, amarelo e miolo branco enquanto a chama está forte. As pontas ganham dentes de pixel que mudam a cada quadro e soltam faíscas.
- **Ícones dos itens** (`ICONS`): contorno preto com cantos recortados, fundo com luz em cima e sombra embaixo, desenho com sombra preta de 1 px e um brilho branco no canto.
- **Pulo**: o boneco acelera e desacelera no começo e no fim do pulo (`jumpEase`), com o arco de altura em seno.

## HUD
- **Topo**: relógio, fichas dos jogadores, ONLINE (na sala), moedas, ♪ (liga e desliga a música só neste aparelho), emotes (carinha) e pausa.
  - Cada ficha mostra ★ com as vitórias acumuladas.
  - A ficha de um fantasma tem borda tracejada; com times, a borda fica na cor do time.
- **No celular** (até 600 px de largura), durante a partida:
  - fichas só com o rosto, sem moedas nem selo ONLINE;
  - botões menores;
  - mensagens em até 2 linhas;
  - barra de habilidade sem o texto de segundos;
  - inventário numa linha só, que rola para o lado.
- **Abaixo da arena**: linha de mensagens (ver Regras).
- **Barra de status**: nome da habilidade, barra de recarga e o **inventário em ícones com número**.
  - Cada item pego aparece como ícone + "×N". Itens ruins ficam com borda vermelha.
  - Efeitos com tempo (Sombra, Breu, Avesso) aparecem com borda verde-água e os segundos restantes.
  - Passar o mouse mostra o nome.

## Controles
- **Teclado 1 (padrão)**: WASD andam, Espaço bomba, E habilidade, Q ação, R detonar, T emotes.
- **Teclado 2 (padrão)**: setas andam, Enter ou J bomba, Shift direito ou K habilidade, ; ou L ação, . ou I detonar, O emotes.
- **Pausa**: P (configurável) ou Esc, para os dois teclados.
- **Controle (Gamepad API)**: analógico esquerdo ou direcional andam, A bomba (segurar = Luva), X habilidade, B ação, Y detonar, Select emotes, Start pausa. Até 4 controles.
- **Toque**:
  - **Analógico flutuante**: aparece centralizado onde o dedo toca, em qualquer altura da metade esquerda da tela, inclusive no rodapé. A base nunca ultrapassa o meio da tela, para não se confundir com os botões da direita.
  - A faixa dos botões ocupa a largura do rodapé, mas só os botões recebem toque (`pointer-events`). O resto passa para o analógico.
  - Para não tremer na diagonal, o eixo só troca quando o novo domina com 25% de folga.
  - **4 botões do mesmo tamanho** (80 px × tamanho escolhido), em grade 2×2: AÇÃO e HAB. em cima, DETONAR e BOMBA embaixo. AÇÃO fica apagado até o jogador ter Soco ou Mola; DETONAR, até ter o Detonador.
  - Com o celular em pé, os botões ficam abaixo da arena. Com o celular deitado, flutuam no canto direito.
  - Multitoque: dá para mover e apertar botão ao mesmo tempo. BOMBA aceita segurar (Luva).
  - Durante a partida, a página não rola.
  - **Sem zoom** (para iPhone):
    - O viewport tem `maximum-scale=1, user-scalable=no`, definido também por JS, para valer dentro do Claude.
    - `touch-action` em `html` e `body`: `manipulation` fora da partida (sem zoom de toque duplo, rolagem normal nos menus) e `none` durante a partida.
    - Os eventos de pinça do Safari (`gesturestart/change/end`) e o `dblclick` são bloqueados. Durante a partida, toque duplo rápido fora de botões e arrastos não chegam ao navegador.
    - Se mesmo assim houver zoom, `resetZoom` regrava o viewport e o Safari volta para a escala 1 (ao entrar na partida e quando o `visualViewport` muda).
- Internamente, cada dispositivo vira a mesma entrada `{direção, bomba segurada, contadores de habilidade, ação e detonar}`. O Avesso inverte a direção depois da leitura (`applyInput`).
- Tela **Opções** no menu: música e efeitos (SIM/NÃO), volume da música e dos efeitos (0 a 100%, de 5 em 5) e o servidor online (ver "Site e servidores de salas").
- Tela **Como jogar** no menu: controles (com as teclas atuais), regras da arena e lista de todos os itens com ícones.

### Tela Controles
Abre pelo menu e pela pausa. VOLTAR (ou Esc) retorna para a tela de onde veio. É separada em 4 abas: **TECLADO 1**, **TECLADO 2**, **CONTROLE** e **TOQUE**. Em tela de toque abre direto em TOQUE; no computador, em TECLADO 1.
- **Teclado 1 e Teclado 2**:
  - Cada aba tem 9 ações (4 direções, Bomba, Habilidade, Ação, Detonar, Emotes), com até 2 teclas cada, mais a linha Pausar, comum aos dois.
  - Clicar num espaço e apertar a nova tecla grava. Esc cancela, e Backspace/Delete esvazia o espaço.
  - Uma tecla só vale para um lugar: se já estava em outro (inclusive no outro teclado), sai de lá.
  - Saves antigos sem uma ação recebem as teclas padrão dela.
- **Controle**: tabela fixa com os botões do Gamepad (ver Controles).
- **Toque**:
  - Tamanho dos botões: P (0,82×), M (1×, padrão) ou G (1,2×).
  - Zona morta do analógico: de 6 a 28 px, padrão 12.
  - Analógico em repouso: mostrar (padrão) ou esconder a dica semitransparente no canto.
- **Restaurar padrão** volta teclas e toque aos valores iniciais.

## Telas de escolha e loja
- **Salas**: Solo, Local e online usam o mesmo formato de sala: lista de vagas, linha de status e as ações em 3 linhas de botões do mesmo tamanho (`.lob-actions`):
  - 1ª linha: **ARENA** (com o nome da arena embaixo) e **AJUSTES** (com o resumo embaixo). Para convidados do online, eles só mostram a informação e avisam que só o anfitrião muda.
  - 2ª linha:
    - **VAGAS COM CPU**: só o anfitrião, no online;
    - **CHAT**: só no online, com o número de mensagens não lidas;
    - **EMOTES**.
    - Chat e barra de emotes ficam fechados e abrem pelos botões (o botão aberto fica destacado). O SELECT do controle também abre a barra de emotes.
  - 3ª linha: SAIR (ou VOLTAR) e COMEÇAR.
  - **Celular** (até 520 px): o selo P1/CPU vira uma faixa colorida à esquerda da vaga, e os botões da vaga ficam menores, na mesma linha do nome.
  - Toda vaga de pessoa tem:
    - ◀ ▶, que trocam o personagem entre os liberados;
    - o **cabide** (ícone), que abre a escolha de personagem, visual e rastro;
    - a **bandeira** do time (ícone na cor do time).
    - Os ícones têm nome no `aria-label` e no `title`.
  - Vagas de CPU têm ◀ ▶ para o personagem da CPU. No Solo, elas alternam entre CPU e fechada. No Local, TROCAR passa por teclados, controles, toque, CPU e fechada.
- **Escolha de personagem, visual e rastro** (aberta pela vaga, em qualquer sala):
  - **Prévia** grande e animada (o boneco gira), com nome, habilidade, recarga, descrição, visual e rastro.
  - **Abas** embaixo: PERSONAGEM, VISUAL e RASTRO (`PICK_TABS`), com uma grade por vez (`#pickTiles`).
    - A aba que tem algo bloqueado na prévia ganha um ponto (•).
    - A tela abre sempre na aba PERSONAGEM.
  - Na grade de personagens, cada um aparece com o visual original, para dar para reconhecer quem é quem. O visual escolhido aparece só na prévia.
  - Tocar num item liberado já seleciona. No Solo e no online, a escolha vale para você; no Local, para a vaga que abriu a tela.
  - **Barra de compra** (`.pick-bar`): tocar num item bloqueado (apagado, com preço) mostra a prévia, e a compra aparece nessa barra.
    - A barra fica presa embaixo da tela (`position: sticky`) e sempre visível, mesmo com a grade rolada.
    - Cada coisa bloqueada na prévia ganha uma linha ("Visual Ninja" + preço em moedas e, se houver, em tokens), com botões maiores que piscam de leve.
    - Na mesma barra ficam VOLTAR e CONFIRMAR. CONFIRMAR fica desativado até a prévia ter só coisas liberadas.
  - Para a barra ficar presa, todas as telas (`.scr`) são `position: fixed`, cobrindo a janela e rolando sozinhas.
  - **Trava no online**: enquanto um convidado está nessa tela (escolhendo ou comprando), a presença dele leva `pk: 1`.
    - A sala mostra "escolhendo personagem…".
    - O COMEÇAR do anfitrião fica desativado, com o aviso de quem está escolhendo.
    - CONTINUAR na tela de resultado também respeita a trava e, se alguém estiver escolhendo, volta para a sala.
    - Isso evita que a partida comece no meio de uma compra.
- **Loja**, em abas:
  - **MOEDAS E TOKENS**: pacotes das duas moedas.
  - **VISUAIS**: prévia com o seu personagem atual; botão USAR, EM USO ou os botões de preço.
  - **PERSONAGENS**: ícone, habilidade, recarga, descrição curta e botões de preço.
  - **RASTROS**: prévia do rastro; botão USAR, EM USO ou preço.
  - Os botões de compra mostram só o valor (ícone + número). Itens que aceitam tokens têm um segundo botão com o valor em tokens.
  - As grades se ajustam à largura da tela.

## IA dos bots
- Fogem de:
  - explosões previstas (cruz ou Onda);
  - fendas prestes a explodir;
  - a posição futura das serras (1,4 s à frente);
  - as próximas casas da morte súbita.
- Bomba remota é tratada como se fosse explodir em 1 s.
- Nunca pisam em buraco. Respeitam rampas e andares. Não usam escadas de propósito.
- Usam Mola para escapar quando não há rota e, às vezes, usam Soco nas próprias bombas.
- Detonador: detonam a bomba mais antiga quando estão fora do alcance dela e há inimigo no alcance, ou quando ela tem mais de 3,5 s.
- Pulsar: usa o Choque quando há inimigo em linha reta a até 2 casas.
- Muralha e Porter: usam a habilidade quando estão em perigo (bloco de proteção à frente; troca de lugar para sair da linha).
- Não enxergam inimigos invisíveis (Sombra).
- Com Breu, só procuram alvos e itens a até 4 casas. Com Avesso, andam a esmo em ~40% das decisões.
- Evitam pegar itens ruins.
- Dificuldade: ver Ajustes da partida.

## Música
- **Intro dos menus**: a faixa "Pixel Adventure" (MP3 enviado pelo dono do jogo, feito no Suno; 2 min, em 112 kbps, sem capa nem metadados), em `public/intro.mp3`.
  - Toca em loop enquanto não há partida (menu, sala, loja, opções), com ganho próprio de 0,32 (`INTRO_VOL`), para ficar no nível das faixas geradas.
  - `INTRO_SRC`: no site, `url:/intro.mp3`; no artifact, o `build:artifact` troca pelo MP3 em base64.
  - É decodificado uma vez só (`introLoad`, `decodeAudioData`) e tocado como `AudioBufferSourceNode` com `loop`.
  - O navegador só libera som depois de um gesto: a intro começa no primeiro toque ou tecla na página. Ao começar uma partida, ela some em ~0,3 s e entra a faixa da arena. Ao voltar para os menus, recomeça.
- **Músicas das arenas**: geradas por código (`compose`), sem arquivos de áudio, no modelo da intro.
  - A intro foi analisada: ≈144 BPM, Dó maior, semicolcheias o tempo todo, timbre brilhante. A progressão é I–V–vi–V / IV–vi–bVI–V, com o acorde emprestado bVI. As 18 faixas seguem esse molde.
  - **Cada arena em `SONGS`** define:
    - andamento (`bpm`, de 118 a 156) e tom (`root`, MIDI);
    - modo (`MODES`): maior, menor, dórico, mixolídio, lídio, frígio ou menor harmônico;
    - duas progressões (`A` e `B`), com graus do modo ou acordes emprestados `b2`, `b3`, `b6`, `b7` (`BORROW`);
    - timbre do solo (`lead`): pulso de 12,5%, 25% ou 50%, triângulo ou dente de serra;
    - desenho do arpejo (`arp`): `up`, `updown` ou `broken`;
    - bateria (`dr`, em `GROOVE`): `drive`, `half`, `march` ou `skip`.
  - **Forma**: 16 compassos (A A B B), que se repetem.
    - O solo nasce de um motivo de 2 compassos, que se repete sobre os acordes. O ritmo vem de `RHYTHMS`, e os passos na escala são sorteados com uma semente fixa por arena; por isso, a música é sempre a mesma.
    - Nos tempos fortes, nos acordes emprestados e no fim das frases, o solo pousa em notas do acorde (`CADENCE`).
    - A parte B sobe de registro.
  - **Camadas**:
    - solo com eco de 3 semicolcheias e vibrato nas notas longas;
    - arpejo de semicolcheias em pulso fino;
    - baixo em triângulo pulando oitavas;
    - bateria com bumbo, caixa, chimbal fechado e aberto, prato no começo de cada volta e virada de caixa no fim de cada 8 compassos.
    - As ondas de pulso são `PeriodicWave` (`pulseWave`).
  - **Volume**: a mixagem das arenas (`SONG_VOL` = 0,5) fica no mesmo nível da intro (RMS ≈ 0,028).
  - Toca por programação adiantada: um relógio de 40 ms chama `playStep` para cada semicolcheia.
- A faixa troca sozinha entre menu e arena (`setSong`).
- A música passa por um ganho próprio (`MUS.gain`) e os efeitos por outro (`SFXG`, em `sfxOut`). Os dois seguem o volume de Opções (`save.vol = {mus, sfx}`, padrão 70 e 80; `applyVolume`).
- **Sem foco, sem som**: quando o jogo perde o foco (outra aba, outro aplicativo ou clique fora da janela), o áudio inteiro é suspenso (`AudioContext.suspend`, `audioFocus`) e volta ao recuperar o foco. Enquanto está sem foco, nenhum efeito religa o som (`AUDIO_AWAY`).
- Liga e desliga no menu (MÚSICA) e no ♪ do HUD durante a partida. A escolha vale para o aparelho.

## Economia
- **Moedas** (ganhas jogando): +5 por partida, +1 por bloco, +15 por eliminação, +40 por vitória.
  - Vão para quem joga no aparelho. No Local, somam os resultados de todas as pessoas do aparelho.
  - Quem só assistiu não ganha.
- **Tokens** (segunda moeda, ícone de losango roxo): só são comprados com dinheiro de verdade. Não são ganhos jogando.
- **Jogador novo começa com 0 moedas e 0 tokens.** Saves antigos mantêm o saldo de moedas e começam com 0 tokens.
- **Pacotes pagos** (modo de teste, sem cobrança), na aba MOEDAS E TOKENS da loja:
  - moedas: 500 / 1300 / 3000 / 7000;
  - tokens: 10 (R$ 4,90) / 25 (R$ 9,90) / 60 (R$ 19,90).
- **Itens com duas formas de pagamento** (campo `tok`): podem ser comprados **em moedas ou em tokens**, e em moedas custam bem mais. Os outros itens custam só moedas.
- **Loja**: personagens, visuais e rastros (preços em "Rastros de passos"). Personagens valem bem mais que visuais.
  - **Visuais de cor**: Carmim 150, Menta 150, Noite 250, Ouro 350.
  - **Visuais com acessório** em pixel (`acc`, desenhado por `drawAcc` e espelhado para a esquerda):
    - Ursinho 300 (orelhas redondas);
    - Gatinho 300 (orelhas pontudas e bigodes);
    - Coelhinho 300 (orelhas longas);
    - Panda 400 (orelhas e manchas nos olhos);
    - Anjinho 1.500 ou 10 tokens (auréola e asas);
    - Ninja 2.000 ou 12 tokens (faixa na cabeça);
    - Dragão 2.500 ou 15 tokens (chifres e cauda).
  - **Personagens**: Rocha 800, Brisa 1.200, Muralha 1.200, Pulsar 1.500, Marrão 1.500, Porter 1.600, Eco 1.800, Vulto 2.000, Miragem 6.000 ou 25 tokens.
  - Nas grades, o preço aparece como "moedas / tokens". A compra (`tryPay`) desconta só a moeda escolhida e avisa quanto falta, se não houver saldo.
- **Pendente**: pagamento real validado no servidor (hoje os pacotes só creditam em modo de teste) e saldo guardado no servidor.

## Salvamento e segurança
- **Onde fica**: `localStorage`, na chave `bombomba.v1`. Se ela não existir, o jogo lê a antiga `estopim.v1`, então ninguém perde moedas nem compras.
- **O que guarda**:
  - moedas, personagens e visuais liberados, seleção atual;
  - mapa (`map`, de −1, que é aleatório, até a última arena), som, vitórias e partidas;
  - apelido (`nick`);
  - teclas (`keys.k1`, `keys.k2`, `keys.pause`) e ajustes de toque (`touch`);
  - dificuldade da CPU (`cpu`), quantidade de itens (`items`), tremor (`shake`) e segunda chance (`ghosts`);
  - arenas do sorteio (`mapsOn`) e as arenas que o save já conhecia (`mapsSeen`). Arenas lançadas depois entram ligadas no sorteio; saves sem esse campo tratam como novas as de `LATE_MAPS`;
  - volume (`vol`), rastros comprados (`trails`) e rastro em uso (`trail`).
- **Validação ao carregar**:
  - Números são limitados a faixas válidas. Cada item fica entre 0 e o seu `max`, e a soma é cortada em 60 (`clampItems`).
  - IDs de personagem, visual, mapa e dificuldade desconhecidos são descartados.
  - Teclas só aceitam códigos alfanuméricos, sem repetição.
  - O apelido só aceita letras, números, espaço e `._-`, até 12 caracteres.
  - Um save corrompido ou editado cai nos valores padrão em vez de quebrar o jogo.
- **Online**: tudo o que chega da sala é tratado como não confiável.
  - O anfitrião só aceita do convidado:
    - direção válida e bomba booleana;
    - contadores numéricos;
    - piso 0 ou 1;
    - mira de fantasma entre 0 e 13;
    - posição numérica que passe no `netPos`. Para fantasma, só posições na borda, a até 6 casas de onde está.
  - O convidado valida o estado recebido antes de desenhar:
    - tamanho das grades;
    - faixas numéricas (timers até 20 s);
    - contagem de itens só com `[0-9a-z]`;
    - IDs conhecidos e nomes limpos;
    - limite de itens por lista.
  - Os adaptadores (Firebase e Supabase) descartam mensagens malformadas e estados acima de 8 KiB.
  - Nomes vão para a tela só com `textContent`. Nenhum HTML vindo de outra pessoa é usado.
- **Limites**:
  - Como o saldo fica no cliente, o jogador ainda consegue editá-lo.
  - No online, o anfitrião tem a palavra final sobre a partida. Um anfitrião com código alterado poderia trapacear na própria sala.
  - Com a previsão, um convidado com código alterado consegue andar mais rápido, até o teto do `netPos`.
  - O estado enviado aos convidados inclui a posição de quem está com Sombra e o piso de todos. Um convidado com código alterado conseguiria ver isso.
  - No site, qualquer pessoa com o código entra na sala.
  - Antes da monetização real, saldo, compras e partidas ranqueadas precisam ir para o servidor.

## Testes
- `npm test` (`scripts/check.mjs`): confere que o jogo juntado é JavaScript válido e que o `api/config.js` só deixa passar valores no formato esperado.
- O jogo em si é conferido jogando: `npm run dev` para o site e `npm run build:artifact` para o arquivo do Claude.
- As simulações em node (partidas só de CPUs em todas as arenas, times, esqueletos, Canhão) e os testes de navegador com rede simulada usados até 31/10 não fazem parte do projeto. Eles precisam ser refeitos se o projeto ganhar testes automáticos de jogo.
