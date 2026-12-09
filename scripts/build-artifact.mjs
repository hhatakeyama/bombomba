/* Gera o arquivo único do artifact do Claude (dist-artifact/index.html):
   CSS, logo, fundo, música de abertura e o jogo vão embutidos, sem /api/config nem net-loader
   (no Claude, o online usa as salas do próprio Claude). */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gameSource } from './game-source.mjs';

const root = new URL('..', import.meta.url);
const read = (p, enc) => readFileSync(new URL(p, root), enc);
const dataUrl = (p, type) => `data:${type};base64,${read(p).toString('base64')}`;

// Troca exatamente uma ocorrência; se o texto esperado sumir, o build para em vez de gerar um arquivo quebrado.
function once(text, find, repl, what) {
  const n = text.split(find).length - 1;
  if (n !== 1) throw new Error(`${what}: esperado 1, achado ${n}`);
  return text.replace(find, () => repl);
}

const css = once(read('src/styles/game.css', 'utf8'), "url('../assets/bg.webp')", `url(${dataUrl('src/assets/bg.webp', 'image/webp')})`, 'fundo no CSS');
const js = once(gameSource(), "const INTRO_SRC='url:/intro.mp3'", `const INTRO_SRC='${read('public/intro.mp3').toString('base64')}'`, 'INTRO_SRC');

let html = read('index.html', 'utf8');
html = html.replace(/<!-- site:[\s\S]*?<script src="\/net-loader\.js"><\/script>\n/, '');
html = once(html, 'src="/src/assets/logo.webp"', `src="${dataUrl('src/assets/logo.webp', 'image/webp')}"`, 'logo');
html = once(html, '<script type="module" src="/src/main.js"></script>', `<script>\n(function(){\n'use strict';\n${js}\n})();\n</script>`, 'script do jogo');
html = once(html, '</head>', `<style>\n${css}</style>\n</head>`, 'estilo');
if (/\/api\/config|net-loader|\/src\//.test(html)) throw new Error('sobrou referência do site no artifact');

mkdirSync(new URL('dist-artifact/', root), { recursive: true });
writeFileSync(new URL('dist-artifact/index.html', root), html);
console.log(`dist-artifact/index.html (${(html.length / 1048576).toFixed(1)} MB)`);
