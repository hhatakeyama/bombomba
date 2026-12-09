/* Chamada pela Vercel uma vez por dia (crons em vercel.json) para o Supabase gratuito não pausar por
   pouca atividade. Executa public.keepalive() (só "select 1"; SQL no README). Só aceita a chamada
   agendada, que leva o CRON_SECRET no cabeçalho Authorization. */
const SB_URL = /^https:\/\/[a-z0-9-]+\.supabase\.co$/;

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ ok: false });
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (process.env.SUPABASE_ANON_KEY || '').trim();
  if (!SB_URL.test(url) || !key) return res.status(500).json({ ok: false, error: 'config_missing' });
  const headers = { apikey: key, 'Content-Type': 'application/json' };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`; // chave anon antiga (JWT); a sb_publishable_ vai só no apikey
  try {
    const r = await fetch(`${url}/rest/v1/rpc/keepalive`, { method: 'POST', headers, body: '{}', signal: AbortSignal.timeout(10000) });
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok, status: r.status });
  } catch {
    return res.status(502).json({ ok: false });
  }
}
