// Cloudflare Worker — جرس "أوردر مستني" للمناديب والتطبيق مقفول (Web Push)
// محتاج KV binding اسمه SUBS. مفاتيح VAPID بتتولد هنا أول مرة وبتتحفظ في KV (مفيش أسرار بتتكتب يدوي).
const PROJECT = 'elbadrawy-riders';
const ORIGINS = ['https://elbadrawy-riders.github.io', 'http://localhost:8766'];
const SUBJECT = 'mailto:elbadrawy-pharmacy@users.noreply.github.com';
const API_KEY = 'AIzaSyAS5ZaAyk2jPhXhsAyrAPxeUu734PjGG9g'; // مفتاح Firebase العام (نفس اللي في التطبيق)
const LATE_MIN = 10, MAX_MIN = 45; // بعد 45 د بيبطّل يرن (غالبًا الأوردر اتلغى)
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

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

async function ring(env, br, uidsIn, title, body) {
  const last = +(await env.SUBS.get('r:' + br) || 0);
  if (Date.now() - last < 50000) return { ok: true, skipped: 'recent' };
  await env.SUBS.put('r:' + br, String(Date.now()), { expirationTtl: 120 });
  const uids = [...new Set(uidsIn.map(String))].slice(0, 30); let sent = 0;
  for (const id of uids) {
    const s = await env.SUBS.get('s:' + id, 'json'); if (!s) continue;
    const r = await sendPush(env, s.sub, { title: String(title || '🚨 أوردر مستني في الصيدلية').slice(0, 80), body: String(body || '').slice(0, 200), tag: 'late' });
    if (r.status === 404 || r.status === 410) await env.SUBS.delete('s:' + id); else if (r.ok) sent++;
  }
  return { ok: true, sent };
}

// ---- قراءة Firestore بحساب "سيرفر الجرس" ----
async function botToken(env, refresh, fresh = false) {
  if (!fresh) { const c = await env.SUBS.get('botTok', 'json'); if (c && c.exp > Date.now() + 60000) return c.tok; }
  const bot = refresh ? { refresh } : await env.SUBS.get('bot', 'json'); if (!bot) throw new Error('no bot');
  const r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + API_KEY, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(bot.refresh) });
  const j = await r.json(); if (!j.id_token) throw new Error('token: ' + (j.error?.message || r.status));
  if (!refresh) await env.SUBS.put('botTok', JSON.stringify({ tok: j.id_token, exp: Date.now() + (+j.expires_in || 3600) * 1000 }));
  return j.id_token;
}
const fval = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null : 'mapValue' in v ? fdoc(v.mapValue) : 'arrayValue' in v ? (v.arrayValue.values || []).map(fval) : null;
const fdoc = d => Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, fval(v)]));
async function fsGet(tok, path) { const r = await fetch(`${FS}/${path}`, { headers: { Authorization: 'Bearer ' + tok } }); if (!r.ok) return null; return fdoc(await r.json()); }
async function fsAnd(tok, col, eqs) {
  const r = await fetch(`${FS}:runQuery`, { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: col }], where: { compositeFilter: { op: 'AND', filters: Object.entries(eqs).map(([f, v]) => ({ fieldFilter: { field: { fieldPath: f }, op: 'EQUAL', value: tof(v) } })) } } } }) });
  if (!r.ok) throw new Error(col + ' ' + r.status); return (await r.json()).filter(x => x.document).map(x => ({ id: x.document.name.split('/').pop(), ...fdoc(x.document) }));
}
async function fsQuery(tok, col, field, value, op = 'EQUAL') {
  const r = await fetch(`${FS}:runQuery`, { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: col }], ...(field ? { where: { fieldFilter: { field: { fieldPath: field }, op, value } } } : {}) } }) });
  if (!r.ok) throw new Error(col + ' ' + r.status); return (await r.json()).filter(x => x.document).map(x => ({ id: x.document.name.split('/').pop(), ...fdoc(x.document) }));
}
const workDay = (ms = Date.now()) => new Date(ms - 5 * 3600e3).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
const cairo = (ms, o) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', ...o }).format(new Date(ms));
const periodOf = ms => { const [y, m, d] = cairo(ms, { year: 'numeric', month: '2-digit', day: '2-digit' }).split('-'); return `${y}-${m}-${+d <= 15 ? 1 : 2}`; };
const tof = v => v == null ? { nullValue: null } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : Array.isArray(v) ? { arrayValue: { values: v.map(tof) } } : { stringValue: String(v) };
async function fsAdd(tok, col, obj) {
  const r = await fetch(`${FS}/${col}`, { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, tof(v)])) }) });
  if (!r.ok) throw new Error('write ' + r.status + ' ' + (await r.text()).slice(0, 120)); return (await r.json()).name.split('/').pop();
}
async function fsRange(tok, col, field, from) {
  const r = await fetch(`${FS}:runQuery`, { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: col }], where: { fieldFilter: { field: { fieldPath: field }, op: 'GREATER_THAN_OR_EQUAL', value: tof(from) } } } }) });
  if (!r.ok) throw new Error(col + ' ' + r.status); return (await r.json()).filter(x => x.document).map(x => ({ id: x.document.name.split('/').pop(), ...fdoc(x.document) }));
}
async function fsSet(tok, path, obj) {
  const mask = Object.keys(obj).map(k => 'updateMask.fieldPaths=' + encodeURIComponent(k)).join('&');
  const r = await fetch(`${FS}/${path}?${mask}`, { method: 'PATCH', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, tof(v)])) }) });
  if (!r.ok) throw new Error('set ' + r.status);
}
const BRANCH_LOC = { 'فيصل': [30.0192681, 31.1831278], 'الحدايق': [29.9659752, 31.0910488] };
const distM = (a, b) => { const R = 6371e3, t = Math.PI / 180, dLa = (b[0] - a[0]) * t, dLo = (b[1] - a[1]) * t, x = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
// 📍🚫 مندوب في الشيفت واللوكيشن بتاعه واقف أكتر من 5 د (التطبيق مقفول أو اللوكيشن مقفول)
// ⏰ مندوب غالباً نسي ينهي الشيفت: الشيفت مفتوح ومش في طلعة، والموبايل مبعتش مكانه بقاله أكتر من ساعة (أو بعيد عن الصيدلية ساعة)
async function forgotWatch(env, queue, live) { const now = Date.now();
  for (const q of queue.filter(q => q.state && q.state !== 'off' && q.state !== 'out')) { const uid = q.uid || q.id, l = live.find(x => x.id === uid); if (!l?.ts) continue;
    const age = (now - l.ts) / 60000; if (age < 60 || age > 16 * 60) continue;
    const key = `fg:${uid}:${Math.floor(l.ts / 60000)}`; if (await env.SUBS.get(key)) continue; await env.SUBS.put(key, '1', { expirationTtl: 86400 });
    const name = l.name || q.name || '', br = l.branch || q.branch || '';
    await tgSend(env, `⏰ <b>غالباً نسي ينهي الشيفت</b> — فرع ${br}\n${name}: الشيفت لسه مفتوح ومش في طلعة، وآخر مكان وصل من موبايله من <b>${Math.round(age)} دقيقة</b> (${hm12(l.ts)})\nلو مشي فعلاً عدّل نهاية الشيفت من «الترتيب والمرتب» ← الحضور`).catch(() => { });
    const s = await env.SUBS.get('s:' + uid, 'json'); if (s) await sendPush(env, s.sub, { title: '⏰ إنت لسه في الشيفت؟', body: 'لو خلصت شغلك افتح البرنامج ودوس «إنهاء الشيفت»', tag: 'forgot' }).catch(() => { }); } }
async function gpsWatch(env, tok, queue, live) {
  const now = Date.now();
  for (const q of queue.filter(q => q.state && q.state !== 'off')) {
    const uid = q.uid || q.id, l = live.find(x => x.id === uid); if (!l?.ts) continue;
    const pt = l.posTs || l.ts, age = (now - pt) / 60000; if (age < 5 || age > 240) continue; // posTs = وقت آخر مكان حقيقي (ts بقى نبضة البرنامج بس)
    if (q.state === 'ready' && l.lat && BRANCH_LOC[l.branch] && distM([l.lat, l.lng], BRANCH_LOC[l.branch]) < 250) continue; // قاعد في الصيدلية
    const min = Math.floor(age);
    if (min % 5 > 1) continue; // تنبيه عند 5 و10 و15... دقيقة (الفحص كل دقيقتين)
    await fsSet(tok, `violations/gps_${uid}_${pt}`, { uid, name: l.name || '', branch: l.branch || '', type: 'gps', start: l.ts, dur: min, src: 'server', day: workDay(l.ts), period: periodOf(l.ts) }).catch(() => { });
    const s = null; // 🔕 تنبيه اللوكيشن للمندوب متوقف (المخالفة بتتسجّل بس)
    if (s) await sendPush(env, s.sub, { title: '📍🚫 اللوكيشن عندك واقف!', body: `بقالك ${min} دقيقة من غير لوكيشن — ده مخالف وبيتسجّل عند المدير وممكن يتخصم منك. افتح التطبيق حالًا.`, tag: 'gps' }).catch(() => { });
  }
}
// ⏱️ الطلعات: المفروض قد إيه (نفس حساب التطبيق) — توصيل كل الأوردرات بالأقرب الأول + الرجوع
const DRIVE = { 'فيصل': {"إمبابة": 14.7, "بشتيل": 13.6, "البراجيل": 12.2, "البحر الأعظم": 10.0, "المنيب": 11.4, "الملك الصالح": 10.9, "المهندسين": 11.2, "العجوزة": 10.9, "المعتمدية": 6.2, "أرض اللواء": 12.1, "الكونيسة": 9.1, "الإخلاص": 7.2, "مشعل": 10.3, "أبو الهول": 15.3, "اللبيني هرم": 9.4, "المريوطية هرم": 10.6, "التلاتيني الجديد": 9.1, "نزلة السيسي": 11.4, "آخر فيصل": 10.1, "ساقية مكي": 9.7, "عز الدين عمر": 6.1, "الجيزة": 7.5, "شارع المحطة": 7.9, "الطوابق": 4.5, "ناهيا": 8.7, "سهل حمزة": 9.7, "المريوطية فيصل": 8.0, "اللبيني فيصل": 9.1, "الكوم الأخضر": 7.4, "العمرانية": 9.0, "المحولات": 7.7, "ترسا": 7.3, "التعاون هرم": 6.5, "بولاق الدكرور": 5.9, "الدقي": 8.0, "منشية البكاري": 9.9, "زنين": 3.0, "الطالبية هرم": 6.6, "المطبعة فيصل": 2.9, "حسن محمد": 5.7, "التعاون فيصل": 5.8, "مدكور هرم": 8.2, "خاتم المرسلين": 7.5, "مدينة عامر": 6.7, "الكفر": 3.5, "المساحة": 7.1, "الطالبية فيصل": 5.1, "أول فيصل": 4.6, "مدكور فيصل": 6.2, "العشرين": 0.7, "المساكن": 7.5, "تقسيم عمرو": 7.5}, 'الحدايق': {"منطقة ط": 1, "منطقة ح": 1.9, "منطقة ل": 2.0, "منطقة ك": 2.7, "منطقة ن": 3.8, "منطقة ع": 4.1, "منطقة س": 4.1, "منطقة هـ": 4.5, "منطقة د": 4.9, "منطقة و": 5.4, "منطقة ب": 5.7, "منطقة ص": 5.8, "منطقة ج": 6.0, "منطقة أ": 6.1, "منطقة ز": 6.2 } };
const SLOW = 1.7, HAND = 5;
let _cfg = null;
async function loadCfg(env, tok) { if (_cfg && Date.now() - _cfg.at < 10 * 60000) return _cfg;
  const [t, m] = await Promise.all([fsGet(tok, 'config/times').catch(() => null), fsGet(tok, 'config/main').catch(() => null)]);
  _cfg = { times: t?.zones || {}, zones: m?.zones || [], at: Date.now() }; return _cfg; }
function mkExp(cfg) { const zPts = z => (cfg.zones.find(x => x.n === z)?.p) ?? 5, T = cfg.times, k = (b, z) => (b || 'فيصل') + '|' + z;
  const del = (z, b) => T[k(b, z)]?.del ?? T[z]?.del ?? (DRIVE[b || 'فيصل']?.[z] != null ? Math.round(DRIVE[b || 'فيصل'][z] * SLOW + HAND) : Math.round(8 + zPts(z) * 2));
  const ret = (z, b) => T[k(b, z)]?.ret ?? T[z]?.ret ?? (DRIVE[b || 'فيصل']?.[z] != null ? Math.round(DRIVE[b || 'فيصل'][z] * SLOW + 2) : Math.round(5 + zPts(z) * 1.5));
  return list => { const l = [...list].sort((a, b) => del(a.zone, a.branch) - del(b.zone, b.branch)); let t = 0, prev = null;
    l.forEach(o => { const e = del(o.zone, o.branch); t += prev ? Math.max(HAND + 2, e - del(prev.zone, prev.branch) + HAND) : e; prev = o; }); return prev ? t + ret(prev.zone, prev.branch) : 0; }; }
const runOrders = (orders, uid) => orders.filter(o => o.uid === uid && !o.voided && o.status !== 'canceled' && o.tDep && !o.tRet && o.status !== 'returned');
async function pushAdmins(env, title, body, tag) { const list = await env.SUBS.list({ prefix: 's:' }); let n = 0;
  for (const k of list.keys) { const s = await env.SUBS.get(k.name, 'json'); if (s?.role !== 'admin') continue; const r = await sendPush(env, s.sub, { title, body, tag }).catch(() => null); if (r?.ok) n++; } return n; }
const hm12 = ms => new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(ms));
// 🚨 طلعة متأخرة أكتر من 10 د عن المفروض + مندوب بعد عن الصيدلية أكتر من 300 م من غير أوردرات
// ⚠️ مفيش قراية أوردرات هنا (عشان حصة Firestore): التطبيق بيكتب في queue وقت الخروج dep وexp (الوقت المتوقع بالدقايق)
async function tripWatch(env, tok, queue, live) { const now = Date.now(), act = queue.filter(q => q.state && q.state !== 'off'); if (!act.length) return;
  for (const q of act) { const uid = q.uid || q.id, l = live.find(x => x.id === uid), name = l?.name || q.name || '', br = l?.branch || q.branch || '';
    if (q.state === 'out') { if (!q.dep || !q.exp) continue; const dep = q.dep, e = q.exp, el = (now - dep) / 60000, over = Math.round(el - e);
      const lv = [40, 30, 20, 10].find(x => over >= x);
      if (lv && el < 300) { const key = `tl:${uid}:${dep}:${lv}`; if (!(await env.SUBS.get(key))) { await env.SUBS.put(key, '1', { expirationTtl: 86400 });
        const msg = `${name} خرج ${hm12(dep)} بـ ${q.n || ''} أوردر (${q.zones || ''}) — المفروض يرجع في ${Math.round(e)} د، وعدّى ${Math.round(el)} د (متأخر ${over} د)`;
        const H = { 10: '🟡 <b>طلعة متأخرة +10 د</b>', 20: '🟠🟠 <b>طلعة متأخرة +20 د</b>', 30: '🔴🔴🔴 <b>طلعة متأخرة +30 د</b>', 40: '🆘🆘🆘🆘 <b><u>طلعة متأخرة +40 د — اتصل بيه دلوقتي</u></b> 🆘🆘🆘🆘' }[lv];
        await pushAdmins(env, `🚨 طلعة متأخرة أكتر من ${lv} دقيقة`, msg, 'tl-' + uid + '-' + lv);
        // 📋 مش بيتبعت لحظي — بيتجمّع ويتبعت في رسالة واحدة الساعة 3 الفجر
        await env.SUBS.put(`tlg:${workDay(dep)}:${uid}:${dep}`, JSON.stringify({ name, br, dep, n: q.n || 0, zones: q.zones || '', e: Math.round(e), over, lv }), { expirationTtl: 3 * 86400 });
        if (lv === 10) await fsSet(tok, `violations/trip_${uid}_${dep}`, { uid, name, branch: br, type: 'tripLate', start: dep, dur: over, exp: Math.round(e), src: 'server', day: workDay(dep), period: periodOf(dep) }).catch(() => { }); } }
      continue; }
    // 📍 لازم المكان نفسه يكون جديد (مش آخر مكان قديم اتبعت مع نبضة البرنامج)
    if (q.state !== 'ready' || !l?.lat || !BRANCH_LOC[br] || now - (l.posTs || l.ts || 0) > 4 * 60000 || (l.acc || 0) > 150) continue;
    const dm = Math.round(distM([l.lat, l.lng], BRANCH_LOC[br])); if (dm <= 300) continue;
    const key = `aw:${uid}`; if (await env.SUBS.get(key)) continue; await env.SUBS.put(key, '1', { expirationTtl: 1200 });
    const msg = `${name} بعيد عن صيدلية ${br} بـ ${dm} متر ومعهوش أي أوردر متصوّر`;
    await pushAdmins(env, '🚨 مندوب خرج من غير أوردرات', msg, 'aw-' + uid);
    await tgSend(env, `🚨 <b>مندوب بره الصيدلية من غير أوردرات</b>\n${msg}\n📍 https://maps.google.com/?q=${l.lat},${l.lng}`).catch(() => { });
    const s = await env.SUBS.get('s:' + uid, 'json'); if (s) await sendPush(env, s.sub, { title: '🚨 إنت بعيد عن الصيدلية', body: `إنت على بعد ${dm} متر ومعكش أوردرات — ارجع الصيدلية فورًا. ده بيتسجّل عند المدير.`, tag: 'away' }).catch(() => { });
    await fsSet(tok, `violations/away_${uid}_${Math.floor(now / 1200000)}`, { uid, name, branch: br, type: 'away', start: now, dist: dm, src: 'server', day: workDay(now), period: periodOf(now) }).catch(() => { }); } }
// 📊 تقرير يومي على التيليجرام بتأخير الطلعات (الساعة 5 الصبح عن اليوم اللي خلص)
async function dailyTrips(env, tok) { const now = Date.now(), hm = cairo(now, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); if (!/^(05:(0[5-9]|[1-5]\d)|0[6-9]:\d\d|1[01]:\d\d)$/.test(hm)) return; // من 5:05 لحد 12 الضهر (لو فشل بيحاول تاني)
  const day = workDay(now - 6 * 3600e3), key = 'daily:' + day; if (await env.SUBS.get(key)) return;
  const cfg = await loadCfg(env, tok), exp = mkExp(cfg), raw = await fsRange(tok, 'orders', 'tOut', now - 46 * 3600e3), all = raw.filter(o => workDay(o.tOut) === day && !o.voided && o.status !== 'canceled' && o.tDep && o.tRet);
  const g = {}; all.forEach(o => (g[o.uid + '|' + o.tRet] ||= []).push(o));
  const T = Object.values(g).map(l => { const dep = Math.min(...l.map(o => o.tDep)), act = (l[0].tRet - dep) / 60000, e = exp(l.filter(o => o.tDel)); return { name: l[0].name, br: l[0].branch || 'فيصل', n: l.length, dep, act, e, over: act - e, zones: l.map(o => o.zone) }; }).filter(t => t.e > 0 && t.act > 0 && t.act < 240);
  const dayO = raw.filter(o => workDay(o.tOut) === day && !o.voided);
  if (!T.length && !dayO.length) { await env.SUBS.put(key, '1', { expirationTtl: 3 * 86400 }); return; }
  const lines = [`📊 <b>تأخير الطلعات — ${day}</b>`];
  for (const br of [...new Set(T.map(t => t.br))]) { const tb = T.filter(t => t.br === br), by = {};
    tb.forEach(t => { const r = by[t.name] ||= { n: 0, late: 0, mins: 0, exp: 0, act: 0 }; r.n++; r.exp += t.e; r.act += t.act; if (t.over >= 10) { r.late++; r.mins += t.over; } });
    const lateT = tb.filter(t => t.over >= 10).sort((a, b) => b.over - a.over);
    lines.push('', `🏥 <b>${br}</b> — ${tb.length} طلعة · ${lateT.length} متأخرة (+10 د) · إجمالي التأخير ${Math.round(lateT.reduce((x, t) => x + t.over, 0))} د`);
    Object.entries(by).sort((a, b) => b[1].mins - a[1].mins).forEach(([n, r]) => lines.push(`• ${n}: ${r.n} طلعة · ${r.late ? `🔴 ${r.late} متأخرة (${Math.round(r.mins)} د)` : '🟢 مفيش تأخير'} · الكفاءة ${Math.round(r.exp / r.act * 100)}%`));
    if (lateT.length) { lines.push('<i>أكتر الطلعات تأخير:</i>'); lateT.slice(0, 8).forEach(t => lines.push(`  ${t.name} · خرج ${hm12(t.dep)} · ${t.n} أوردر (${t.zones.join('، ')}) · المفروض ${Math.round(t.e)} د وعملها ${Math.round(t.act)} د (+${Math.round(t.over)})`)); } }
  // 🧾⏱️ تأخير التصوير: من ساعة طباعة الريسيت (اتقرت من الصورة) لحد ما المندوب صوّره
  const rd = dayO.filter(o => o.prT > 0).map(o => ({ ...o, dl: Math.max(0, Math.round((o.tOut - o.prT) / 60000)) }));
  if (dayO.length) { lines.push('', `🧾 <b>تأخير تصوير الريسيت</b> — اتقرا ${rd.length} من ${dayO.length}`);
    if (rd.length) { const c = a => rd.filter(o => o.dl > a).length; lines.push(`متوسط ${Math.round(rd.reduce((x, o) => x + o.dl, 0) / rd.length)} د · أكتر من 10: ${c(10)} · من 20: ${c(20)} · من 30: ${c(30)}`);
      const by = {}; rd.forEach(o => { const r = by[o.name] ||= { n: 0, s: 0, l: 0 }; r.n++; r.s += o.dl; if (o.dl > 10) r.l++; });
      Object.entries(by).sort((a, b) => b[1].s / b[1].n - a[1].s / a[1].n).forEach(([n, r]) => lines.push(`• ${n}: ${r.n} ريسيت · متوسط ${Math.round(r.s / r.n)} د${r.l ? ` · 🔴 ${r.l} أكتر من 10` : ''}`));
      // 🔎 سبب كل تأخير: المندوب كان فين ساعة الطباعة
      const shL = await fsRange(tok, 'shifts', 'start', now - 56 * 3600e3).catch(() => []), allO = raw;
      const outOf = (uid, t, id) => { const l = allO.filter(x => x.uid === uid && x.tDep && x.tDep <= t && (x.tRet || x.tDel || x.tDep + 3600e3) > t && x.id !== id); return l.length ? Math.max(...l.map(x => x.tRet || x.tDel || 0)) : 0; };
      const onSh = (uid, t) => shL.some(x => x.uid === uid && x.start <= t && (x.end || now) >= t);
      const late = rd.filter(o => o.dl > 10).map(o => { const back = outOf(o.uid, o.prT, o.id), br = o.branch || 'فيصل';
        const free = [...new Map(shL.filter(x => (x.branch || 'فيصل') === br && x.uid !== o.uid && x.start <= o.prT && (x.end || now) >= o.prT).map(x => [x.uid, x.name])).entries()].filter(([u]) => !outOf(u, o.prT, o.id)).map(([, n]) => n);
        const st = back ? 'out' : onSh(o.uid, o.prT) ? 'free' : 'off', after = back ? Math.round((o.tOut - back) / 60000) : 0;
        return { ...o, st, back, free, after, fault: st === 'free' || (st === 'out' && after > 10) }; });
      if (late.length) { const fl = late.filter(o => o.fault).sort((a, b) => b.dl - a.dl), dist = late.filter(o => !o.fault && o.free.length).length, none = late.filter(o => !o.fault && !o.free.length).length;
        lines.push(`🔎 ${late.length} متأخر: 🔴 على المندوب ${fl.length} · 🟠 توزيع (كان في مندوب فاضي) ${dist} · ⚪ مفيش مندوب فاضي ${none}`);
        if (fl.length) { lines.push('<i>🔴 التأخير على المندوب:</i>'); fl.slice(0, 12).forEach(o => lines.push(`  ${o.name} · ${o.amount || ''} ج ${o.zone || ''} · اتطبع ${hm12(o.prT)} · اتصوّر ${hm12(o.tOut)} · <b>${o.dl} د</b> · ${o.st === 'free' ? `كان فاضي${o.free.length ? ` (فاضي معاه: ${o.free.join('، ')})` : ''}` : `رجع ${hm12(o.back)} وصوّر بعدها بـ ${o.after} د`}`)); } } } }
  await tgSend(env, lines.join('\n')); await env.SUBS.put(key, '1', { expirationTtl: 3 * 86400 }); }
// 🔒 تنبيه فوري على التليجرام بالتعديلات الخطيرة من الدكاترة (من سجل التعديلات)
async function auditWatch(env, tok) { const now = Date.now(); let last = +(await env.SUBS.get('audLast')) || 0; if (!last) { await env.SUBS.put('audLast', String(now)); return; }
  // 💾 KV: audLast كل 15 دقيقة بس، والتعديل الخطير بيتعلّم عليه (au:) عشان ميتبعتش مرتين
  const l = (await fsRange(tok, 'audit', 'ts', last - 3 * 60000)).sort((a, b) => a.ts - b.ts);
  if (now - last >= 15 * 60000) await env.SUBS.put('audLast', String(now));
  const r = []; for (const x of l.filter(x => x.risky)) { const k = 'au:' + x.id; if (await env.SUBS.get(k)) continue; await env.SUBS.put(k, '1', { expirationTtl: 86400 }); r.push(x); } if (!r.length) return;
  const lines = [`🔒 <b>تعديلات محتاجة تاخد بالك منها (${r.length})</b>`];
  r.slice(0, 15).forEach(x => lines.push(`• <b>${x.by || '؟'}</b> ${hm12(x.ts)} — ${x.text || ''}${x.riderName ? ` · المندوب ${x.riderName}` : ''}${x.tag ? ` · ${x.tag}` : ''}${x.branch ? ` · ${x.branch}` : ''}`));
  if (r.length > 15) lines.push(`و${r.length - 15} كمان — شوفهم في الأخطاء ← سجل التعديلات`);
  await tgSend(env, lines.join('\n'), true); }
// ⚠️ بلاغات المناديب الجديدة + 📍 اختلاف المنطقة (كل دقيقتين — بيقرا الجديد بس)
async function newWatch(env, tok) { const now = Date.now(), last = +(await env.SUBS.get('nwLast')) || now - 5 * 60000, from = last - 3 * 60000;
  const [iss, ords] = await Promise.all([fsRange(tok, 'issues', 'ts', from), fsRange(tok, 'orders', 'tOut', from)]);
  for (const i of iss) { const k = 'ni:' + i.id; if (i.done || await env.SUBS.get(k)) continue; await env.SUBS.put(k, '1', { expirationTtl: 3 * 86400 });
    await tgSend(env, `⚠️ <b>بلاغ مندوب</b> — فرع ${i.branch || ''}\n${i.name || ''} · ${i.zone || ''} · ${i.amount || ''} ج\n${[i.kind, i.note].filter(Boolean).join(' — ')}`).catch(() => { }); }
  for (const o of ords.filter(o => o.zoneConflict && !o.voided && !o.zcSeen)) { const k = 'nz:' + o.id; if (await env.SUBS.get(k)) continue; await env.SUBS.put(k, '1', { expirationTtl: 3 * 86400 }); const z = o.zoneConflict;
    await tgSend(env, `📍 <b>اختلاف منطقة</b> — فرع ${o.branch || ''}\n${o.name || ''} سجّل العميل <b>${o.zone || ''}</b> (${o.pts ?? '?'} نقطة)\nقبل كده: <b>${z.prev || ''}</b>${z.prevBy ? ` — سجّله ${z.prevBy}` : ''}\n${o.phone || ''} · ${o.amount || ''} ج`).catch(() => { }); }
  const [als, msgs] = await Promise.all([fsRange(tok, 'alerts', 'ts', from).catch(() => []), fsRange(tok, 'messages', 'ts', from).catch(() => [])]);
  for (const a of als.filter(a => a.type === 'far')) { const k = 'na:' + a.id; if (await env.SUBS.get(k)) continue; await env.SUBS.put(k, '1', { expirationTtl: 3 * 86400 });
    await tgSend(env, `📍 <b>سلّم بعيد عن مكان العميل</b> — فرع ${a.branch || ''}\n${a.name || ''} · ${a.zone || ''} · ${a.amount || ''} ج\nعلى بعد <b>${a.dist >= 1000 ? (a.dist / 1000).toFixed(1) + ' كم' : a.dist + ' متر'}</b> من مكان العميل المتسجّل\n📍 https://maps.google.com/?q=${a.lat},${a.lng}`).catch(() => { }); }
  for (const m of msgs.filter(m => !m.action && m.text && CHAT_KEY.test(m.text))) { const k = 'nm:' + m.id; if (await env.SUBS.get(k)) continue; await env.SUBS.put(k, '1', { expirationTtl: 3 * 86400 });
    const who = m.from === 'rider' ? `🛵 ${m.riderName || m.by || ''} → الصيدلية` : `💊 ${m.by || 'الصيدلية'} → ${m.riderName || ''}`;
    await tgSend(env, `💬 <b>رسالة مهمة</b> — فرع ${m.branch || ''}\n${who}${m.orderZone ? ` · أوردر ${m.orderZone}` : ''}\n«${String(m.text).slice(0, 300)}»`).catch(() => { }); }
  const hs = await fsRange(tok, 'handovers', 'ts', from).catch(() => []);
  for (const h of hs) { const k = 'nh:' + h.id; if (await env.SUBS.get(k)) continue; await env.SUBS.put(k, '1', { expirationTtl: 3 * 86400 });
    await tgSend(env, `💵 <b>تسليم فلوس للصيدلية</b> — فرع ${h.branch || ''}\n${h.name || ''} بيقول سلّم <b>${h.amount || 0} ج</b> الساعة ${hm12(h.ts)}${h.confirmed === true ? ' · ✅ الدكتور أكّد' : h.confirmed === false ? ' · ❌ الدكتور رفض' : ' · ⏳ مستني تأكيد الدكتور'}`).catch(() => { }); }
  // 💾 KV: المؤشر بيتكتب كل 15 دقيقة بس — علامات ni:/nz:/na:/nm:/nh: هي اللي بتمنع التكرار
  if (now - last >= 15 * 60000) await env.SUBS.put('nwLast', String(now)); }
// 📋 الطلعات المتأخرة: رسالة واحدة الساعة 3 الفجر
async function lateDigest(env) { const now = Date.now(); if (cairo(now, { hour: '2-digit', hourCycle: 'h23' }) !== '03') return;
  const day = workDay(now), sk = 'tlsent:' + day; if (await env.SUBS.get(sk)) return;
  const keys = []; let cur; do { const r = await env.SUBS.list({ prefix: `tlg:${day}:`, cursor: cur }); keys.push(...r.keys.map(k => k.name)); cur = r.list_complete ? null : r.cursor; } while (cur);
  const L = (await Promise.all(keys.map(k => env.SUBS.get(k, 'json')))).filter(Boolean).sort((a, b) => b.over - a.over);
  await env.SUBS.put(sk, '1', { expirationTtl: 3 * 86400 }); if (!L.length) return tgSend(env, `✅ <b>الطلعات المتأخرة — ${day}</b>\nمفيش طلعات اتأخرت أكتر من 10 دقايق 👌`);
  const ic = x => x >= 40 ? '🆘' : x >= 30 ? '🔴' : x >= 20 ? '🟠' : '🟡', by = {}; L.forEach(t => { (by[t.name] ||= []).push(t); });
  const lines = [`📋 <b>الطلعات المتأخرة — ${day}</b> (${L.length} طلعة)`, ''];
  Object.entries(by).sort((a, b) => b[1].length - a[1].length).forEach(([nm, l]) => { lines.push(`<b>${nm}</b> — ${l.length} طلعة`); l.sort((a, b) => a.dep - b.dep).forEach(t => lines.push(`${ic(t.over)} ${hm12(t.dep)} · ${t.n} أوردر (${t.zones}) · متأخر <b>${t.over} د</b> عن ${t.e} د${t.br ? ' · ' + t.br : ''}`)); lines.push(''); });
  await tgSend(env, lines.join('\n').slice(0, 4000)); }
// 💬 كلام مهم في المحادثات بين الصيدلية والمندوب
const CHAT_KEY = /ارجع|إرجع|رجع|مرتجع|الغ|إلغ|لغى|ملغ|مشكل|رافض|مش عايز|مش عاوز|مش موجود|مبيردش|مش بيرد|ما بيردش|مقفول|ناقص|غلط|شكو|زعلان|اتخانق|خناق|حادث|اتسرق|سرق|عطل|عطلان|بنزين|فلوس|باقي|الباقي|فكة|اتأخر|متأخر|بسرعة|استعجل|ضروري|حالا|فورا|فوراً|بيشتكي|اشتكى|كسر|مكسور|وقع/;
// ✈️ تليجرام (أساسي)
async function tgApi(tok, method, body) { const r = await fetch(`https://api.telegram.org/bot${tok}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }); return r.json(); }
async function tgSend(env, text, silent) { const tg = await env.SUBS.get('tg', 'json'); if (!tg?.bot || !tg.chats?.length) return 0; let n = 0;
  for (const c of tg.chats) { const r = await tgApi(tg.bot, 'sendMessage', { chat_id: c.id, text, parse_mode: 'HTML', disable_web_page_preview: true, ...(silent ? { disable_notification: true } : {}) }).catch(() => null); if (r?.ok) n++; } return n; }
async function isAdminUid(env, uid) { const tok = await botToken(env); const me = await fsGet(tok, 'users/' + uid); return me?.role === 'admin'; }

// 📊 ملخص الأسبوع → إشعار للمدير
async function weekly(env) {
  const tok = await botToken(env), now = Date.now(), from = workDay(now - 7 * 86400e3), to = workDay(now - 86400e3);
  const pr = (await fsRange(tok, 'prints', 'day', from)).filter(p => p.day <= to);
  const ordsAll = (await fsRange(tok, 'orders', 'tOut', now - 8 * 86400e3)).filter(o => workDay(o.tOut) >= from && workDay(o.tOut) <= to), ords = ordsAll.filter(o => !o.voided);
  const CANR = { late: 'اتأخرنا عليه', change: 'هيزوّد/هيغيّر', absent: 'مش موجود' }, cans = ordsAll.filter(o => o.status === 'canceled'), canG = {};
  cans.forEach(o => { const k = CANR[o.canReason] || o.canReason || 'من غير سبب'; const g = canG[k] ||= { n: 0, v: 0 }; g.n++; g.v += +o.amount || 0; });
  const farN = ords.filter(o => o.farDel).length, missP = pr.filter(p => p.auto && !p.taken).length;
  const tk = pr.filter(p => p.taken && p.takenAt), w = tk.map(p => (p.takenAt - p.ts) / 60000), late = w.filter(x => x > LATE_MIN).length;
  const oById = Object.fromEntries(ords.map(o => [o.id, o])), dl = tk.map(p => oById[p.orderId]?.tDel ? (oById[p.orderId].tDel - p.ts) / 60000 : null).filter(x => x != null);
  const hrs = {}; tk.forEach((p, i) => { const h = +cairo(p.ts, { hour: '2-digit', hour12: false }) % 24; (hrs[h] ||= []).push(w[i]); });
  const worst = Object.entries(hrs).filter(([, l]) => l.length >= 3).map(([h, l]) => [h, l.filter(x => x > LATE_MIN).length / l.length]).sort((a, b) => b[1] - a[1])[0];
  const withP = ords.filter(o => 'noPrint' in o), comp = withP.length ? Math.round(withP.filter(o => !o.noPrint).length / withP.length * 100) : null;
  const cnt = {}; ords.forEach(o => cnt[o.name] = (cnt[o.name] || 0) + 1); const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
  const r1 = x => Math.round(x * 10) / 10, pc = (a, b) => b ? Math.round(a / b * 100) : 0;
  // ⏳ ساعات المناديب الفاضية: ساعات الشيفت - ساعات المشاوير
  const shs = (await fsRange(tok, 'shifts', 'start', now - 8 * 86400e3).catch(() => [])).filter(x => workDay(x.start) >= from && workDay(x.start) <= to);
  const onH = shs.reduce((a, x) => a + Math.max(0, Math.min(x.end || now, x.start + 14 * 3600e3) - x.start), 0) / 3600e3;
  const runs = {}; ords.forEach(o => { const k = o.uid + ':' + (o.tRet || o.tDel || o.tOut); (runs[k] ||= []).push(o); });
  const busyH = Object.values(runs).reduce((a, l) => a + Math.min(3 * 3600e3, Math.max(0, Math.max(...l.map(o => o.tRet || o.tDel || o.tOut)) - Math.min(...l.map(o => o.tOut)))), 0) / 3600e3;
  const nDays = new Set(shs.map(x => workDay(x.start))).size || 1, idleDay = Math.max(0, (onH - busyH) / nDays);
  const trk = (await fsRange(tok, 'track', 'day', from).catch(() => [])).filter(t => t.day <= to && t.rating), avgR = trk.length ? trk.reduce((a, t) => a + t.rating, 0) / trk.length : 0;
  const vio = (await fsRange(tok, 'violations', 'day', from).catch(() => [])).filter(v => v.day <= to), vg = {};
  vio.forEach(v => { const r = vg[v.name] ||= { gpsM: 0, stops: 0, noRep: 0, dep: 0 }; if (v.type === 'gps') r.gpsM += +v.dur || 0; else if (v.type === 'dep') r.dep++; else { r.stops++; if (v.noReply && !v.reply) r.noRep++; } });
  const vtxt = Object.entries(vg).sort((a, b) => (b[1].gpsM + b[1].stops * 8) - (a[1].gpsM + a[1].stops * 8)).slice(0, 4).map(([n, r]) => `${n}: ${[r.gpsM ? `لوكيشن ${r.gpsM} د` : '', r.stops ? `${r.stops} وقفة` : '', r.noRep ? `${r.noRep} ما ردّش` : '', r.dep ? `${r.dep} خروج متأخر` : ''].filter(Boolean).join('، ')}`).join(' | ');
  const parts = [`${ords.length} أوردر`, tk.length ? `انتظار ${r1(w.reduce((a, b) => a + b, 0) / w.length)} د · متأخر ${pc(late, tk.length)}%` : '', dl.length ? `توصيل ${r1(dl.reduce((a, b) => a + b, 0) / dl.length)} د · فوق 40 د ${pc(dl.filter(x => x > 40).length, dl.length)}%` : '', comp != null ? `التزام الطباعة ${comp}%` : '', shs.length ? `⏳ ${r1(idleDay)} ساعة مندوب فاضية يوميًا` : '', trk.length ? `⭐ تقييم العملا ${r1(avgR)} (${trk.length})` : '', worst && worst[1] > 0 ? `أسوأ ساعة ${worst[0]}:00` : '', top ? `الأكتر أوردرات: ${top[0]} (${top[1]})` : '', vtxt ? `🚦 مخالفات — ${vtxt}` : ''].filter(Boolean), body = parts.join(' · ');
  const list = await env.SUBS.list({ prefix: 's:' }); let sent = 0;
  for (const k of list.keys) { const s = await env.SUBS.get(k.name, 'json'); if (!s || s.role !== 'admin') continue; const r = await sendPush(env, s.sub, { title: `📊 ملخص الأسبوع (${from} → ${to}) — دوس للتفاصيل`, body, tag: 'weekly', url: '/?go=report' }); if (r.ok) sent++; else if (r.status === 404 || r.status === 410) await env.SUBS.delete(k.name); }
  // ✈️ تليجرام: نفس التقرير بالتفصيل
  const idleCost = shs.length ? Math.round(idleDay * 69) : 0;
  const lateMins = dl.reduce((a, x) => a + Math.max(0, x - 40), 0), lateCost = Math.round(lateMins * 69 / 60);
  const metrics = [`🧾 الأوردرات: <b>${ords.length}</b>`,
    tk.length ? `⏱ متوسط انتظار الأوردر في الصيدلية: <b>${r1(w.reduce((a, b) => a + b, 0) / w.length)} د</b> — متأخر (+${LATE_MIN} د): <b>${pc(late, tk.length)}%</b>` : '',
    dl.length ? `🚚 متوسط التوصيل للعميل: <b>${r1(dl.reduce((a, b) => a + b, 0) / dl.length)} د</b> — فوق 40 د: <b>${pc(dl.filter(x => x > 40).length, dl.length)}%</b>` : '',
    comp != null ? `🖨 التزام الدكاترة بـ "طبعت أوردر": <b>${comp}%</b>` : '',
    shs.length ? `⏳ ساعات مناديب فاضية: <b>${r1(idleDay)} ساعة/يوم</b> (~${idleCost} ج/يوم)` : '',
    trk.length ? `⭐ تقييم العملا: <b>${r1(avgR)} من 5</b> (${trk.length} تقييم)` : '',
    worst && worst[1] > 0 ? `🔴 أسوأ ساعة في التأخير: <b>${worst[0]}:00</b>` : '',
    top ? `🏆 أكتر مندوب أوردرات: <b>${top[0]}</b> (${top[1]})` : '',
    lateMins ? `💸 دقايق تأخير فوق الـ 40 د: <b>${Math.round(lateMins)} د</b> (~${lateCost} ج من وقت المناديب)` : '',
    cans.length ? `✖ إلغاءات: <b>${cans.length}</b> — ${Object.entries(canG).map(([k, g]) => `${k} ${g.n} (${Math.round(g.v)} ج)`).join(' · ')}` : '',
    farN ? `📍 تسليم بعيد عن مكان العميل: <b>${farN}</b> أوردر` : '',
    missP ? `🧾 فواتير توصيل اتطبعت ومحدش صوّرها: <b>${missP}</b>` : ''].filter(Boolean);
  const tgText = [`📊 <b>تقرير الأسبوع — صيدليات خالد البدراوي</b>`, `🗓 من ${from} لـ ${to}`, '', ...metrics,
    ...(vtxt ? ['', '🚦 <b>المخالفات</b>', ...vtxt.split(' | ').map(x => '• ' + x)] : []),
    '', '📱 التفاصيل كاملة: https://elbadrawy-riders.github.io/?go=report'].join('\n');
  const tgSent = await tgSend(env, tgText);
  await env.SUBS.put('weekly', JSON.stringify({ ts: now, body, sent, tgSent }));
}
async function cron(env) {
  if (!(await env.SUBS.get('bot'))) return;
  try {
    const tok = await botToken(env), day = workDay(), now = Date.now();
    // 💰 توفير قراية Firestore: المناديب الشغالين بس، والمتابعة كل دقيقتين
    const even = new Date().getUTCMinutes() % 2 === 0; let queueAll = null;
    const getQ = async () => queueAll ||= await fsQuery(tok, 'queue', 'state', { stringValue: 'off' }, 'NOT_EQUAL');
    let gpsErr = null;
    if (even && (await getQ()).length) { const live = await fsQuery(tok, 'live', 'onShift', { booleanValue: true }).catch(() => []);
      await gpsWatch(env, tok, queueAll, live).catch(e => { gpsErr = 'gps: ' + (e.message || e); });
      await forgotWatch(env, queueAll, live).catch(e => { gpsErr = 'forgot: ' + (e.message || e); });
      await tripWatch(env, tok, queueAll, live).catch(e => { gpsErr = 'trip: ' + (e.message || e); }); }
    await dailyTrips(env, tok).catch(e => { gpsErr = 'daily: ' + (e.message || e); });
    // 🔕 تنبيه «تعديلات محتاجة تاخد بالك منها» متوقف (توفير قراءات فايربيس) — السجل نفسه لسه في البرنامج
    // if (!even) await auditWatch(env, tok).catch(e => { gpsErr = 'audit: ' + (e.message || e); });
    await lateDigest(env).catch(e => { gpsErr = 'digest: ' + (e.message || e); });
    if (!even) await newWatch(env, tok).catch(async e => { gpsErr = 'new: ' + (e.message || e); await env.SUBS.put('nwErr', gpsErr.slice(0, 120) + ' @' + new Date().toISOString()); });
    // 💰 النهارده بس (مش كل الطباعات القديمة اللي محدش خدها)
    const late = (await fsAnd(tok, 'prints', { day, taken: false })).filter(p => now - p.ts > LATE_MIN * 60000 && now - p.ts < MAX_MIN * 60000);
    if (late.length) {
      const queue = await getQ();
      const byBr = {}; late.forEach(p => (byBr[p.branch || ''] ||= []).push(p));
      for (const [br, l] of Object.entries(byBr)) {
        const uids = queue.filter(q => (q.branch || '') === br && q.state && q.state !== 'off').map(q => q.uid || q.id);
        const mins = Math.round((now - Math.min(...l.map(p => p.ts))) / 60000);
        await ring(env, br, uids, '🚨 أوردر مستني في الصيدلية', `فيه ${l.length} أوردر مستني من ${mins} دقيقة — ارجع بسرعة!`);
      }
    }
    // 💾 KV: lastCron/lastErr كل 30 دقيقة (والمسح بس لو فيه خطأ متسجّل)
    if (new Date().getUTCMinutes() % 30 === 0) { await env.SUBS.put('lastCron', String(now)); if (gpsErr) await env.SUBS.put('lastErr', gpsErr.slice(0, 120)); else if (await env.SUBS.get('lastErr')) await env.SUBS.delete('lastErr'); }
  } catch (e) { if (new Date().getUTCMinutes() % 30 === 0 || !(await env.SUBS.get('lastErr'))) { await env.SUBS.put('lastErr', String(e.message || e).slice(0, 120)); await env.SUBS.put('lastCron', String(Date.now())); } }
}

const json = (o, req, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'Content-Type': 'application/json', ...cors(req) } });
const cors = req => { const o = req.headers.get('Origin'); return ORIGINS.includes(o) ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } : {}; };

export default {
  async scheduled(ev, env, ctx) { ctx.waitUntil(ev.cron === '0 8 * * 6' ? weekly(env).catch(e => env.SUBS.put('lastErr', 'weekly: ' + String(e.message || e).slice(0, 100))) : cron(env)); },
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) });
    try {
      if (u.pathname === '/vapid') return json({ key: (await vapid(env)).pub }, req);
      if (u.pathname === '/status') return json({ bot: !!(await env.SUBS.get('bot')), lastCron: +(await env.SUBS.get('lastCron') || 0), lastErr: await env.SUBS.get('lastErr') }, req);
      if (req.method !== 'POST') return json({ ok: true, service: 'riders-push' }, req);
      const b = await req.json();
      if (u.pathname === '/print') {
        const dk = await env.SUBS.get('dk:' + String(b.key || ''), 'json'); if (!dk) return json({ error: 'bad key' }, req, 403);
        if (b.test) return json({ ok: true, branch: dk.branch }, req);
        const tok = await botToken(env), now = Date.now(), ts = Math.min(now, Math.max(now - 30 * 60000, +b.ts || now)), doc = String(b.doc || '').slice(0, 120);
        const cfg = await fsGet(tok, 'config/main'), live = !!(cfg?.autoPrint || {})[dk.branch], delivery = b.delivery === true ? true : b.delivery === false ? false : null;
        const counted = live && delivery === true;
        await fsAdd(tok, 'printlog', { branch: dk.branch, ts, day: workDay(ts), doc, printer: String(b.printer || '').slice(0, 80), pc: String(b.pc || '').slice(0, 40), delivery, readable: !!b.readable, note: String(b.note || '').slice(0, 60), size: +b.size || 0, live, counted });
        if (!counted) return json({ ok: true, logged: true, counted: false, delivery }, req);
        // نفس الفاتورة اتطبعت تاني خلال 15 د = إعادة طباعة، مش أوردر جديد
        if (doc && !/^(print|document|untitled|مستند)/i.test(doc)) {
          const same = (await fsRange(tok, 'prints', 'ts', now - 15 * 60000)).filter(p => p.branch === dk.branch && p.doc === doc);
          if (same.length) return json({ ok: true, skipped: 'reprint' }, req);
        }
        const queue = await fsQuery(tok, 'queue'), qb = queue.filter(q => (q.branch || '') === dk.branch && q.state && q.state !== 'off'), ready = qb.filter(q => q.state === 'ready');
        const id = await fsAdd(tok, 'prints', { branch: dk.branch, ts, day: workDay(ts), period: periodOf(ts), by: '🖨️ الطابعة', taken: false, auto: true, doc, printer: String(b.printer || '').slice(0, 80), pc: String(b.pc || '').slice(0, 40), onShift: qb.length, ready: ready.length, readyUids: ready.map(q => q.uid || q.id) });
        return json({ ok: true, id }, req);
      }
      const uid = await verifyToken(b.token);
      if (u.pathname === '/devkey') {
        if (!(await isAdminUid(env, uid))) return json({ error: 'admin only' }, req, 403);
        const key = [...crypto.getRandomValues(new Uint8Array(20))].map(x => x.toString(16).padStart(2, '0')).join('');
        await env.SUBS.put('dk:' + key, JSON.stringify({ branch: String(b.branch || ''), by: uid, ts: Date.now() }));
        return json({ ok: true, key }, req);
      }
      if (u.pathname === '/tg') {
        if (!(await isAdminUid(env, uid))) return json({ error: 'admin only' }, req, 403);
        let tg = await env.SUBS.get('tg', 'json') || {};
        if (b.action === 'set') { const me = await tgApi(String(b.botToken || '').trim(), 'getMe'); if (!me?.ok) return json({ error: 'الكود غلط' }, req, 400);
          tg = { bot: String(b.botToken).trim(), name: me.result.username, chats: tg.chats || [] }; await env.SUBS.put('tg', JSON.stringify(tg)); return json({ ok: true, name: tg.name }, req); }
        if (!tg.bot) return json({ error: 'حط كود البوت الأول' }, req, 400);
        if (b.action === 'link') { const up = await tgApi(tg.bot, 'getUpdates', { limit: 100 }); const found = new Map((tg.chats || []).map(c => [c.id, c]));
          (up.result || []).forEach(x => { const c = x.message?.chat; if (c && c.type === 'private') found.set(c.id, { id: c.id, name: [c.first_name, c.last_name].filter(Boolean).join(' ') || c.username || '' }); });
          tg.chats = [...found.values()]; await env.SUBS.put('tg', JSON.stringify(tg));
          for (const c of tg.chats) await tgApi(tg.bot, 'sendMessage', { chat_id: c.id, text: '✅ اتربطت بتقارير صيدليات خالد البدراوي — هيوصلك تقرير كل سبت الساعة 10 الصبح.' }).catch(() => { });
          return json({ ok: true, chats: tg.chats }, req); }
        if (b.action === 'unlink') { tg.chats = (tg.chats || []).filter(c => c.id !== b.id); await env.SUBS.put('tg', JSON.stringify(tg)); return json({ ok: true, chats: tg.chats }, req); }
        if (b.action === 'status') return json({ ok: true, name: tg.name, chats: tg.chats || [] }, req);
        return json({ error: 'action' }, req, 400);
      }
      if (u.pathname === '/weekly') { if (!(await isAdminUid(env, uid))) return json({ error: 'admin only' }, req, 403); await weekly(env); return json({ ok: true, ...(await env.SUBS.get('weekly', 'json')) }, req); }
      if (u.pathname === '/sub') {
        if (!b.sub?.endpoint || !b.sub?.keys?.p256dh) return json({ error: 'sub' }, req, 400);
        await env.SUBS.put('s:' + uid, JSON.stringify({ sub: b.sub, branch: b.branch || '', role: b.role || 'rider', ts: Date.now() }));
        return json({ ok: true }, req);
      }
      if (u.pathname === '/unsub') { await env.SUBS.delete('s:' + uid); return json({ ok: true }, req); }
      if (u.pathname === '/ring') return json(await ring(env, String(b.branch || ''), b.uids || [], b.title, b.body), req);
      if (u.pathname === '/msg') {
        const lk = 'm:' + uid, last = +(await env.SUBS.get(lk) || 0); if (Date.now() - last < 8000) return json({ ok: true, skipped: 'recent' }, req);
        await env.SUBS.put(lk, String(Date.now()), { expirationTtl: 60 });
        const br = String(b.branch || ''), list = await env.SUBS.list({ prefix: 's:' }); let sent = 0;
        for (const k of list.keys) { const s = await env.SUBS.get(k.name, 'json'); if (!s) continue; if (br === '__admin__' ? s.role !== 'admin' : (s.role !== 'staff' || (s.branch !== br && s.branch !== 'الكل'))) continue;
          const r = await sendPush(env, s.sub, { title: String(b.title || '💬 رسالة من مندوب').slice(0, 80), body: String(b.body || '').slice(0, 200), tag: 'msg-' + uid });
          if (r.status === 404 || r.status === 410) await env.SUBS.delete(k.name); else if (r.ok) sent++; }
        return json({ ok: true, sent }, req);
      }
      if (u.pathname === '/setbot') {
        const tok = await botToken(env, b.refresh, true);
        const me = await fsGet(tok, 'users/' + uid); if (me?.role !== 'admin') return json({ error: 'admin only' }, req, 403);
        await env.SUBS.put('bot', JSON.stringify({ refresh: b.refresh, botUid: b.botUid || '', by: uid, ts: Date.now() }));
        await env.SUBS.delete('botTok'); await env.SUBS.delete('lastErr');
        return json({ ok: true }, req);
      }
      return json({ error: 'path' }, req, 404);
    } catch (e) { return json({ error: String(e.message || e) }, req, 401); }
  }
};
