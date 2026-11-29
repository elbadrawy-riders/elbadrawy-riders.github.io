// Cloudflare Worker — جرس "أوردر مستني" للمناديب والتطبيق مقفول (Web Push)
// محتاج KV binding اسمه SUBS. مفاتيح VAPID بتتولد هنا أول مرة وبتتحفظ في KV (مفيش أسرار بتتكتب يدوي).
const PROJECT = 'elbadrawy-riders';
const ORIGINS = ['https://elbadrawy-riders.github.io', 'http://localhost:8766'];
const SUBJECT = 'mailto:elbadrawy-pharmacy@users.noreply.github.com';

const te = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
const cat = (...a) => { const n = a.reduce((x, y) => x + y.length, 0), o = new Uint8Array(n); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };

async function vapid(env) {
  let v = await env.SUBS.get('vapid', 'json');
  if (!v) {
    const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    v = { jwk: await crypto.subtle.exportKey('jwk', k.privateKey), pub: b64u(await crypto.subtle.exportKey('raw', k.publicKey)) };
    await env.SUBS.put('vapid', JSON.stringify(v));
  }
  return v;
}

// ---- Firebase ID token ----
let jwks = null, jwksAt = 0;
async function verifyToken(tok) {
  const [h, p, s] = (tok || '').split('.'); if (!s) throw new Error('bad token');
  const head = JSON.parse(new TextDecoder().decode(unb64u(h))), pay = JSON.parse(new TextDecoder().decode(unb64u(p)));
  if (!jwks || Date.now() - jwksAt > 3600e3) { jwks = (await (await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')).json()).keys; jwksAt = Date.now(); }
  const jwk = jwks.find(k => k.kid === head.kid); if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64u(s), te.encode(h + '.' + p));
  const now = Date.now() / 1000;
  if (!ok || pay.aud !== PROJECT || pay.iss !== 'https://securetoken.google.com/' + PROJECT || pay.exp < now || !pay.sub) throw new Error('invalid');
  return pay.sub;
}

// ---- Web Push (RFC 8291 aes128gcm + VAPID RFC 8292) ----
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}
export async function encrypt(sub, payload, salt = crypto.getRandomValues(new Uint8Array(16)), asKeys = null) {
  const uaPub = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const as = asKeys || await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(auth, ecdh, cat(te.encode('WebPush: info\0'), uaPub, asPub), 32);
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(te.encode(payload), new Uint8Array([2]))));
  const rs = new Uint8Array(4); new DataView(rs.buffer).setUint32(0, 4096);
  return cat(salt, rs, new Uint8Array([65]), asPub, ct);
}
async function vapidAuth(env, endpoint) {
  const v = await vapid(env), aud = new URL(endpoint).origin;
  const h = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), p = b64u(te.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT })));
  const key = await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(h + '.' + p));
  return `vapid t=${h}.${p}.${b64u(sig)}, k=${v.pub}`;
}
export async function sendPush(env, sub, data) {
  const body = await encrypt(sub, JSON.stringify(data));
  return fetch(sub.endpoint, { method: 'POST', headers: { Authorization: await vapidAuth(env, sub.endpoint), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '300', Urgency: 'high' }, body });
}

const json = (o, req, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'Content-Type': 'application/json', ...cors(req) } });
const cors = req => { const o = req.headers.get('Origin'); return ORIGINS.includes(o) ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } : {}; };

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) });
    try {
      if (u.pathname === '/vapid') return json({ key: (await vapid(env)).pub }, req);
      if (req.method !== 'POST') return json({ ok: true, service: 'riders-push' }, req);
      const b = await req.json(), uid = await verifyToken(b.token);
      if (u.pathname === '/sub') {
        if (!b.sub?.endpoint || !b.sub?.keys?.p256dh) return json({ error: 'sub' }, req, 400);
        await env.SUBS.put('s:' + uid, JSON.stringify({ sub: b.sub, branch: b.branch || '', ts: Date.now() }));
        return json({ ok: true }, req);
      }
      if (u.pathname === '/unsub') { await env.SUBS.delete('s:' + uid); return json({ ok: true }, req); }
      if (u.pathname === '/ring') {
        const br = String(b.branch || ''), last = +(await env.SUBS.get('r:' + br) || 0);
        if (Date.now() - last < 50000) return json({ ok: true, skipped: 'recent' }, req);
        await env.SUBS.put('r:' + br, String(Date.now()), { expirationTtl: 120 });
        const uids = [...new Set((b.uids || []).map(String))].slice(0, 30); let sent = 0;
        for (const id of uids) {
          const s = await env.SUBS.get('s:' + id, 'json'); if (!s) continue;
          const r = await sendPush(env, s.sub, { title: String(b.title || '🚨 أوردر مستني في الصيدلية').slice(0, 80), body: String(b.body || '').slice(0, 200), tag: 'late' });
          if (r.status === 404 || r.status === 410) await env.SUBS.delete('s:' + id); else if (r.ok) sent++;
        }
        return json({ ok: true, sent }, req);
      }
      return json({ error: 'path' }, req, 404);
    } catch (e) { return json({ error: String(e.message || e) }, req, 401); }
  }
};
