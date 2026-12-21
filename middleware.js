import { valid } from './lib/auth.js';
export const config = { matcher: ['/((?!login\\.html|api/login|favicon|apple-touch-icon).*)'] };
export default async function middleware(req) {
  const pw = process.env.DASH_PASSWORD;
  if (!pw) return; // no password set yet: site stays open
  if (await valid(req, pw)) return;
  const u = new URL(req.url);
  if (u.pathname.startsWith('/api/')) return new Response(JSON.stringify({ error: 'Please log in' }), { status: 401, headers: { 'content-type': 'application/json' } });
  return Response.redirect(new URL('/login.html', req.url), 302);
}
