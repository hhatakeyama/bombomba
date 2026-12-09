import { defineConfig } from 'vite';
import { GAME_DIR, gameFiles, gameSource } from './scripts/game-source.mjs';

const ID = 'virtual:bombomba-game';
const RESOLVED = '\0' + ID;

export default defineConfig({
  plugins: [{
    name: 'bombomba-game',
    resolveId: (id) => (id === ID ? RESOLVED : null),
    load(id) {
      if (id !== RESOLVED) return null;
      for (const f of gameFiles()) this.addWatchFile(f);
      return gameSource();
    },
    // O jogo guarda estado em variáveis do módulo: trocar só um pedaço não funciona, então recarrega a página.
    handleHotUpdate({ file, server }) {
      if (!file.replace(/\\/g, '/').startsWith(GAME_DIR.replace(/\\/g, '/'))) return;
      const mod = server.moduleGraph.getModuleById(RESOLVED);
      if (mod) server.moduleGraph.invalidateModule(mod);
      server.ws.send({ type: 'full-reload' });
      return [];
    },
  }],
});
