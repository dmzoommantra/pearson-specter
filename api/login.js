import { makeCookie } from '../lib/auth.js';
export const config = { runtime: 'edge' };
const tries = new Map();
export default async function handler(req) {
  if (req.method === 'POST' && new URL(req.url).searchParams.get('out') === '1')
    return new Response(null, { status: 303, headers: { location: '/login.html', 'set-cookie': 'zm_s=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict' } });
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const pw = process.env.DASH_PASSWORD;
  const ip = req.headers.get('x-forwarded-for') || 'x';
  const t = tries.get(ip) || { n: 0, at: 0 };
  if (t.n >= 5 && Date.now() - t.at < 10 * 60e3) return new Response(null, { status: 303, headers: { location: '/login.html?e=wait' } });
  const form = await req.formData();
  const given = String(form.get('password') || '');
  if (!pw || given.length !== pw.length || given !== pw) {
    tries.set(ip, { n: t.n + 1, at: Date.now() });
    return new Response(null, { status: 303, headers: { location: '/login.html?e=1' } });
  }
  tries.delete(ip);
  return new Response(null, { status: 303, headers: { location: '/', 'set-cookie': await makeCookie(pw) } });
}
