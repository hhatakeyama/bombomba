# NOTAS — BomBomBa

Estado do jogo em **09/12/2026**. Este arquivo é o resumo rápido. As regras completas, os valores e os detalhes técnicos estão em [`JOGO.md`](JOGO.md). Estrutura do código e comandos: [`README.md`](../README.md).

## O que é
- Arena de bombas em pixel art para até 4 jogadores. O nome anterior era "Estopim".
- JavaScript puro em canvas, num projeto Vite. A arena é uma grade de 15×13 casas, com tiles de 16 px.
- O jogo roda em dois lugares:
  - **No Claude** (artifact): https://claude.ai/artifact/VB3q3bU7XZGNC3gMrY5fdk. O online usa as salas do próprio Claude.
  - **No site**: https://bombomba.vercel.app (Vercel). O online usa Firebase ou Supabase; no modo Automático, o jogo escolhe o mais rápido.
- A última versão publicada no Claude é `1793438646-837a`, de 31/10. O site da Vercel ainda roda a versão antiga, de arquivos soltos, até o projeto novo ser publicado.

## Conteúdo atual
| O quê | Quantidade | Destaques |
|---|---|---|
| Modos | 3 | Solo (com até 3 CPUs), Local (até 4 no mesmo aparelho: teclados, controles, toque) e Online (sala com código de 5 letras) |
| Arenas | 18 | Pradaria, Geleira, Cratera, Fábrica, Mirante, Aqueduto, Serraria, Confeitaria, Sobrado, Abismo, Ímã, Correnteza, Pula-Pula, Esteiras, Colheita, Naufrágio, Horta, **Cemitério** |
| Personagens | 10 | Cada um tem 1 habilidade com recarga. Faísca é grátis; os outros custam de 800 a 6.000 moedas, e a Miragem também sai por 25 tokens |
| Itens | 18 | 14 bons e 4 ruins (Lama, Pavio molhado, Avesso, Trava). O mais novo é o **Canhão** |
| CPU | 3 níveis | Fácil, Médio e Difícil |
| Cosméticos | — | Visuais de cor e com acessório, e rastros de passos |

Outros recursos:
- Times por cor de bandeira: toda partida começa com cada um por si.
- Segunda chance: quem é eliminado vira fantasma e joga bombas da borda.
- Morte súbita aos 2:30.
- Emotes no jogo, na sala e no resultado.
- Chat e apelido na sala online.
- Controles configuráveis.
- No celular, o analógico aparece onde o dedo toca e fica só na metade esquerda da tela.
- Volume da música e dos efeitos.
- O som pausa quando o jogo perde o foco.

## Economia
- **Moedas** são ganhas jogando: +5 por partida, +1 por bloco, +15 por eliminação, +40 por vitória.
- **Tokens** só são comprados com dinheiro de verdade.
- Os pacotes das duas moedas estão na loja, mas ainda em **modo de teste**, sem cobrança real.
- Alguns itens da loja podem ser pagos em moedas ou em tokens; em moedas, custam bem mais.

## Mudanças recentes
| Data | Mudança |
|---|---|
| 29/10 | Nome BomBomBa, logo, fundo ilustrado, música de abertura, controles de volume. Correções nas Esteiras e na Correnteza. Botão de emote configurável |
| 29–30/10 | Interface inteira refeita na identidade do logo. Personagens, itens, arenas, bombas e explosões redesenhados. Músicas das arenas refeitas no modelo da abertura |
| 30/10 | Análise dos logs do Supabase e menos erros: medição só aceita resposta de sucesso, e uma rota diária evita que o Supabase pause |
| 30/10 | O resultado cobre a tela inteira e bloqueia o toque na partida atrás. Loja com abas e botão de compra fixo |
| 30/10 | Times escolhidos pela cor da bandeira. Ícones de visual e de time na vaga. Linhas de ajuste com texto à esquerda e ação à direita |
| 30/10 | Emote no meio da vaga, apelido antes de entrar no online, chat na sala. Sala mais compacta no celular |
| 30/10 | Movimento livre e diagonal na Colheita. Áudio pausa sem foco. Bomba de fantasma estoura ao cair no fogo. No Sobrado, o fantasma troca de andar com AÇÃO. Alcance do fantasma limitado a metade do mapa |
| 30/10 | Novas arenas: **Naufrágio** (navio vira praia na metade do tempo) e **Horta** (abóboras brotam do chão) |
| 31/10 | Novo item **Canhão**: o fogo atravessa os blocos quebráveis e quebra todos até o fim do alcance |
| 31/10 | Nova arena **Cemitério**: 2 criptas soltam esqueletos (no máximo 2 vivos) que vagam, perseguem quem chega a 3 casas e eliminam no toque. Bombas os desmancham |
| 09/12 | O jogo virou um projeto JavaScript (Vite): código em 24 partes em `src/game/`, build do site e do artifact por npm, `npm test`. O jogo em si não mudou |

## Pendências e decisões abertas
- **Personagens mais detalhados (16×20)**: a proposta foi enviada (`compare.png`) e espera aprovação. Ainda não está no jogo.
- **Pagamento real**: falta validar as compras no servidor e guardar o saldo lá. Hoje os pacotes só creditam em modo de teste.
- **Marca**: confirmar que "BomBomBa" está livre antes de lançar comercialmente; existem nomes parecidos.
- **Hospedagem**: a Vercel Hobby não permite uso comercial. Com venda real de moedas, é preciso o plano Pro.
- **Vercel**: o projeto que já existe usa o preset Other, sem build. Ao publicar o projeto novo, o `vercel.json` pede `npm run build` e a pasta `dist`; conferir em Settings → Build & Development.
- **Portais (Poki, CrazyGames)**: o `dist/` é a base, mas cada portal tem SDK e regras próprias (anúncios, compras, online).

## Como trabalhar no jogo
- Estrutura, comandos e publicação: ver o `README.md` da raiz.
- **Depois de cada mudança**:
  - `npm test`;
  - conferir jogando (`npm run dev`);
  - publicar o site (Vercel) e o artifact (`npm run build:artifact`);
  - atualizar `docs/JOGO.md` e este NOTAS.md.
- **Testes perdidos**: as simulações em node e os testes de navegador usados até 31/10 não vieram para o projeto (ver "Testes" em `JOGO.md`).

## Regras que valem sempre
- Pixel art, nomes próprios e nenhuma referência a jogos existentes.
- Responsivo para celular. Código limpo, sem trechos sem uso.
- **Segurança**:
  - nunca usar a `service_role` do Supabase nem credenciais de administrador do Firebase no site;
  - tudo que vem de outros jogadores é validado e mostrado só como texto.
