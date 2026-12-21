// Session cookie signed with HMAC keyed by the DASH_PASSWORD env var.
const enc = new TextEncoder();
async function key(secret) {
  return crypto.subtle.importKey('raw', enc.encode('zm:' + secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}
function hex(buf) { return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join(''); }
export async function sign(exp, secret) { return hex(await crypto.subtle.sign('HMAC', await key(secret), enc.encode(String(exp)))); }
export async function makeCookie(secret, days = 7) {
  const exp = Date.now() + days * 864e5;
  return `zm_s=${exp}.${await sign(exp, secret)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${days * 86400}`;
}
export async function valid(req, secret) {
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)zm_s=(\d+)\.([0-9a-f]{64})/);
  if (!m || +m[1] < Date.now()) return false;
  const good = await sign(m[1], secret);
  let d = 0; for (let i = 0; i < 64; i++) d |= good.charCodeAt(i) ^ m[2].charCodeAt(i);
  return d === 0;
}
