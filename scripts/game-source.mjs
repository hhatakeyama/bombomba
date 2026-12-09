/* O jogo é um só escopo: as partes de src/game/ compartilham constantes e funções.
   Aqui elas são juntadas em ordem de nome (01-, 02-, ...). O Vite usa isso como o módulo
   virtual:bombomba-game e o build do artifact usa o mesmo texto. */
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const GAME_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'game');

export const gameFiles = () =>
  readdirSync(GAME_DIR).filter((f) => f.endsWith('.js')).sort().map((f) => join(GAME_DIR, f));

// shortcut: sem source map, erros apontam para o módulo juntado; o comentário de cada parte diz o arquivo. Gerar source map se depurar ficar difícil.
export const gameSource = () =>
  gameFiles().map((f) => `/* ===== src/game/${f.split(/[\\/]/).pop()} ===== */\n${readFileSync(f, 'utf8')}`).join('\n');
