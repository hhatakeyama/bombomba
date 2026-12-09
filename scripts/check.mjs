/* npm test: confere o que dá para conferir sem navegador.
   1) o jogo juntado é JavaScript válido; 2) /api/config só deixa passar valores no formato esperado. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gameFiles, gameSource } from './game-source.mjs';

const tmp = join(tmpdir(), `bombomba-check-${process.pid}.mjs`);
writeFileSync(tmp, gameSource());
const r = spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8' });
rmSync(tmp, { force: true });
assert.equal(r.status, 0, `erro de sintaxe no jogo:\n${r.stderr}`);
console.log(`ok  jogo: ${gameFiles().length} partes, sintaxe válida`);

const { buildConfig } = await import('../api/config.js');
Object.assign(process.env, {
  NET_PROVIDER: 'supabase',
  FIREBASE_API_KEY: 'AIzaSyA1234567890abcdefghijklmnopqrstuv',
  FIREBASE_DATABASE_URL: 'https://jogo-default-rtdb.firebaseio.com/',
  FIREBASE_PROJECT_ID: 'jogo',
  SUPABASE_URL: 'https://evil.example.com',
  SUPABASE_ANON_KEY: '"};alert(1);//aaaaaaaaaaaa',
});
const c = buildConfig();
assert.equal(c.provider, 'supabase');
assert.equal(c.firebase.databaseURL, 'https://jogo-default-rtdb.firebaseio.com');
assert.equal(c.firebase.apiKey.length, 39);
assert.equal(c.supabase.url, '', 'URL fora do supabase.co não pode passar');
assert.equal(c.supabase.key, '', 'chave com caracteres estranhos não pode passar');
process.env.NET_PROVIDER = 'outro';
assert.equal(buildConfig().provider, 'firebase');
console.log('ok  api/config: valida formatos e cai no firebase por padrão');
