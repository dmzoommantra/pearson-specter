import { valid } from '../lib/auth.js';
export const config = { runtime: 'edge' };
const BASE = 'https://n8n.srv1661266.hstgr.cloud/api/v1';
const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export default async function handler(req) {
  const pw = process.env.DASH_PASSWORD;
  if (pw && !(await valid(req, pw))) return j({ error: 'Please log in' }, 401);
  const key = process.env.N8N_API_KEY;
  if (!key) return j({ error: 'Check not connected yet (n8n key pending)' });
  const wf = new URL(req.url).searchParams.get('wf') || '';
  if (!/^[A-Za-z0-9]{10,20}$/.test(wf)) return j({ error: 'Bad workflow id' }, 400);
  const h = { 'X-N8N-API-KEY': key, accept: 'application/json' };
  try {
    const [w, e] = await Promise.all([
      fetch(`${BASE}/workflows/${wf}`, { headers: h }).then(r => r.json()),
      fetch(`${BASE}/executions?workflowId=${wf}&limit=1`, { headers: h }).then(r => r.json())
    ]);
    const x = (e.data || [])[0] || {};
    return j({ name: w.name, active: !!w.active, last: x.startedAt || null, status: x.status || null });
  } catch (err) { return j({ error: 'Could not reach n8n' }); }
}
