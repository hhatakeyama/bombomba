/* Entrega ao navegador o serviço de salas escolhido (NET_PROVIDER) e as chaves PÚBLICAS dele,
   lidas das variáveis de ambiente da Vercel. Valor fora do formato esperado vai vazio.
   Nunca coloque aqui a service_role do Supabase nem credenciais de administrador do Firebase. */
const OK = {
  apiKey: /^[A-Za-z0-9_-]{20,64}$/,
  authDomain: /^[a-z0-9.-]{3,253}$/,
  databaseURL: /^https:\/\/[a-z0-9.-]+\.(firebaseio\.com|firebasedatabase\.app)$/,
  projectId: /^[a-z0-9-]{3,64}$/,
  appId: /^[A-Za-z0-9:._-]{5,100}$/,
  url: /^https:\/\/[a-z0-9-]+\.supabase\.co$/,
  key: /^[A-Za-z0-9._-]{20,512}$/,
};
const pick = (name, re) => {
  const v = (process.env[name] || '').trim().replace(/\/+$/, '');
  return re.test(v) ? v : '';
};

export function buildConfig() {
  const provider = process.env.NET_PROVIDER === 'supabase' ? 'supabase' : 'firebase';
  return {
    provider,
    firebase: {
      apiKey: pick('FIREBASE_API_KEY', OK.apiKey),
      authDomain: pick('FIREBASE_AUTH_DOMAIN', OK.authDomain),
      databaseURL: pick('FIREBASE_DATABASE_URL', OK.databaseURL),
      projectId: pick('FIREBASE_PROJECT_ID', OK.projectId),
      appId: pick('FIREBASE_APP_ID', OK.appId),
    },
    supabase: {
      url: pick('SUPABASE_URL', OK.url),
      key: pick('SUPABASE_ANON_KEY', OK.key),
    },
  };
}

export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.status(200).send(`window.BOMBOMBA_CONFIG=${JSON.stringify(buildConfig())};`);
}
