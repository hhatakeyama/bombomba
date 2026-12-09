# BomBomBa

Arena de bombas em pixel art para até 4 jogadores (solo, local e online). O jogo é JavaScript puro desenhado em `<canvas>`, sem framework. O **Vite** cuida do servidor de desenvolvimento e do build. A **Vercel** hospeda o site e as funções em `api/`.

As regras do jogo e os detalhes de cada sistema estão em [`docs/JOGO.md`](docs/JOGO.md). O estado atual e as pendências estão em [`docs/NOTAS.md`](docs/NOTAS.md).

## Começar
```bash
npm install
npm run dev        # http://localhost:5173 (recarrega sozinho ao salvar)
```

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento do Vite |
| `npm run build` | Gera o site em `dist/`: é o que a Vercel publica e o que vai num zip para portais como Poki e CrazyGames |
| `npm run preview` | Serve o `dist/` localmente para conferir o build |
| `npm run build:artifact` | Gera `dist-artifact/index.html`: um arquivo único com tudo embutido (logo, fundo, música). É a versão publicada como artifact no Claude |
| `npm test` | Confere a sintaxe do jogo e a validação do `api/config.js` |

**Online no desenvolvimento:** o `npm run dev` não roda as funções de `api/`, então o online fica indisponível. Para testar salas no computador, use `npx vercel dev` com as variáveis de ambiente configuradas (ver abaixo).

## Estrutura
```
index.html              telas do jogo (HTML) e scripts do site
src/
  main.js               entrada: carrega o CSS e o jogo
  styles/game.css       visual de toda a interface
  assets/               logo.webp e bg.webp
  game/                 o jogo, em partes lidas em ordem de nome (ver abaixo)
public/                 copiado como está para o site
  intro.mp3             música da tela inicial
  net-loader.js         escolhe e carrega o servidor de salas (Firebase ou Supabase)
  net-firebase.js       salas pelo Firebase Realtime Database
  net-supabase.js       salas pelo Supabase Realtime
api/
  config.js             entrega ao navegador as chaves públicas do servidor de salas
  keepalive.js          chamada diária para o Supabase gratuito não pausar
scripts/
  game-source.mjs       junta src/game/*.js num só código
  build-artifact.mjs    gera o arquivo único do artifact do Claude
  check.mjs             testes do npm test
database.rules.json     regras do Firebase (cole no console do Firebase)
vercel.json             build, cabeçalhos de segurança (CSP) e o agendamento diário
docs/                   documentação do jogo
```

### Como o código do jogo é organizado
O jogo é **um só escopo**: as partes de `src/game/` compartilham constantes, funções e o estado da partida (`G`, `save`, `NET`...). Por isso elas não usam `import`/`export`. O plugin em `vite.config.js` (e o `build:artifact`) junta os arquivos **em ordem de nome** num único módulo.

| Parte | Conteúdo |
|---|---|
| `01-dados` | Constantes, personagens, visuais, rastros, itens, mapas, preços |
| `02-save` | Salvamento no `localStorage`, sempre validado |
| `03-sprites` … `05-objetos` | Arte em pixel gerada por código: personagens, tiles das arenas, bombas e itens |
| `06-layout` | Montagem de cada arena (grade, blocos, pisos) |
| `07-audio` | Música (composta por código) e efeitos |
| `08-partida` … `16-render` | Simulação da partida: arenas vivas, bombas, itens, fantasmas, perigos, IA, atualização e desenho |
| `20-entrada` | Teclado, controle, toque e bloqueio de zoom no celular |
| `21-online` | Salas online (anfitrião roda a partida e transmite o estado) |
| `22-hud` … `26-fim-de-partida` | HUD, telas e menus, chat, loja, pausa e resultado |
| `27-loop` | Laço principal e início do jogo |

Para criar uma parte nova, dê a ela um número que a coloque depois de tudo o que ela usa ao carregar. Funções podem ser usadas antes de declaradas; constantes, não.

Como tudo vira um módulo só, um erro no console aponta para o código juntado. O comentário `/* ===== src/game/NN-nome.js ===== */` acima de cada parte diz de qual arquivo o trecho veio.

## Publicar
### Site (Vercel)
1. Envie o projeto para um repositório no GitHub e importe na Vercel. O `vercel.json` já define `npm run build` e a pasta `dist`. No projeto que já existe na Vercel, confira em **Settings → Build & Development** se o preset antigo (**Other**, sem build) não está sobrescrevendo esses valores.
2. Variáveis de ambiente (**Settings → Environment Variables**):

| Nome | Valor |
|---|---|
| `NET_PROVIDER` | `firebase` (padrão) ou `supabase` |
| `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_DATABASE_URL`, `FIREBASE_PROJECT_ID`, `FIREBASE_APP_ID` | campos do `firebaseConfig` do app Web |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Project URL e a chave **anon public** (ou `sb_publishable_...`) |
| `CRON_SECRET` | um texto aleatório longo; a Vercel o envia sozinha na chamada diária do `api/keepalive` |

Com os dois servidores configurados, cada jogador escolhe em **Opções → Servidor online** (Automático usa o mais rápido).

> Nunca use a chave **service_role**/**secret** do Supabase nem credenciais de administrador do Firebase. Elas dão acesso total ao projeto.

**Firebase:**
- Ative o login **Anônimo**.
- Crie o Realtime Database (para jogadores no Brasil, região `us-central1`).
- Cole o conteúdo de `database.rules.json` em **Regras**.
- Adicione o domínio do site em **Authentication → Domínios autorizados**.

**Supabase:**
- Região São Paulo.
- Em **Realtime**, deixe desligado "só canais privados".
- Crie a função que o `keepalive` chama (SQL Editor):
```sql
create or replace function public.keepalive() returns integer language sql stable as $$ select 1 $$;
grant execute on function public.keepalive() to anon;
```

Para conferir se as variáveis estão certas, abra `https://seu-site/api/config`. Campo vazio quer dizer valor fora do formato esperado.

### Artifact do Claude
Rode `npm run build:artifact` e publique o `dist-artifact/index.html` no artifact BomBomBa. Lá, o online usa as salas do próprio Claude.

## Segurança
- Tudo o que chega de outros jogadores é validado antes de usar e vai para a tela só como texto (`textContent`).
- O `api/config.js` só entrega valores no formato esperado. As chaves que ele entrega são públicas por natureza: quem protege os dados são as regras do Firebase e as configurações do Supabase.
- O `vercel.json` aplica a CSP. Ela limita scripts e conexões ao site, ao Firebase, ao Supabase e às bibliotecas com versão fixa, e impede o site de ser embutido em outros domínios.
- **Limites atuais:**
  - Moedas e compras ficam no navegador do jogador.
  - O anfitrião roda a partida, então pode trapacear na própria sala.
  - Antes de vender moedas de verdade, saldo e compras precisam ir para o servidor.
- **Vercel Hobby** é só para uso não comercial. Com venda real de moedas, é preciso o plano Pro.

**Portais (Poki, CrazyGames):** o `dist/` serve de base. Os portais embutem o jogo num iframe, e cada um tem SDK e regras próprios (anúncios, compras, online). A CSP `frame-ancestors 'self'` vale só para o site da Vercel.
