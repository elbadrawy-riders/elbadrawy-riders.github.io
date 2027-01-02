var _a, _b;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s != null ? s : "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const app = $("#app");
const LOGO = (big) => `<img class="logo${big ? " big" : ""}" src="icon-192.png" onerror="this.onerror=null" alt="صيدليات خالد البدراوي">`;
const BRAND = "صيدليات خالد البدراوي";
const DOMAIN = "riders.elbadrawy.app";
const STALE_MIN = 10;
const MAP_IDLE_MS = Infinity;
let LAST_ACT = Date.now();
const IDLE_HOOKS = /* @__PURE__ */ new Set();
["pointerdown", "keydown", "touchstart", "wheel"].forEach((ev) => addEventListener(ev, () => {
  const was = Date.now() - LAST_ACT >= MAP_IDLE_MS;
  LAST_ACT = Date.now();
  if (was) IDLE_HOOKS.forEach((f) => {
    try {
      f();
    } catch (e) {
    }
  });
}, { passive: true, capture: true }));
setInterval(() => IDLE_HOOKS.forEach((f) => {
  try {
    f();
  } catch (e) {
  }
}), 3e4);
const mapIdle = () => Date.now() - LAST_ACT >= MAP_IDLE_MS;
function mapPauseNote(show) {
  let b = document.getElementById("mapPause");
  if (!show) {
    if (b) b.remove();
    return;
  }
  if (b) return;
  b = document.createElement("div");
  b.id = "mapPause";
  b.textContent = "⏸ الخريطة واقفة لتوفير الاستهلاك — المس الشاشة تشتغل تاني";
  b.style.cssText = "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;background:#041131;color:#fff;padding:6px 12px;border-radius:14px;font-size:13px;opacity:.92;pointer-events:none";
  document.body.appendChild(b);
}
const DEFAULT_ZONES = [
  [18, ["إمبابة", "بشتيل", "البراجيل"]],
  [9, ["البحر الأعظم", "المنيب", "الملك الصالح", "المهندسين", "العجوزة", "المعتمدية", "أرض اللواء", "الكونيسة", "الإخلاص", "مشعل", "أبو الهول", "اللبيني هرم", "المريوطية هرم", "التلاتيني الجديد", "نزلة السيسي", "آخر فيصل"]],
  [8, ["ساقية مكي", "عز الدين عمر"]],
  [7, ["الجيزة", "شارع المحطة", "الطوابق", "ناهيا", "سهل حمزة", "المريوطية فيصل", "اللبيني فيصل", "الكوم الأخضر"]],
  [6, ["العمرانية", "المحولات", "ترسا", "التعاون هرم", "بولاق الدكرور", "الدقي", "منشية البكاري"]],
  [5, ["زنين", "الطالبية هرم", "المطبعة فيصل", "حسن محمد", "التعاون فيصل", "مدكور هرم", "خاتم المرسلين", "مدينة عامر"]],
  [3, ["الكفر", "المساحة", "الطالبية فيصل", "أول فيصل", "مدكور فيصل"]],
  [2, ["افلاين", "العشرين", "المساكن", "تقسيم عمرو"]]
];
const DEFAULT_RATES = [75, 72, 69, 67, 65, 63];
const BRANCHES = ["فيصل", "الحدايق"];
const DEFAULT_RATES_BR = { "الحدايق": [52, 48, 45] };
const ratesFor = (br) => {
  var _a2;
  br = br && br !== "الكل" ? br : "فيصل";
  const r = (_a2 = CFG == null ? void 0 : CFG.ratesBr) == null ? void 0 : _a2[br];
  return (r == null ? void 0 : r.length) ? r : br === "فيصل" ? (CFG == null ? void 0 : CFG.rates) || DEFAULT_RATES : DEFAULT_RATES_BR[br] || (CFG == null ? void 0 : CFG.rates) || DEFAULT_RATES;
};
const ZONE_PINS = {
  // الحدايق (من خريطة OpenStreetMap — تقريبي وبيتعلّم من التسليمات)
  "منطقة ط": [29.966, 31.0905],
  "منطقة ح": [29.971, 31.0912],
  "منطقة ل": [29.9617, 31.092],
  "منطقة ك": [29.9625, 31.099],
  "منطقة ن": [29.955, 31.093],
  "منطقة أ": [29.9775, 31.09],
  "منطقة هـ": [29.9675, 31.105],
  "منطقة د": [29.975, 31.102],
  "منطقة ب": [29.98, 31.09],
  "منطقة ع": [29.9575, 31.078],
  "منطقة س": [29.955, 31.102],
  "منطقة و": [29.96, 31.108],
  "منطقة ص": [29.95, 31.096],
  "منطقة ج": [29.975, 31.108],
  "منطقة ز": [29.984, 31.0924],
  "إمبابة": [30.076, 31.208],
  "بشتيل": [30.0745, 31.1885],
  "البراجيل": [30.07, 31.162],
  "البحر الأعظم": [30, 31.216],
  "المنيب": [29.98, 31.212],
  "الملك الصالح": [30.017, 31.231],
  "المهندسين": [30.056, 31.2],
  "العجوزة": [30.057, 31.212],
  "المعتمدية": [30.038, 31.162],
  "أرض اللواء": [30.06, 31.188],
  "الكونيسة": [29.992, 31.154],
  "الإخلاص": [29.996, 31.164],
  "مشعل": [29.989, 31.145],
  "أبو الهول": [29.98, 31.135],
  "اللبيني هرم": [29.993, 31.149],
  "المريوطية هرم": [29.99, 31.152],
  "التلاتيني الجديد": [30, 31.143],
  "نزلة السيسي": [29.985, 31.16],
  "آخر فيصل": [30.002, 31.135],
  "ساقية مكي": [29.996, 31.21],
  "عز الدين عمر": [30.001, 31.165],
  "الجيزة": [30.013, 31.209],
  "شارع المحطة": [30.01, 31.205],
  "الطوابق": [30.008, 31.172],
  "ناهيا": [30.044, 31.159],
  "سهل حمزة": [30.006, 31.15],
  "المريوطية فيصل": [30, 31.153],
  "اللبيني فيصل": [30.001, 31.147],
  "الكوم الأخضر": [30.009, 31.16],
  "العمرانية": [30.005, 31.195],
  "المحولات": [30, 31.185],
  "ترسا": [29.998, 31.17],
  "التعاون هرم": [29.9975, 31.169],
  "بولاق الدكرور": [30.037, 31.179],
  "الدقي": [30.038, 31.211],
  "منشية البكاري": [29.992, 31.158],
  "زنين": [30.028, 31.182],
  "الطالبية هرم": [30.002, 31.184],
  "المطبعة فيصل": [30.013, 31.178],
  "حسن محمد": [30.009, 31.168],
  "التعاون فيصل": [30.005, 31.17],
  "مدكور هرم": [29.999, 31.177],
  "خاتم المرسلين": [30.001, 31.188],
  "مدينة عامر": [30.009, 31.198],
  "الكفر": [30.011, 31.174],
  "المساحة": [30.008, 31.203],
  "الطالبية فيصل": [30.007, 31.184],
  "أول فيصل": [30.016, 31.199],
  "مدكور فيصل": [30.004, 31.179],
  "العشرين": [30.0185, 31.1815],
  "المساكن": [30.003, 31.16],
  "تقسيم عمرو": [30.007, 31.162]
};
const NO_GEO_ZONES = ["افلاين"];
const LEARN_MIN = 5;
const defaultGeo = () => Object.fromEntries(Object.entries(ZONE_PINS).map(([n, [lat, lng]]) => [n, { lat, lng, src: "pin", n: 0 }]));
let GEO = {};
const zoneLoc = (z) => GEO[z] || (ZONE_PINS[z] ? { lat: ZONE_PINS[z][0], lng: ZONE_PINS[z][1] } : null);
function etaMin(o, pos) {
  var _a2;
  const zl = ((_a2 = o.custLoc) == null ? void 0 : _a2.lat) ? o.custLoc : zoneLoc(o.zone);
  let m;
  if ((pos == null ? void 0 : pos.lat) && zl) m = dist(pos, zl) / 1e3 * 1.4 / 22 * 60 + 3;
  else m = expDel(o.zone, o.branch) - (o.tDep ? (Date.now() - o.tDep) / 6e4 : 0);
  return Math.max(2, Math.round(m));
}
const HANDOVER = 3;
const legMin = (a, b) => dist(a, b) / 1e3 * 1.4 / 22 * 60;
function routeSeq(list, from) {
  const left = list.map((o) => {
    var _a2;
    return { o, at: ((_a2 = o.custLoc) == null ? void 0 : _a2.lat) ? o.custLoc : zoneLoc(o.zone) };
  }), out = [];
  let cur = from, t = 0;
  while (left.length) {
    let bi = 0;
    if (cur) left.forEach((x2, i) => {
      const bx = left[bi];
      if (x2.at && (!bx.at || legMin(cur, x2.at) < legMin(cur, bx.at))) bi = i;
    });
    const x = left.splice(bi, 1)[0];
    const leg = cur && x.at ? legMin(cur, x.at) : expDel(x.o.zone, x.o.branch) * 0.6;
    t += leg + HANDOVER;
    out.push({ ...x, ahead: out.length, eta: Math.max(2, Math.round(t)) });
    if (x.at) cur = x.at;
  }
  return out;
}
const median = (a) => {
  const b = [...a].sort((x, y) => x - y), m = b.length >> 1;
  return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
};
const HAD_Z = (n) => /^منطقة |^الاستثماري$|^مساكن (الكهربا|الضباط|الشباب)$/.test(n || ""), HAD_NEAR = ["منطقة ط", "منطقة ح", "منطقة ل", "منطقة ك"], PH_R = 200;
const phDist = (p) => dist({ lat: BRANCH_LOC["الحدايق"][0], lng: BRANCH_LOC["الحدايق"][1] }, p);
const geoOff = (n, g) => HAD_Z(n) && n !== "منطقة ط" && !(g == null ? void 0 : g.manual) && phDist(g) < 300;
const delAtPh = (o) => {
  var _a2;
  return o.branch === "الحدايق" && HAD_Z(o.zone) && o.zone !== "منطقة ط" && !!((_a2 = o.locDel) == null ? void 0 : _a2.lat) && phDist(o.locDel) <= PH_R;
};
const delLate = (o) => delAtPh(o) && !HAD_NEAR.includes(o.zone) && !o.voided && (o.locDel.ph === 1 || o.locDel.ph == null && !!o.tRet && o.tRet - o.tDel <= 5 * 6e4);
function zoneCheck(o) {
  var _a2;
  if (!((_a2 = o.locDel) == null ? void 0 : _a2.lat) || NO_GEO_ZONES.includes(o.zone)) return null;
  if (o.branch === "الحدايق" && (delAtPh(o) || o.locDel.old > 120)) return null;
  if ((o.locDel.acc || 0) > 300) return { weak: true, acc: o.locDel.acc };
  const c = GEO[o.zone];
  if (!c || geoOff(o.zone, c)) return null;
  const d = dist(c, o.locDel);
  let near = null, nd = Infinity;
  for (const [n, g] of Object.entries(GEO)) {
    if (NO_GEO_ZONES.includes(n) || geoOff(n, g) || o.branch === "الحدايق" && !HAD_Z(n)) continue;
    const x = dist(g, o.locDel);
    if (x < nd) {
      nd = x;
      near = n;
    }
  }
  const limit = (c.src === "pin" && !c.manual ? 2500 : 1300) + Math.min(o.locDel.acc || 0, 500);
  const flag = d > limit && near !== o.zone;
  return { d, near, nd, flag };
}
const km = (m) => (m / 1e3).toFixed(1);
function zCmp(o) {
  if (o.branch !== "الحدايق" || o.voided || o.status === "canceled" || !pay2On(o.period, o.branch) || o.zoneBy && !o.zcSeen) return null;
  const c = zoneCheck(o), pl = (c == null ? void 0 : c.flag) && c.d > 1800 && c.nd < 700 && zoneCash(c.near) !== zoneCash(o.zone) ? c.near : "", pk = o.zpk || (!o.zr ? o.zone : ""), why = [];
  if (o.zr && pk && o.zr !== pk) why.push("المندوب اختار غير الريسيت");
  if ((o.zr === "" || hzWait(o)) && zoneCash(o.zone) > PAY2.zones[0][0]) why.push("الريسيت ماتقراش");
  if (pl) why.push("اتسلّم في مكان تاني");
  return why.length ? { rc: o.zr || "", pk, pl, d: c == null ? void 0 : c.d, why } : null;
}
const cleanPhone = (p) => {
  const raw = toEn(p).trim();
  let d = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) d = "00" + d;
  if (d.startsWith("0020")) d = d.slice(4);
  if (d.startsWith("20") && d.length === 12) d = "0" + d.slice(2);
  if (d.length === 10 && d.startsWith("1")) d = "0" + d;
  return d;
};
const isEgPhone = (p) => /^01[0125]\d{8}$/.test(p);
const validPhone = (p) => isEgPhone(p) || /^00[1-9]\d{6,13}$/.test(p);
const waNum = (p) => String(p).startsWith("00") ? String(p).slice(2) : "2" + p;
const waSide = () => !!ME && ME.role !== "rider";
const waTel = (p) => `<a href="https://api.whatsapp.com/send?phone=${waNum(p)}" target="_blank" rel="noopener" title="افتح واتساب العميل" style="font-weight:800;color:#128c4a;text-decoration:none;direction:ltr;display:inline-block;white-space:nowrap">🟢 ${p}</a>`;
const telLink = (p) => !p ? "" : waSide() ? `${waTel(p)} <span data-copy="${p}" title="نسخ الرقم" style="cursor:pointer">📋</span>` : `<a href="tel:${p}" data-copy="${p}" style="font-weight:800;color:var(--navy);text-decoration:none;direction:ltr;display:inline-block">📞 ${p}</a>`;
const DEFAULT_WA = { "فيصل": `حـاليـا الاوردر ف الطـريق لحضـرتك 🏍️

ما تنساش تنضم لجروبنا وتتابع كل العروض أول بأول 🔥

https://chat.whatsapp.com/DHpNeGtqIDVDVbhbaSFLET?mode=gi_t

*ساهم برأيك الايجابي معانا علشان نكمل ونطور من خدماتنا اكتر من خلال اللينك*👇🏻👇🏻
https://g.page/r/CZY0XnQgmYLMEBE/review` };
const WA_DROP = ["زمن التوصيل فى خلال 40 دقيقة", "صيـدليات خالد البـدراوي فرع العشرين فيصل", "رعايتك الصحية مسئوليتنا"];
const waText = (br) => (((CFG == null ? void 0 : CFG.waMsg) || {})[br] || DEFAULT_WA[br] || DEFAULT_WA["فيصل"]).split("\n").filter((l) => !WA_DROP.some((d) => l.includes(d))).join("\n").replace(/\n{3,}/g, "\n\n");
const SITE = location.hostname.endsWith("github.io") ? "https://elbadrawy-riders.github.io/" : location.origin + "/";
const trackUrl = (o) => o.track ? `${SITE}t.html?k=${o.track}` : "";
const newTrack = () => [...crypto.getRandomValues(new Uint8Array(9))].map((x) => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
const DEFAULT_WA2 = `أوردرك من *صيدليات خالد البدراوي* خرج مع {المندوب} 🛵

*افتح اللينك وهتلاقي:*
🧾 صورة الريسيت بتاعك
📍 المندوب فين دلوقتي على الخريطة
⏱️ هيوصلك خلال قد إيه

👇 دوس هنا
{لينك}

ومن نفس اللينك تقدر تبعت مكانك للمندوب علشان يوصلك أسرع.

🔥 عروضنا أول بأول على الجروب:
https://chat.whatsapp.com/DHpNeGtqIDVDVbhbaSFLET?mode=gi_t`;
const waText2 = (br) => ((CFG == null ? void 0 : CFG.waMsg2) || {})[br] || DEFAULT_WA2;
const waBody = (o) => {
  if (!o.track) return waText(o.branch);
  const t = waText2(o.branch).split("\n").filter((l) => o.rcp || !l.includes("🧾")).join("\n"), u = trackUrl(o), who = (o.name || "").trim().split(" ")[0] || "المندوب";
  const b = t.replaceAll("{المندوب}", () => who).replaceAll("{لينك}", () => u);
  return b.includes(u) ? b : `${b}

📍 تابع الأوردر:
${u}`;
};
const waLink = (o) => `https://api.whatsapp.com/send?phone=${waNum(o.phone)}&text=${encodeURIComponent(waBody(o))}`;
const isCash = (o) => o.pay !== "paid" && o.pay !== "transfer";
const depCut = (o) => +o.dep > 0 && o.depOk !== false ? +o.dep : 0;
const dueAmt = (o) => Math.max(0, (+o.amount || 0) - depCut(o));
const sumDue = (l) => l.reduce((a, o) => a + dueAmt(o), 0);
const netAmt = (o) => Math.max(0, (+o.amount || 0) - (+o.ret || 0) - depCut(o));
const money = (n) => (Math.round((+n || 0) * 100) / 100).toLocaleString("en-US");
const sumOf = (l, k) => l.reduce((s, o) => s + (+o[k] || 0), 0);
let TIMES = {};
const zPts = (z) => {
  var _a2, _b2;
  return (_b2 = (_a2 = ((CFG == null ? void 0 : CFG.zones) || []).find((x) => x.n === z)) == null ? void 0 : _a2.p) != null ? _b2 : 5;
};
const BRANCH_LOC = { "فيصل": [30.0192681, 31.1831278], "الحدايق": [29.9659752, 31.0910488] };
const DRIVE = { "فيصل": { "إمبابة": 14.7, "بشتيل": 13.6, "البراجيل": 12.2, "البحر الأعظم": 10, "المنيب": 11.4, "الملك الصالح": 10.9, "المهندسين": 11.2, "العجوزة": 10.9, "المعتمدية": 6.2, "أرض اللواء": 12.1, "الكونيسة": 9.1, "الإخلاص": 7.2, "مشعل": 10.3, "أبو الهول": 15.3, "اللبيني هرم": 9.4, "المريوطية هرم": 10.6, "التلاتيني الجديد": 9.1, "نزلة السيسي": 11.4, "آخر فيصل": 10.1, "ساقية مكي": 9.7, "عز الدين عمر": 6.1, "الجيزة": 7.5, "شارع المحطة": 7.9, "الطوابق": 4.5, "ناهيا": 8.7, "سهل حمزة": 9.7, "المريوطية فيصل": 8, "اللبيني فيصل": 9.1, "الكوم الأخضر": 7.4, "العمرانية": 9, "المحولات": 7.7, "ترسا": 7.3, "التعاون هرم": 6.5, "بولاق الدكرور": 5.9, "الدقي": 8, "منشية البكاري": 9.9, "زنين": 3, "الطالبية هرم": 6.6, "المطبعة فيصل": 2.9, "حسن محمد": 5.7, "التعاون فيصل": 5.8, "مدكور هرم": 8.2, "خاتم المرسلين": 7.5, "مدينة عامر": 6.7, "الكفر": 3.5, "المساحة": 7.1, "الطالبية فيصل": 5.1, "أول فيصل": 4.6, "مدكور فيصل": 6.2, "العشرين": 0.7, "المساكن": 7.5, "تقسيم عمرو": 7.5 }, "الحدايق": { "منطقة ط": 1, "منطقة ح": 1.9, "منطقة ل": 2, "منطقة ك": 2.7, "منطقة ن": 3.8, "منطقة ع": 4.1, "منطقة س": 4.1, "منطقة هـ": 4.5, "منطقة د": 4.9, "منطقة و": 5.4, "منطقة ب": 5.7, "منطقة ص": 5.8, "منطقة ج": 6, "منطقة أ": 6.1, "منطقة ز": 6.2 } };
const SLOW = 1.7, HAND = 5;
const DEP_MAX = 5;
const FREE_START = ["TLGMHR8fDsSt2AaivHuI5DxCvgr1"];
const GEOFENCE = 200;
const QSTATE = { ready: "في الصيدلية — جاهز", loading: "بياخد أوردرات", out: "بره", off: "خارج الشيفت" };
const qOrd = (a, b) => (+b.firstAt || 0) - (+a.firstAt || 0) || (+a.since || 0) - (+b.since || 0);
const minT = (n) => n === 1 ? "دقيقة" : n === 2 ? "دقيقتين" : `${n} ${n <= 10 ? "دقايق" : "دقيقة"}`;
const w7Txt = (a) => {
  const m = a.takenAt && a.startAt ? minT(Math.round((a.takenAt - a.startAt) / 6e4)) : "", by = (String(a.reason || "").match(/(?:صوّره|طلع بيه) ([^—]+?)(?: بعد| —|$)/) || [])[1];
  return `اتأخرت عن الطلوع في ${W_PT} دقايق — ${!m ? "والأوردر محدش طلع بيه" : by ? `طلع بيه ${by} بعد ${m}` : `طلعت في ${m}`}`;
};
const HIDE_W7 = true;
const W_WARN = 3, W_PT = 5;
const ntfIcon = (x) => (x.ntf && x.ntf !== "granted" && x.ntf !== "app" ? '<span title="قافل الإشعارات">🔕</span>' : "") + (x.snd === false ? '<span title="صوت الجرس مش متفعّل في البرنامج">🔇</span>' : "");
function queueView(q) {
  const ready = q.filter((x) => x.state === "ready").sort(qOrd), loading = q.filter((x) => x.state === "loading"), out = q.filter((x) => x.state === "out"), brk = q.filter((x) => x.state === "break");
  return { ready, loading, out, brk };
}
const pendHTML = (pend) => {
  if (!pend) return "";
  const n = pend.length, old = n ? Math.round((Date.now() - Math.min(...pend.map((p) => p.ts))) / 6e4) : 0;
  return `<span class="pill ${n ? "o" : ""}" style="font-size:14px;padding:3px 10px;${n ? `background:${old >= PRINT_LATE ? "#d64545" : "var(--orange)"};color:#fff` : ""}">📦 في الصيدلية: <b>${n}</b>${n && old >= 1 ? ` <small>· أقدم ${old} د</small>` : ""}</span>`;
};
function backEta(uid, orders) {
  const run = orders.filter((o) => o.uid === uid && !o.voided && o.status !== "canceled" && !o.tRet && o.status !== "returned" && o.tDep);
  if (!run.length) return null;
  const at = Math.min(...run.map((o) => o.tDep)), done = run.filter((o) => o.tDel).sort((a, b) => a.tDel - b.tDel), rem = run.filter((o) => !o.tDel).sort((a, b) => expDel(a.zone, a.branch, at) - expDel(b.zone, b.branch, at));
  let t = done.length ? done[done.length - 1].tDel : Math.min(...run.map((o) => o.tDep)), prev = done.length ? done[done.length - 1] : null;
  rem.forEach((o) => {
    const e = expDel(o.zone, o.branch, at);
    t += (prev ? Math.max(HAND + 2, e - expDel(prev.zone, prev.branch, at) + HAND) : e) * 6e4;
    prev = o;
  });
  return t + expRet(prev.zone, prev.branch, at) * 6e4;
}
const etaTxt = (at) => {
  const s = Math.round((at - Date.now()) / 1e3);
  if (s <= 0) return `<b style="color:#d64545">متأخر ${Math.ceil(-s / 60)} د</b>`;
  return `<b dir="ltr">${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}</b>`;
};
const PAIDK = "خالص (مدفوع)";
const payKind = (o) => o.pay === "paid" ? "خالص" : o.pay === "transfer" ? o.payMethod === PAIDK ? PAIDK : /فيزا|visa/i.test(o.payMethod || "") ? "فيزا" : /محفظ|فودافون|wallet/i.test(o.payMethod || "") ? "محفظة" : "انستاباي" : "كاش";
const TR_METHODS = ["انستاباي", "محفظة"];
const trMethodOf = (o) => o.payReq && TR_METHODS.includes(o.payReq) ? o.payReq : o.pay === "transfer" && TR_METHODS.includes(payKind(o)) ? payKind(o) : null;
function accTotals(orders, hands) {
  const l = orders.filter((o) => !o.voided), done = l.filter((o) => o.status !== "out" && o.status !== "canceled"), hOk = hands.filter((h) => h.confirmed !== "no");
  const cash = sumDue(done.filter((o) => payKind(o) === "كاش")), ret = sumOf(done.filter(isCash), "ret"), handed = sumOf(hOk, "amount");
  return {
    done,
    cash,
    ret,
    handed,
    paid: done.filter((o) => !isCash(o)).reduce((a, o) => a + netAmt(o), 0),
    due: cash - ret - handed,
    pend: l.filter((o) => o.status === "canceled" && !o.voided || o.zoneReq && (ME == null ? void 0 : ME.role) === "admin" || o.payReq && o.status !== "canceled" || +o.dep > 0 && o.depOk == null).length + hands.filter((h) => !h.confirmed).length,
    out: l.filter((o) => o.status === "out").length,
    toSettle: orders.filter((o) => o.status !== "out" && !(o.status === "canceled" && !o.voided)),
    hSettle: hands.filter((h) => h.confirmed)
  };
}
function settleModal(uid, name, orders, hands, branch) {
  const t = accTotals(orders, hands);
  const m = modal(`<h3>✅ تقفيل حساب ${esc(name)}</h3><p>${t.done.length} أوردر · كاش ${money(t.cash)} − مرتجع ${money(t.ret)}${t.handed ? ` − سلّم ${money(t.handed)}` : ""}</p><div class="grand">المطلوب ${money(t.due)} ج</div>
    ${t.pend ? `<p class="late">⚠️ فيه ${t.pend} حاجة محتاجة تأكيد الأول (تحويل / إلغاء / تسليم فلوس) — أكّدها قبل التقفيل.</p>` : ""}${t.out ? `<p class="muted">🛵 ${t.out} أوردر لسه بره مش داخلين في التقفيل</p>` : ""}
    <label>المبلغ اللي استلمته فعلًا</label><input id="rc" type="number" inputmode="decimal" dir="ltr" value="${r2(t.due)}"><p id="df" class="muted"></p>
    <label>ملاحظة</label><input id="nt"><button class="primary" style="width:100%;margin-top:10px" id="sgo" ${t.pend ? "disabled" : ""}>تأكيد التقفيل</button>`);
  const upd = () => {
    const d = r2((parseFloat(toEn($("#rc", m).value)) || 0) - t.due);
    $("#df", m).innerHTML = d ? `<span class="late">${d < 0 ? "عجز" : "زيادة"} ${money(Math.abs(d))} ج</span>` : '<span class="okt">مظبوط ✓</span>';
  };
  $("#rc", m).oninput = upd;
  upd();
  $("#sgo", m).onclick = () => {
    const received = parseFloat(toEn($("#rc", m).value)) || 0, sid = B.newId(), now = Date.now(), diff = r2(received - t.due);
    fire(B.set("settlements", sid, { uid, name, branch: branch || "", ts: now, period: periodOf(now), count: t.done.length, cash: t.cash, ret: t.ret, handed: t.handed, paid: t.paid, due: r2(t.due), received, diff, note: $("#nt", m).value.trim(), by: ME.name, orderIds: t.toSettle.map((o) => o.id) }));
    t.toSettle.forEach((o) => fire(B.set("orders", o.id, { settled: true, settleId: sid }, true)));
    t.hSettle.forEach((h) => fire(B.set("handovers", h.id, { settled: true, settleId: sid }, true)));
    fire(B.add("messages", { uid, riderName: name, branch: branch || "", day: workDay(), ts: now, from: "staff", by: ME.name, text: `✅ ${ME.name} قفّل حسابك: المطلوب ${money(t.due)} ج — استلم ${money(received)} ج${diff ? ` (${diff < 0 ? "عجز" : "زيادة"} ${money(Math.abs(diff))})` : ""}`, readStaff: true, readRider: false }));
    m.remove();
    toast(`اتقفل حساب ${name} ✅`);
  };
}
const amtMatch = (o, q) => {
  if (!q) return true;
  const n = String(q).replace(/[^\d.]/g, "");
  if (!n) return true;
  return [o.amount, (+o.amount || 0) - (+o.ret || 0), o.ret].some((v) => v != null && String(+v).includes(n));
};
let _tess = null;
function loadTess() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (_tess) return _tess;
  _tess = new Promise((res, rej) => {
    const sc = document.createElement("script");
    sc.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
    sc.onload = () => res(window.Tesseract);
    sc.onerror = () => {
      _tess = null;
      rej(new Error("ocr load"));
    };
    document.head.appendChild(sc);
  });
  return _tess;
}
async function ocrImage(dataUrl, lang = "eng") {
  var _a2;
  if (window.__ocrMock) return window.__ocrMock(dataUrl, lang);
  const T = await loadTess();
  const r = await T.recognize(dataUrl, lang);
  return ((_a2 = r == null ? void 0 : r.data) == null ? void 0 : _a2.text) || "";
}
async function ocrBands(file, pick, onStep) {
  const url = URL.createObjectURL(file);
  const im = await new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = url;
  });
  const W = im.width, H = im.height, bh = Math.round(Math.min(H, W * 0.7)), step = Math.round(bh / 2);
  let all = "";
  for (let y = 0, k = 1; y < H; y += step, k++) {
    const h = Math.min(bh, H - y);
    if (h < 40) break;
    for (const tw of [900, 450]) {
      const c = document.createElement("canvas"), sc = tw / W;
      c.width = tw;
      c.height = Math.round(h * sc);
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(im, 0, y, W, h, 0, 0, c.width, c.height);
      onStep && onStep(k);
      const t = await ocrImage(c.toDataURL("image/png"));
      all += "\n" + t;
      const a = pick(t);
      if (a) {
        URL.revokeObjectURL(url);
        return { text: all, amount: a };
      }
    }
    if (y + h >= H) break;
  }
  URL.revokeObjectURL(url);
  return { text: all, amount: 0 };
}
let _tw = null;
async function ocrFast(src, wl = "", psm = "3") {
  var _a2;
  if (window.__ocrMock) return window.__ocrMock(src, "eng");
  const T = await loadTess();
  _tw || (_tw = T.createWorker("eng"));
  const w = await _tw;
  await w.setParameters({ tessedit_char_whitelist: wl, tessedit_pageseg_mode: psm });
  const r = await w.recognize(src);
  return ((_a2 = r == null ? void 0 : r.data) == null ? void 0 : _a2.text) || "";
}
function printTimes(text, tOut) {
  const t = toEn(text || "").replace(/[Oo]/g, "0");
  const re = /\/\s?20[2-3]\d(?!\d)\s*[^\d\n]{0,3}((?:\d\s?[:.;,'’ ]?\s?){4,6})\s*([AP])?/g;
  let m;
  const out = [];
  while (m = re.exec(t)) {
    let dg = m[1].replace(/\D/g, "");
    if (dg.length === 5 || dg.length === 7) dg = dg.slice(0, dg.length - 1);
    if (dg.length !== 4 && dg.length !== 6) continue;
    const h = +dg.slice(0, 2), mi = +dg.slice(2, 4), se = dg.length === 6 ? +dg.slice(4, 6) : 0;
    if (h > 23 || mi > 59 || se > 59) continue;
    const hs = m[2] ? [h % 12 + (m[2] === "P" ? 12 : 0)] : h <= 12 ? [h % 12, h % 12 + 12] : [h];
    for (const H of hs) for (const dd of [0, -1]) {
      const d = new Date(tOut);
      d.setDate(d.getDate() + dd);
      d.setHours(H, mi, se, 0);
      const v = +d;
      if (v <= tOut + 3 * 6e4 && tOut - v <= 4 * 36e5) out.push(v);
    }
  }
  return out;
}
function voteTime(l) {
  const ok = l.filter((v) => l.filter((x) => Math.abs(x - v) <= 2 * 6e4).length >= 2);
  return ok.length ? Math.max(...ok) : 0;
}
function pickPrintTime(text, tOut) {
  const l = printTimes(text, tOut);
  return l.length ? Math.max(...l) : 0;
}
const DAY_FIELD_FROM = "2026-12-11";
const PRINTER_ON = true;
const PR_V = 4, PR_ON = false;
async function readPrintTime(o) {
  const src = await loadPhoto(o.id);
  if (!src) return { prT: 0, why: "nophoto" };
  const im = await new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  }).catch(() => null);
  if (!im) return { prT: 0, why: "bad" };
  const prep = (y0, sc) => {
    const c = document.createElement("canvas"), sy = Math.round(im.height * y0), h = im.height - sy;
    c.width = Math.round(im.width * sc);
    c.height = Math.round(h * sc);
    const g = c.getContext("2d");
    g.filter = "grayscale(1) contrast(1.8)";
    g.drawImage(im, 0, sy, im.width, h, 0, 0, c.width, c.height);
    return c.toDataURL("image/png");
  };
  const D = "0123456789/:APM ";
  let all = [], txt = "";
  for (const [wl, psm, y0, sc, last] of [["", "3", 0.4, 2], [D, "6", 0.4, 2], [D, "6", 0.72, 3, 1], [D, "11", 0.4, 2.6], ["", "3", 0, 1.6]]) {
    const tx = await ocrFast(prep(y0, sc), wl, psm);
    txt += "\n" + tx;
    all = all.concat(printTimes(tx, o.tOut));
    if (last && voteTime(all)) break;
  }
  const v = voteTime(all);
  if (!v) return { prT: 0, why: all.length ? "unsure" : "notime", txt };
  const pr = all.filter((x) => x > v && x - v <= 30 * 6e4);
  return { prT: pr.length ? Math.max(...pr) : v, invT: v, txt };
}
let _twA = null;
async function ocrAra(src, psm = "3") {
  var _a2;
  if (window.__ocrMock) return window.__ocrMock(src, "ara");
  const T = await loadTess();
  _twA || (_twA = T.createWorker("ara"));
  const w = await _twA;
  await w.setParameters({ tessedit_pageseg_mode: psm });
  const r = await w.recognize(src);
  return ((_a2 = r == null ? void 0 : r.data) == null ? void 0 : _a2.text) || "";
}
const arN = (t) => String(t || "").replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
function delSvcOf(text) {
  const t = arN(text);
  const occ = [...t.matchAll(/توص[يى]?ل/g)].map((m) => m.index);
  const isPay = (i) => /^توص[يى]?ل\s*(ا?ل?\s*)?م[نتب][زرذ]/.test(t.slice(i, i + 16)) || /طر[يى]?ق\S*\s*ا?ل?دف\S*\s*:?\s*$/.test(t.slice(Math.max(0, i - 22), i));
  const svc = occ.some((i) => /خد\S{0,3}\s*(ا?ل)?\s*$/.test(t.slice(Math.max(0, i - 9), i))) || occ.filter((i) => !isPay(i)).length > 0 && occ.length >= 2;
  if (svc) return "yes";
  const legible = occ.some(isPay) || /طر[يى]?ق\S*\s*ا?ل?دف/.test(t) || /الاجمال|المطلوب|الصافي/.test(t);
  return legible ? "no" : "?";
}
const DS_V = 1, DS_ON = false;
async function readDelSvc(o) {
  const src = await loadPhoto(o.id);
  if (!src) return "?";
  const im = await new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  }).catch(() => null);
  if (!im) return "?";
  const prep = (y0, y1, sc) => {
    const c = document.createElement("canvas"), sy = Math.round(im.height * y0), h = Math.round(im.height * (y1 - y0));
    c.width = Math.round(im.width * sc);
    c.height = Math.round(h * sc);
    const g = c.getContext("2d");
    g.filter = "grayscale(1) contrast(1.7)";
    g.drawImage(im, 0, sy, im.width, h, 0, 0, c.width, c.height);
    return c.toDataURL("image/png");
  };
  let all = "";
  for (const [y0, y1, sc, psm] of [[0, 1, 1.6, "3"], [0.2, 0.85, 2, "6"], [0.2, 0.85, 2.4, "4"]]) {
    all += "\n" + await ocrAra(prep(y0, y1, sc), psm);
    const r = delSvcOf(all);
    if (r === "yes") return "yes";
  }
  return delSvcOf(all);
}
function pickTransferAmount(text, openOrders) {
  const t = toEn(text || "").replace(/[٫]/g, ".");
  const nums = [];
  const re = /(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/g;
  let m;
  while (m = re.exec(t)) {
    const raw = m[1], v = parseFloat(raw.replace(/,/g, "")), digits = raw.replace(/\D/g, "");
    if (!(v >= 10 && v <= 2e5)) continue;
    if (/[:/]/.test(t[m.index - 1] || "")) continue;
    if (!raw.includes(".") && !raw.includes(",") && digits.length >= 7) continue;
    if (/^20[2-3]\d$/.test(raw)) continue;
    const around = t.slice(Math.max(0, m.index - 12), m.index + raw.length + 12);
    if (/\d[:/]\d|[:/]$/.test(t.slice(m.index - 1, m.index + raw.length + 1))) continue;
    nums.push({ v, cur: /E\s?[GC6]\s?[PR]|LE\b|L\.E|جنيه|ج\.م|جم/i.test(around), dec: /\.\d{2}$/.test(raw) });
  }
  if (!nums.length) return 0;
  const nets = openOrders.map((o) => [(+o.amount || 0) - (+o.ret || 0), +o.amount || 0]).flat();
  const hit = nums.find((n) => nets.some((x) => Math.abs(x - n.v) <= 1));
  if (hit) return hit.v;
  const c = nums.find((n) => n.cur && n.v >= 10) || nums.find((n) => n.dec && n.v >= 10);
  return c ? c.v : 0;
}
const ocrNums = (txt) => [...new Set((toEn(txt || "").match(/\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g) || []).map((x) => +x.replace(/,/g, "")).filter((v) => v >= 1 && v < 1e6))].join(",");
const ACC_O = /* @__PURE__ */ new Map();
document.addEventListener("click", (e) => {
  var _a2, _b2;
  const t = (_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, "[data-acrc]");
  if (!t) return;
  const o = ACC_O.get(t.dataset.acrc);
  if (o) receiptModal(o, (ME == null ? void 0 : ME.role) === "staff" || (ME == null ? void 0 : ME.role) === "admin");
});
function undoHTML(orders, hands) {
  const H = (hands || []).filter((h) => h.confirmed && !h.settled), C = (orders || []).filter((o) => !o.settled && (o.canOk && o.voided || o.canNo || o.dupOf && o.voided));
  if (!H.length && !C.length) return "";
  C.forEach((o) => ACC_O.set(o.id, o));
  H.forEach((h) => UNDO_H.set(h.id, h));
  const by = (x) => x ? ` <small class="muted">(${esc(x)})</small>` : "";
  return `<details class="undo" style="margin:4px 0;font-size:12.5px"><summary style="cursor:pointer;color:var(--navy);font-weight:700">↩️ رجوع في تأكيد (${H.length + C.length})</summary>
    ${H.map((h) => `<div style="margin:3px 0">${h.confirmed === "ok" ? "✓ استلمت" : "✗ رفضت"} ${money(h.amount)} ج ${fmtT(h.ts)}${by(h.confirmedBy)} <button class="sm" data-undo="h:${h.id}">↩️ رجوع</button></div>`).join("")}
    ${C.map((o) => o.dupOf && o.voided ? `<div style="margin:3px 0">📸 متصوّر مرتين ${esc(o.zone)} · ${money(o.amount)} ج${by(o.dupBy)} <button class="sm" data-undo="dp:${o.id}">↩️ رجوع</button></div>` : `<div style="margin:3px 0">${o.canNo ? "✗ ما استلمتش الملغي" : "✓ استلمت الملغي"} ${esc(o.zone)} · ${money(o.amount)} ج${by(o.canNo ? o.canNoBy : o.canOkBy)} <button class="sm" data-undo="${o.canNo ? "cn" : "co"}:${o.id}">↩️ رجوع</button></div>`).join("")}</details>`;
}
const UNDO_H = /* @__PURE__ */ new Map();
document.addEventListener("click", (e) => {
  var _a2, _b2;
  const b = (_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, "[data-depok],[data-depno]");
  if (!b) return;
  e.preventDefault();
  const ok = !!b.dataset.depok, id = b.dataset.depok || b.dataset.depno, o = ACC_O.get(id);
  if (!o) return;
  if (!ok && !confirm(`الديبوزيت ${money(o.dep)} ج (${o.depBy || ""}) ما اتدفعش؟ المبلغ كله هيتحسب على المندوب`)) return;
  fire(B.set("orders", id, { depOk: ok, depOkBy: ME.name, depOkAt: Date.now() }, true));
  o.depOk = ok;
  if (!ok) msgRider(o, `💰 ${ME.name}: الديبوزيت ${money(o.dep)} ج بتاع أوردر ${o.zone} ما اتدفعش — حصّل الفاتورة كاملة ${money(o.amount - (+o.ret || 0))} ج`);
  b.parentElement.outerHTML = `<span class="okt">${ok ? "✓ اتأكد" : "✗ ما اتدفعش"}</span>`;
});
document.addEventListener("click", (e) => {
  var _a2, _b2;
  const b = (_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, "[data-undo]");
  if (!b) return;
  e.preventDefault();
  const [k, id] = b.dataset.undo.split(":"), h = UNDO_H.get(id), o = ACC_O.get(id);
  if (k === "h" && h) {
    if (!confirm(`ترجع في تأكيد ${money(h.amount)} ج؟ هيرجع "مستني تأكيد"`)) return;
    fire(B.set("handovers", id, { confirmed: null, undoBy: ME.name, undoAt: Date.now(), undoFrom: h.confirmed + ":" + (h.confirmedBy || "") }, true));
    h.confirmed = null;
  } else if (k === "co" && o) {
    if (!confirm(`ترجع في "استلمت الأوردر الملغي" ${o.zone} (${money(o.amount)} ج)؟ هيرجع على المندوب لحد ما يتأكد تاني`)) return;
    fire(B.set("orders", id, { voided: false, canOk: false, canOkBy: "", canOkAt: 0 }, true));
    o.voided = false;
    o.canOk = false;
    msgRider(o, `↩️ ${ME.name}: رجع في تأكيد استلام أوردر ${o.zone} الملغي (${money(o.amount)} ج) — لسه محسوب عليك لحد ما يتأكد`);
  } else if (k === "dp" && o) {
    if (!confirm(`ترجّع أوردر ${o.zone} (${money(o.amount)} ج) لحساب ${o.name}؟`)) return;
    fire(B.set("orders", id, { voided: false, dupOf: null, dupBy: ME.name, dupAt: Date.now() }, true));
    o.voided = false;
    o.dupOf = null;
    msgRider(o, `↩️ ${ME.name}: أوردر ${o.zone} (${money(o.amount)} ج) رجع لحسابك — مش متصوّر مرتين`);
  } else if (k === "cn" && o) {
    if (!confirm(`ترجع في "ما استلمتش الملغي" ${o.zone} (${money(o.amount)} ج)؟ هيرجع ملغي مستني تأكيد`)) return;
    fire(B.set("orders", id, { status: "canceled", canNo: false, canNoBy: "", canNoAt: 0 }, true));
    o.status = "canceled";
    o.canNo = false;
    msgRider(o, `↩️ ${ME.name}: رجع في "ما استلمتش" أوردر ${o.zone} الملغي — هيتأكد تاني`);
  } else return;
  b.outerHTML = '<span class="okt">↩️ اترجع</span>';
  toast("اترجع ↩️");
});
function accountHTML(orders, hands, staff, name) {
  const l = orders.filter((o) => !o.voided), done = l.filter((o) => o.status !== "out" && o.status !== "canceled").sort((a, b) => a.tOut - b.tOut), hOk = hands.filter((h) => h.confirmed !== "no").sort((a, b) => a.ts - b.ts);
  const cashL = done.filter((o) => payKind(o) === "كاش"), cash = sumDue(cashL), ret = sumOf(cashL, "ret"), handed = sumOf(hOk, "amount"), other = done.filter((o) => payKind(o) !== "كاش" && payKind(o) !== "خالص").reduce((a, o) => a + netAmt(o), 0), depT = sumOf(done.filter((o) => depCut(o)), "dep"), paidE = done.filter((o) => payKind(o) === "خالص").reduce((a, o) => a + netAmt(o), 0);
  l.forEach((o) => ACC_O.set(o.id, o));
  hands.forEach((h) => UNDO_H.set(h.id, h));
  const noPh = (ME == null ? void 0 : ME.role) === "rider";
  const ph = (o) => o.phone ? `<a href="https://api.whatsapp.com/send?phone=${waNum(o.phone)}" target="_blank" rel="noopener" dir="ltr" title="واتساب" style="color:#128c4a;font-size:12px;white-space:nowrap;font-weight:700;text-decoration:none">🟢${o.phone}</a> <span data-copy="${o.phone}" title="نسخ" style="cursor:pointer;font-size:12px">📋</span>` : "";
  const th = (o) => `<img data-ph-id="${o.id}" data-acrc="${o.id}" alt="" class="acth">`;
  const kindTxt = (o) => {
    const k = payKind(o);
    return k === "خالص" ? `⚠️ ${esc(o.cust || "خالص نتيجة خطأ")}` : k;
  };
  const depTd = (o) => +o.dep > 0 ? `<b style="${o.depOk === false ? "text-decoration:line-through;color:var(--bad)" : ""}">${money(o.dep)}</b><div class="muted" style="font-size:11px">${esc(o.depBy || "")}${o.depOk === true ? " ✓" : o.depOk === false ? " ✗ ما اتدفعش" : " ⏳"}</div>${staff && o.depOk == null ? `<div><button class="sm ok" data-depok="${o.id}" style="padding:1px 6px;font-size:11px">✓</button> <button class="sm bad" data-depno="${o.id}" style="padding:1px 6px;font-size:11px">✗</button></div>` : ""}` : "";
  const rows = done.map((o) => `<tr><td>${th(o)}${payKind(o) === "كاش" ? `<b>${money(dueAmt(o))}</b>${depCut(o) ? `<div class="muted" style="font-size:11px">فاتورة ${money(o.amount)}</div>` : ""}${o.payReq ? ` <small style="color:var(--orink)">⏳${esc(o.payReq)}</small>` : ""}` : ""}</td><td>${o.ret && payKind(o) === "كاش" ? money(o.ret) : ""}</td><td>${depTd(o)}</td><td>${payKind(o) === "خالص" ? `${th(o)}<b>${money(netAmt(o))}</b>${o.cust ? `<div class="muted" style="font-size:11.5px">${esc(o.cust)}</div>` : ""}` : ""}</td><td>${payKind(o) !== "كاش" && payKind(o) !== "خالص" ? `${th(o)}<b>${money(netAmt(o))}</b> ${kindTxt(o)}${o.ret || depCut(o) ? `<div class="muted" style="font-size:11.5px">فاتورة ${money(o.amount)}${o.ret ? ` − مرتجع ${money(o.ret)}` : ""}${depCut(o) ? ` − ديبوزيت ${money(o.dep)}` : ""}</div>` : ""}` : ""}</td>${noPh ? "" : `<td>${ph(o)}</td>`}</tr>`).join("") + hOk.map((h) => `<tr style="background:#f3f6fb"><td></td><td><b>${money(h.amount)}</b> للصيدلية${h.confirmed === "ok" ? " ✓" : ' <small class="muted">⏳</small>'}${staff && h.confirmed && !h.settled ? ` <button class="sm" data-undo="h:${h.id}" style="padding:2px 8px;font-size:12px">↩️ رجوع</button>` : ""}</td><td></td><td></td><td class="muted" style="font-size:12px">${noPh ? fmtT(h.ts) : ""}</td>${noPh ? "" : `<td class="muted" style="font-size:12px">${fmtT(h.ts)}</td>`}</tr>`).join("");
  const pendO = l.filter((o) => o.status === "canceled" && !o.voided || o.zoneReq || o.payReq && o.status !== "canceled"), pendH = hands.filter((h) => !h.confirmed);
  const pend = staff && (pendO.length || pendH.length) ? `<div style="background:#fff4e5;border:1px solid var(--orange);border-radius:8px;padding:6px;margin-bottom:6px;font-size:13px"><b>⏳ محتاج تأكيد</b>
      ${pendO.map((o) => `<div>${o.status === "canceled" ? "✖ لغى" : o.zoneReq ? "📍 منطقة" : "💳 " + esc(o.payReq)} · ${money(o.amount)} ${reqHTML(o)}</div>`).join("")}
      ${pendH.map((h) => `<div>💵 سلّم ${money(h.amount)} <button class="sm ok" data-hok="${h.id}">✓</button> <button class="sm bad" data-hno="${h.id}">✗</button></div>`).join("")}</div>` : "";
  const rej = hands.filter((h) => h.confirmed === "no");
  const nC = (n) => n ? `<div class="muted" style="font-size:11.5px;font-weight:600">${n} فاتورة</div>` : "";
  return `<div class="acct">${name ? `<div class="acct-h">${esc(name)}</div>` : ""}${pend}${staff ? undoHTML(orders, hands) : ""}
    <table><thead><tr><th>كاش</th><th>مرتجع</th><th>ديبوزيت</th><th>خالص نتيجة خطأ</th><th>انستا / فيزا / خالص</th>${noPh ? "" : "<th>الموبايل</th>"}</tr></thead><tbody>${rows || '<tr><td colspan="6" class="muted" style="text-align:center">مفيش أوردرات</td></tr>'}</tbody>
    <tfoot><tr><td>${money(cash)}${nC(cashL.length)}</td><td>${money(ret)}${nC(cashL.filter((o) => +o.ret > 0).length)}</td><td>${money(depT)}${nC(done.filter((o) => depCut(o)).length)}</td><td>${money(paidE)}${nC(done.filter((o) => payKind(o) === "خالص").length)}</td><td>${money(other)}${nC(done.filter((o) => payKind(o) !== "كاش" && payKind(o) !== "خالص").length)}</td>${noPh ? "" : `<td>🧾 <b>${done.length}</b> فاتورة</td>`}</tr>${noPh ? `<tr><td colspan="5" style="text-align:center">🧾 الإجمالي <b>${done.length}</b> فاتورة</td></tr>` : ""}</tfoot></table>
    <div style="font-size:13.5px;padding:6px 8px;background:#f3f6fb;border-radius:8px;margin-top:4px;line-height:1.9">كاش <b>${money(cash)}</b>${ret ? ` − مرتجع <b>${money(ret)}</b>` : ""}${handed ? ` − <span style="color:#1a6b3a">سلّم للصيدلية <b>${money(handed)}</b>${hOk.some((h) => !h.confirmed) ? ' <small class="muted">(منهم مستني تأكيد)</small>' : ""}</span>` : ""} = <b>${money(cash - ret - handed)}</b></div>
    <div class="acct-t">الباقي: <b dir="ltr">${money(cash - ret - handed)}</b> ج <span style="font-size:15px;opacity:.8">· 🧾 ${done.length} فاتورة</span></div>
    ${rej.length ? `<div class="late" style="font-size:12px">✗ ${rej.map((h) => `${money(h.amount)} (${esc(h.note || "")})${staff && !h.settled ? ` <button class="sm" data-undo="h:${h.id}" style="padding:2px 8px;font-size:12px">↩️ رجوع</button>` : ""}`).join("، ")} — مش متحسوبين، رجعوا على المندوب</div>` : ""}</div>`;
}
const WD = ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"];
function attRows(shifts) {
  const g = {};
  shifts.forEach((x) => {
    const k = x.uid + "|" + workDayOf(x.start);
    const r = g[k] || (g[k] = { uid: x.uid, name: x.name, day: workDayOf(x.start), in: x.start, out: 0, h: 0, n: 0, open: false });
    r.in = Math.min(r.in, x.start);
    if (x.end) r.out = Math.max(r.out, x.end);
    else r.open = true;
    (r.raw || (r.raw = [])).push(x);
  });
  Object.values(g).forEach((r) => {
    const m = mergeSegs(r.raw);
    r.h = m.reduce((t, [s, e]) => t + Math.max(0, e - s), 0) / 36e5;
    r.segs = m.map(([s, e, o]) => [s, o ? 0 : e]);
    r.n = m.length;
    r.open = m.some((x) => x[2]);
  });
  return Object.values(g).map((r) => ({ ...r, out: r.open ? 0 : r.out, wd: WD[(/* @__PURE__ */ new Date(r.day + "T12:00")).getDay()] })).sort((a, b) => a.name.localeCompare(b.name, "ar") || a.day.localeCompare(b.day));
}
function attendanceHTML(shifts, edit) {
  const R = attRows(shifts);
  if (!R.length) return '<div class="card"><p class="muted" style="text-align:center">مفيش شيفتات في الفترة دي</p></div>';
  const by = {};
  R.forEach((r) => {
    var _a2;
    return (by[_a2 = r.uid] || (by[_a2] = [])).push(r);
  });
  return `<div class="acct-grid" style="flex-wrap:wrap">${Object.values(by).map((l) => `<div class="acct" style="min-width:340px"><div class="acct-h">${esc(l[0].name)}</div><table><thead><tr><th>اليوم</th><th>التاريخ</th><th>الحضور</th><th>الانصراف</th><th>الساعات</th></tr></thead><tbody>
    ${l.map((r) => `<tr><td>${r.wd}</td><td dir="ltr">${r.day.slice(5).split("-").reverse().join("/")}</td><td><b>${fmtT(r.in)}</b></td><td>${r.open ? '<span class="pill g">شغال</span>' : `<b>${fmtT(r.out)}</b>`}${edit ? ` <button class="sm" data-attedit="${r.uid}|${r.day}" title="تظبيط الساعات" style="padding:2px 7px">✏️</button>` : ""}</td><td>${r1(r.h)}${r.n > 1 ? `<div class="muted" style="font-size:11.5px;line-height:1.5">${r.segs.sort((a, b) => a[0] - b[0]).map(([a, b]) => `من ${fmtT(a)} لـ ${b ? fmtT(b) : "دلوقتي"}`).join("<br>")}</div>` : ""}</td></tr>`).join("")}</tbody>
    <tfoot><tr><td colspan="2">${l.length} يوم</td><td colspan="2">الإجمالي</td><td>${r1(l.reduce((x, r) => x + r.h, 0))} س</td></tr></tfoot></table></div>`).join("")}</div>
    <p class="muted" style="font-size:12px">الحضور = أول "بدء شيفت" في اليوم، والانصراف = آخر "إنهاء شيفت". اليوم بيبدأ 5 الصبح (الشيفت اللي بعد نص الليل بيتحسب على اليوم اللي قبله).</p>`;
}
function attEdit(uid, day, list) {
  const u = list[0] || {};
  const base = /* @__PURE__ */ new Date(day + "T00:00");
  const toHM = (ms) => {
    const x = new Date(ms);
    return `${pad(x.getHours())}:${pad(x.getMinutes())}`;
  };
  const toMs = (hm) => {
    if (!hm) return null;
    const [h, mi] = hm.split(":").map(Number);
    const d = new Date(base);
    d.setHours(h, mi, 0, 0);
    if (h < 5) d.setDate(d.getDate() + 1);
    return +d;
  };
  let rows = list.slice().sort((a, b) => a.start - b.start).map((x) => ({ id: x.id, s: toHM(x.start), e: x.end ? toHM(x.end) : "", del: false }));
  const m = modal(`<h3>✏️ ساعات ${esc(u.name || "")} — ${day.slice(5).split("-").reverse().join("/")}</h3><p class="muted" style="margin:0 0 6px">اليوم من 5 الصبح لـ 5 الصبح اللي بعده. سيب «لـ» فاضية لو لسه شغال.</p><div id="aeR"></div>
    <button class="sm" id="aeAdd" style="margin-top:6px">➕ شيفت</button><p id="aeT" style="font-weight:800;margin:8px 0"></p><button class="primary" style="width:100%" id="aeGo">💾 حفظ</button>`);
  const tot = () => rows.filter((r) => !r.del && r.s && r.e).reduce((t, r) => {
    let a = toMs(r.s), b = toMs(r.e);
    if (b <= a) b += 864e5;
    return t + (b - a) / 36e5;
  }, 0);
  const draw = () => {
    $("#aeR", m).innerHTML = rows.map((r, i) => r.del ? "" : `<div class="row" style="gap:6px;align-items:end;margin-bottom:4px"><div><label>من</label><input type="time" data-s="${i}" value="${r.s}"></div><div><label>لـ</label><input type="time" data-e="${i}" value="${r.e}"></div><button class="sm bad" data-d="${i}" style="flex:0 0 auto">🗑️</button></div>`).join("") || '<p class="muted">مفيش شيفتات — اليوم هيبقى 0 ساعة</p>';
    $("#aeT", m).textContent = `الإجمالي: ${r1(tot())} ساعة`;
    $$("[data-s]", m).forEach((x) => x.oninput = () => {
      rows[x.dataset.s].s = x.value;
      $("#aeT", m).textContent = `الإجمالي: ${r1(tot())} ساعة`;
    });
    $$("[data-e]", m).forEach((x) => x.oninput = () => {
      rows[x.dataset.e].e = x.value;
      $("#aeT", m).textContent = `الإجمالي: ${r1(tot())} ساعة`;
    });
    $$("[data-d]", m).forEach((x) => x.onclick = () => {
      rows[x.dataset.d].del = true;
      draw();
    });
  };
  draw();
  $("#aeAdd", m).onclick = () => {
    rows.push({ s: "", e: "", del: false });
    draw();
  };
  $("#aeGo", m).onclick = async () => {
    const live = rows.filter((r) => !r.del);
    if (live.some((r) => !r.s)) return toast("اكتب وقت البداية لكل شيفت");
    for (const r of rows) {
      if (r.del) {
        if (r.id) await B.del("shifts", r.id);
        continue;
      }
      const st = toMs(r.s);
      let en = r.e ? toMs(r.e) : null;
      if (en != null && en <= st) en += 864e5;
      const d = { start: st, end: en, open: en == null };
      if (r.id) await B.set("shifts", r.id, d, true);
      else await B.add("shifts", { uid, name: u.name || "", branch: u.branch || "", ...d, period: periodOf(st), by: ME.name });
    }
    m.remove();
    toast(`💾 اتظبطت ساعات ${u.name || ""}: ${r1(tot())} ساعة`);
  };
}
function tripExpected(list, at) {
  const l = [...list].sort((a, b) => expDel(a.zone, a.branch, at) - expDel(b.zone, b.branch, at));
  let t = 0, prev = null;
  l.forEach((o) => {
    const e = expDel(o.zone, o.branch, at);
    t += prev ? Math.max(HAND + 2, e - expDel(prev.zone, prev.branch, at) + HAND) : e;
    prev = o;
  });
  return prev ? t + expRet(prev.zone, prev.branch, at) : 0;
}
function tripsOf(orders) {
  const g = {};
  orders.filter((o) => !o.voided && o.tDep && o.tRet && o.status !== "canceled").forEach((o) => {
    var _a2;
    return (g[_a2 = o.uid + "|" + o.tRet] || (g[_a2] = [])).push(o);
  });
  return Object.values(g).map((l) => {
    const dep = Math.min(...l.map((o) => o.tDep)), ret = l[0].tRet, act = (ret - dep) / 6e4, exp = tripExpected(l.filter((o) => o.tDel || o.status === "delivered"), dep);
    return { uid: l[0].uid, name: l[0].name, l, dep, ret, act, exp, diff: act - exp };
  }).filter((t) => t.exp > 0 && t.act > 0 && t.act < 240).sort((a, b) => b.dep - a.dep);
}
function tripsHTML(orders) {
  const T = tripsOf(orders), r0 = (x) => Math.round(x), sg = (x) => (x > 0 ? "+" : "") + r0(x);
  if (!T.length) return '<div class="card"><p class="muted" style="text-align:center">مفيش طلعات كاملة (خرج ورجع) في الفترة دي</p></div>';
  const tag = (t) => {
    const tol = Math.max(5, t.exp * 0.2);
    return t.diff > tol ? '<span class="pill r">بطيء</span>' : t.diff < -Math.max(5, t.exp * 0.25) ? '<span class="pill g">سريع</span>' : '<span class="pill">طبيعي</span>';
  };
  const by = Object.values(T.reduce((g, t) => {
    var _a2;
    const r = g[_a2 = t.uid] || (g[_a2] = { name: t.name, n: 0, ord: 0, exp: 0, act: 0, slow: 0 });
    r.n++;
    r.ord += t.l.length;
    r.exp += t.exp;
    r.act += t.act;
    if (t.diff > Math.max(5, t.exp * 0.2)) r.slow++;
    return g;
  }, {})).map((r) => ({ ...r, eff: r.act ? r.exp / r.act * 100 : 0 })).sort((a, b) => b.eff - a.eff);
  return `<div class="card"><h3>🛵 تقييم المناديب على الطلعة كلها</h3><p class="muted" style="font-size:13px">المفروض = توصيل كل أوردرات الطلعة بالترتيب الأقرب + الرجوع للصيدلية (بمتوسطات المناطق). الكفاءة 100% = بالظبط زي المفروض، أكتر = أسرع.</p>
    <div class="tblwrap"><table><tr><th>المندوب</th><th>طلعات</th><th>أوردرات</th><th>المفروض</th><th>الفعلي</th><th>الفرق</th><th>الكفاءة</th><th>طلعات بطيئة</th></tr>
    ${by.map((r) => `<tr><td><b>${esc(r.name)}</b></td><td>${r.n}</td><td>${r.ord}</td><td>${r0(r.exp)} د</td><td>${r0(r.act)} د</td><td style="color:${r.act > r.exp ? "var(--bad)" : "var(--ok)"}"><b>${sg(r.act - r.exp)} د</b></td><td><b>${r0(r.eff)}%</b></td><td>${r.slow ? `<span class="pill r">${r.slow}</span>` : "0"}</td></tr>`).join("")}</table></div></div>
    <div class="card"><h3>كل الطلعات (${T.length})</h3><div class="tblwrap"><table><tr><th>المندوب</th><th>خرج</th><th>رجع</th><th>الأوردرات</th><th>المفروض</th><th>الفعلي</th><th>الفرق</th><th></th></tr>
    ${T.map((t) => `<tr><td>${esc(t.name)}</td><td>${fmtD(t.dep)} ${fmtT(t.dep)}</td><td>${fmtT(t.ret)}</td><td>${t.l.length}: ${t.l.map((o) => esc(o.zone)).join("، ")}</td><td>${r0(t.exp)} د</td><td>${r0(t.act)} د</td><td style="color:${t.diff > 0 ? "var(--bad)" : "var(--ok)"}"><b>${sg(t.diff)} د</b></td><td>${tag(t)}</td></tr>`).join("")}</table></div></div>`;
}
async function dayAccData(day, bf = [], uid = null) {
  const t0 = +/* @__PURE__ */ new Date(day + "T05:00"), t1 = t0 + 864e5;
  const oq = uid ? [["uid", "==", uid], ["period", "==", periodOf(t0)]] : [["period", "==", periodOf(t0)], ...bf], hq = uid ? [["uid", "==", uid]] : bf.length ? bf : [["ts", ">=", t0]];
  const [ol, hl] = await Promise.all([B.query("orders", oq).catch(() => []), B.query("handovers", hq).catch(() => [])]);
  return { orders: ol.filter((o) => o.tOut >= t0 && o.tOut < t1), hands: hl.filter((h) => h.ts >= t0 && h.ts < t1) };
}
function dayAccGrid({ orders, hands }) {
  const g = {};
  orders.forEach((o) => {
    var _a2;
    return (g[_a2 = o.uid] || (g[_a2] = { name: o.name, o: [], h: [] })).o.push(o);
  });
  hands.forEach((h) => {
    var _a2;
    return (g[_a2 = h.uid] || (g[_a2] = { name: h.name, o: [], h: [] })).h.push(h);
  });
  const l = Object.values(g).sort((a, b) => a.name.localeCompare(b.name, "ar"));
  return l.length ? `<div class="acct-grid scrolltop">${l.map((r) => accountHTML(r.o, r.h, false, r.name)).join("")}</div>` : '<p class="muted" style="text-align:center">مفيش أوردرات في اليوم ده</p>';
}
const dayPickHTML = (id, val) => `<div class="card" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>📅 حساب يوم:</b><input type="date" id="${id}" value="${val || ""}" max="${workDay()}" style="flex:0 0 auto;padding:6px 8px">${val ? `<button class="sm" data-dpclr="${id}">↩︎ الحساب المفتوح</button>` : '<span class="muted">(دلوقتي: الحساب المفتوح من آخر تقفيل)</span>'}</div>`;
document.addEventListener("click", (e) => {
  var _a2, _b2;
  const b = (_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, "[data-pdup]");
  if (!b) return;
  e.stopPropagation();
  const id = b.dataset.pdup;
  if (TKX.id !== id || Date.now() - TKX.at > 4e3) {
    TKX = { id, at: Date.now() };
    $$(".tk-u.arm").forEach((x) => {
      x.classList.remove("arm");
      x.textContent = "لغا";
    });
    b.classList.add("arm");
    b.textContent = "متأكد؟";
    setTimeout(() => {
      if (TKX.id !== id || Date.now() - TKX.at < 3900) return;
      TKX = { id: "", at: 0 };
      $$(".tk-u.arm").forEach((x) => {
        x.classList.remove("arm");
        x.textContent = "لغا";
      });
    }, 4e3);
    return;
  }
  TKX = { id: "", at: 0 };
  fire(B.set("prints", id, { taken: true, undone: true, undoneBy: "✖ اتلغى — " + ((ME == null ? void 0 : ME.name) || ""), undoneAt: Date.now() }, true));
  b.disabled = true;
  {
    const w = b.closest(".lf-r");
    if (w) {
      w.classList.add("ok");
      w.innerHTML = "<b>✓ اتلغى</b>";
    }
  }
  toast("✖ الأوردر اتلغى واتشال من المستني");
});
document.addEventListener("click", async (e) => {
  var _a2, _b2;
  const b = (_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, "[data-zph]");
  if (!b) return;
  e.stopPropagation();
  const d = await loadPhoto(b.dataset.zph).catch(() => "");
  modal(d ? `<img class="fullimg" src="${d}">` : "<p>صورة الريسيت مش موجودة</p>");
});
document.addEventListener("click", (e) => {
  var _a2, _b2;
  const b = (_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, "[data-phold]");
  if (!b) return;
  e.stopPropagation();
  const id = b.dataset.phold;
  const dt = (k) => {
    const d = /* @__PURE__ */ new Date();
    d.setDate(d.getDate() + k);
    return d;
  }, ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const m = modal(`<h3>⏸ الأوردر ده متأجل لإمتى؟</h3><p class="muted" style="margin:0 0 8px">هيتشال من «في الصيدلية» ومن التأخير، ويرجع لوحده في ميعاده كأنه لسه مطبوع.</p>
    <div class="mini" style="gap:6px;flex-wrap:wrap">${[[30, "نص ساعة"], [60, "ساعة"], [120, "ساعتين"], [180, "3 ساعات"]].map(([v, l]) => `<button class="sm" data-hm="${v}">${l}</button>`).join("")}</div>
    <label style="margin-top:12px;display:block;font-weight:800">أو اختار التاريخ والساعة</label>
    <div class="hdt"><input type="date" id="hD" value="${ymd(dt(0))}" min="${ymd(dt(0))}" max="${ymd(dt(7))}"><input type="time" id="hT"></div><button class="primary" style="width:100%;margin-top:8px" id="hGo">⏸ تأجيل</button>`);
  const go = (due) => {
    if (!(due > Date.now() + 6e4)) return toast("اختار وقت جاي");
    m.remove();
    fire(B.set("prints", id, { taken: true, undone: true, undoneBy: "⏸ مؤجل — " + ((ME == null ? void 0 : ME.name) || ""), undoneAt: due }, true));
    toast(`⏸ اتأجل لـ ${heldWhen(due)}`);
  };
  $$("[data-hm]", m).forEach((x) => x.onclick = () => go(Date.now() + +x.dataset.hm * 6e4));
  $("#hGo", m).onclick = () => {
    const v = $("#hT", m).value, dv = $("#hD", m).value;
    if (!dv) return toast("اختار التاريخ");
    if (!v) return toast("اختار الساعة");
    const [y, mo, da] = dv.split("-").map(Number), [h, mi] = v.split(":").map(Number), d = new Date(y, mo - 1, da, h, mi, 0, 0);
    if (d.getTime() > dt(8).getTime()) return toast("أقصى تأجيل أسبوع");
    go(d.getTime());
  };
});
const compHTML = (docs) => {
  const lim = workDayOf(Date.now() - 36 * 36e5), by = {};
  (docs || []).filter((d) => d.kind === "comp" && d.day >= lim).forEach((d) => {
    if (!by[d.branch] || by[d.branch].day < d.day) by[d.branch] = d;
  });
  const L2 = Object.values(by);
  if (!L2.length) return "";
  return L2.map((d) => {
    let W = [];
    try {
      W = JSON.parse(d.winners || "[]");
    } catch (e) {
    }
    return `<div class="compc"><div class="comp-h"><span class="comp-cup">🏆</span><div><div class="comp-t">أبطال المناديب</div><div class="comp-d">${esc(d.branch)} · ${esc(d.day)}</div></div></div><div class="comp-g">${W.map((w) => `<div class="comp-w"><div class="comp-c">${esc(w.title)}</div><div class="comp-n">${esc(w.name)}</div><div class="comp-s">${esc(w.stat)}</div><div class="comp-p">🎁 ${esc(w.prize || "")}</div></div>`).join("")}</div></div>`;
  }).join("");
};
const compShow = (docs) => {
  const lim = workDayOf(Date.now() - 36 * 36e5);
  let seen = {};
  try {
    seen = JSON.parse(localStorage.compSeen || "{}");
  } catch (e) {
  }
  const L2 = (docs || []).filter((d) => d.kind === "comp" && d.day >= lim && !seen[d.day + "|" + d.branch]);
  if (!L2.length || document.getElementById("compOv")) return;
  const ov = document.createElement("div");
  ov.id = "compOv";
  ov.className = "compov";
  ov.innerHTML = compHTML(L2) + '<div class="compov-x">دوس في أي حتة علشان تقفلها</div>';
  ov.onclick = () => {
    L2.forEach((d) => {
      seen[d.day + "|" + d.branch] = 1;
    });
    try {
      localStorage.compSeen = JSON.stringify(seen);
    } catch (e) {
    }
    ov.remove();
  };
  document.body.appendChild(ov);
};
const compListen = (br, cb) => B.listen("board", [["kind", "==", "comp"], ...br ? [["branch", "==", br]] : []], cb);
let HELD = [];
const heldWhen = (t) => {
  const a = new Date(t), b = /* @__PURE__ */ new Date(), k = Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
  return (k === 0 ? "" : k === 1 ? "بكره " : k === 2 ? "بعد بكره " : `${a.toLocaleDateString("ar-EG", { weekday: "long" })} ${a.getDate()}/${a.getMonth() + 1} `) + fmtT(t);
};
async function prevPrint(br, ts, inv, id, ck) {
  const a = await prevInv(br, ts, inv, id);
  if (a.undo || a.skip || !ck) return a;
  return prevCust(br, ts, ck, id);
}
const rcptImg = async (j) => {
  if (j._d) return j._d;
  const c = new AbortController(), tm = setTimeout(() => c.abort(), 4e3);
  const d = await (await fetch(`http://127.0.0.1:47123/jobs?after=999999999&img=${j.id}`, { signal: c.signal, cache: "no-store" })).json();
  clearTimeout(tm);
  return j._d = d;
};
const rcptRead = (j) => !j.im || j.ck && parseFloat(j.am) > 0 ? null : Promise.race([rcptRead0(j), new Promise((r) => setTimeout(r, 5e3))]);
async function rcptRead0(j) {
  try {
    const d = await rcptImg(j);
    if (!(d == null ? void 0 : d.img)) return;
    const M = await import("./rcpt.js?v=1227i"), r = await M.readRcptImg("data:image/png;base64," + d.img);
    if (!(parseFloat(j.am) > 0) && r.am > 0) j.am = r.am;
    if (!j.ck && r.ph) j.ck = custKey(r.ph);
  } catch (x) {
    console.warn("rcpt read", (x == null ? void 0 : x.message) || x);
  }
}
async function rcptUp(j, br) {
  const amt = parseFloat(j.am) || 0, A = amt > 0 ? { am: amt } : {};
  if (!j.im) return A;
  try {
    const d = await rcptImg(j);
    if (!(d == null ? void 0 : d.img) || d.img.length > 12e4) return A;
    const id = B.newId();
    fire(B.set("photos", id, { uid: ME.uid, branch: br, data: "data:image/png;base64," + d.img, period: periodOf(j.ts), ts: Date.now(), pub: !!j.ck, prn: true }));
    const zr = br === "الحدايق" ? await Promise.race([import("./zr.js?v=0103").then((m) => m.readZone("data:image/png;base64," + d.img)).catch(() => ""), new Promise((q) => setTimeout(q, 4e3, ""))]) : "";
    return { rp: id, ...zr ? { zr } : {}, ...A };
  } catch (e) {
    return A;
  }
}
const CN = /* @__PURE__ */ new Map();
let cnBusy = false, cnT = 0;
let cnRe = 0;
const cnEv = () => document.dispatchEvent(new Event("cnfill"));
function custFill(l) {
  if (!ME || ME.role === "rider") return;
  const w = l.filter((p) => p.ck && !CN.has(p.ck));
  if (!w.length) return;
  if (cnBusy || Date.now() - cnT < 15e3) {
    if (!cnRe) cnRe = setTimeout(() => {
      cnRe = 0;
      cnEv();
    }, 15500);
    return;
  }
  cnBusy = true;
  cnT = Date.now();
  const ks = [...new Set(w.map((p) => p.ck))].slice(0, 40);
  linkKey().then((k) => {
    if (!k) throw new Error("no key");
    return lkRpc("cust_by_ck", { p_branch: w[0].branch || "فيصل", p_cks: ks });
  }).then(({ data, error }) => {
    if (error) throw error;
    ks.forEach((k) => CN.set(k, null));
    (data || []).forEach((x) => CN.set(x.ck, { n: x.n || "", p: x.p || "" }));
    cnT = 0;
    cnBusy = false;
    pwDraw();
    cnEv();
  }).catch((e) => console.warn("cust", (e == null ? void 0 : e.message) || e)).finally(() => {
    cnBusy = false;
  });
}
const custTxt = (p) => {
  const c = p.ck && CN.get(p.ck);
  return c ? c.n || c.p : p.ck && CN.has(p.ck) ? "عميل جديد" : "";
};
document.addEventListener("click", async (e) => {
  var _a2, _b2;
  const b = (_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, "[data-pcp]");
  if (!b) return;
  toast(await copyText(b.dataset.pcp) ? "الرقم اتنسخ ✅" : "مانفعش ينسخ");
});
const RC = /* @__PURE__ */ new Map();
let rcBusy = false;
async function rcCrop(src) {
  const b = atob(src.split(",")[1]), u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  const im = await createImageBitmap(new Blob([u], { type: "image/png" })), W = im.width;
  const [x1, y0, y1] = W > 900 ? [998, 240, 296] : [448, 134, 164];
  if (im.height < 400) return "";
  const c = document.createElement("canvas");
  c.width = x1;
  c.height = y1 - y0;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(im, 0, -y0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let a = 1e9, z = -1;
  for (let i = 0; i < d.length; i += 4) if (d[i] < 128) {
    const x = (i >> 2) % c.width;
    if (x < a) a = x;
    if (x > z) z = x;
  }
  if (z - a < 12) return "";
  const o = document.createElement("canvas");
  o.width = z - a + 3;
  o.height = c.height;
  o.getContext("2d").drawImage(c, a - 1, 0, o.width, o.height, 0, 0, o.width, o.height);
  return o.toDataURL("image/png");
}
const rcNeed = (p) => p.id && p.rp && !RC.has(p.id) && (!p.ck || CN.has(p.ck) && !CN.get(p.ck));
async function rcFill(l) {
  if (rcBusy || !ME || ME.role === "rider") return;
  const w = l.filter(rcNeed).slice(0, 6);
  if (!w.length) return;
  rcBusy = true;
  try {
    for (const p of w) {
      const x = { im: "", p: "" };
      RC.set(p.id, x);
      try {
        const f = await B.get("photos", p.rp);
        if (!/^data:image\/png/.test((f == null ? void 0 : f.data) || "")) continue;
        x.im = await rcCrop(f.data).catch(() => "");
        const M = await import("./rcpt.js?v=1227i"), r = await M.readRcptImg(f.data);
        if (r.ph && (!p.ck || custKey(r.ph) === p.ck)) x.p = cleanPhone(r.ph);
      } catch (e) {
        console.warn("rcpt name", (e == null ? void 0 : e.message) || e);
      }
      document.querySelectorAll("[data-tk]").forEach((e) => {
        if (e.dataset.tk === p.id) e.outerHTML = tkHTML(p);
      });
    }
  } finally {
    rcBusy = false;
  }
}
const PW = /* @__PURE__ */ new Map(), pwDraw = () => {
  document.querySelectorAll("[data-pw]").forEach((e) => {
    const p = PW.get(e.dataset.pw);
    if (p && CN.has(p.ck)) {
      PW.delete(e.dataset.pw);
      e.outerHTML = tkHTML(p);
    }
  });
};
const IC = { wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.4-4.1A8 8 0 1 1 8.300 18.700z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8.500 10.500h7M8.500 13.500h4.500" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', cp: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.500" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 5.500A1.500 1.500 0 0 0 14.500 4h-9A1.500 1.500 0 0 0 4 5.500v9A1.500 1.500 0 0 0 5.500 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' };
const tkT = (t) => new Date(t).toLocaleTimeString("ar-EG-u-nu-latn", { hour: "numeric", minute: "2-digit" });
const tkPh = (p) => {
  var _a2, _b2;
  const x = p.ck && ((_a2 = CN.get(p.ck)) == null ? void 0 : _a2.p) || ((_b2 = RC.get(p.id)) == null ? void 0 : _b2.p) || "";
  return /^01\d{9}$/.test(x) ? x : "";
};
const tkHTML = (p) => {
  var _a2;
  const wait = !!p.ck && !!p.id && !CN.has(p.ck);
  if (wait) PW.set(p.id, p);
  const m = Math.max(0, Math.floor((Date.now() - p.ts) / 6e4)), ph = tkPh(p), t = custTxt(p), nm = t && t !== ph ? t : ph ? "من غير اسم" : wait ? "بيحمّل…" : t || "من غير رقم";
  const am = TKX.id === p.id && Date.now() - TKX.at < 4e3, rc = ((_a2 = RC.get(p.id)) == null ? void 0 : _a2.im) || "", NM = rc ? `<img class="tk-im" src="${rc}" alt="اسم العميل من الريسيت">` : `<span dir="auto">${esc(nm)}</span>`;
  return `<article data-tk="${esc(p.id)}" class="tk ${m >= W_PT ? "tk-r" : m >= W_WARN ? "tk-y" : "tk-g"}"${wait ? ` data-pw="${esc(p.id)}"` : ""} title="اتطبع ${tkT(p.ts0 || p.ts)}${p.inv ? " · فاتورة " + esc(p.inv) : ""}"><div class="tk-s">${m < 1 ? '<b class="tk-now">دلوقتي</b>' : `<b>${m}</b><span>دقيقة</span>`}</div><div class="tk-b">
    <div class="tk-1">${ph ? `<a class="tk-n" href="https://api.whatsapp.com/send?phone=2${ph}" target="_blank" rel="noopener" title="افتح واتساب العميل">${NM}${IC.wa}</a>` : `<span class="tk-n ${t ? "" : "tk-x"}">${NM}</span>`}${+p.am > 0 ? `<b class="tk-a">${money(p.am)}</b>` : ""}</div>
    <div class="tk-2">${ph ? `<bdi>${ph}</bdi><button type="button" class="tk-i" data-pcp="${ph}" title="انسخ الرقم" aria-label="انسخ الرقم">${IC.cp}</button>` : `<bdi>${p.inv ? "فاتورة " + esc(p.inv) : "اتطبع " + tkT(p.ts0 || p.ts)}</bdi>`}<button type="button" class="tk-h" data-phold="${p.id}" title="الأوردر ده متأجل لوقت تاني">مؤجل</button><button type="button" class="tk-u ${am ? "arm" : ""}" data-pdup="${p.id}" title="الأوردر ده اتلغى">${am ? "متأكد؟" : "لغا"}</button></div></div></article>`;
};
let TKX = { id: "", at: 0 };
function md5(t) {
  const K = [], R = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0;
  const n = t.length, w = new Int32Array(((n + 8 >> 6) + 1) * 16);
  for (let i = 0; i < n; i++) w[i >> 2] |= t.charCodeAt(i) << i % 4 * 8;
  w[n >> 2] |= 128 << n % 4 * 8;
  w[w.length - 2] = n * 8;
  let h = [1732584193, -271733879, -1732584194, 271733878];
  for (let o = 0; o < w.length; o += 16) {
    let [a, b, c, d] = h;
    for (let i = 0; i < 64; i++) {
      const q = i >> 4, f = q === 0 ? b & c | ~b & d : q === 1 ? d & b | ~d & c : q === 2 ? b ^ c ^ d : c ^ (b | ~d), g = q === 0 ? i : q === 1 ? (5 * i + 1) % 16 : q === 2 ? (3 * i + 5) % 16 : 7 * i % 16;
      const x = a + f + K[i] + w[o + g] | 0, s = R[q * 4 + i % 4];
      a = d;
      d = c;
      c = b;
      b = b + (x << s | x >>> 32 - s) | 0;
    }
    h = [h[0] + a | 0, h[1] + b | 0, h[2] + c | 0, h[3] + d | 0];
  }
  return h.map((v) => [0, 8, 16, 24].map((k) => (v >>> k & 255).toString(16).padStart(2, "0")).join("")).join("");
}
const custKey = (p) => {
  const d = cleanPhone(p || "");
  return /^01\d{9}$/.test(d) ? md5(d).slice(0, 12) : "";
};
async function rcptFor(phone, amount, br) {
  const ck = custKey(phone);
  if (!ck) return "";
  const l = (await B.query("prints", [["day", "==", workDay()], ["ck", "==", ck]]).catch(() => [])).filter((p) => p.branch === br && p.rp && Date.now() - p.ts < 6 * 36e5).sort((a, b) => b.ts - a.ts);
  const x = l.find((p) => p.am > 0 && Math.abs(p.am - amount) < 1) || (l[0] && !(l[0].am > 0) ? l[0] : null);
  return x ? x.rp : "";
}
const pickPrint = (l, phone, amt) => {
  const w = l.filter((p) => !p._claimed).sort((a, b) => a.ts - b.ts), ck = custKey(phone), v = +amt || 0;
  return ck && w.filter((p) => p.ck === ck).pop() || v > 0 && w.filter((p) => +p.am > 0 && Math.abs(p.am - v) < 1).pop() || w.find((p) => !p.ck && !(+p.am > 0)) || w.find((p) => !p.ck) || w[0];
};
const rePrint = (l, phone, waiting) => {
  const ck = custKey(phone);
  if (!ck || waiting.some((p) => p.ck === ck && !p._claimed)) return null;
  const o = l.filter((o2) => o2.status === "canceled" && o2.printId && custKey(o2.phone) === ck && Date.now() - (o2.tCan || o2.tOut || 0) < 36e5).sort((a, b) => b.tOut - a.tOut)[0];
  return o ? { id: o.printId } : null;
};
const heldKeys = /* @__PURE__ */ new Map();
const heldFill = (l) => Promise.all(l.filter((p) => p.heldFrom && !p.ck).map(async (p) => {
  if (!heldKeys.has(p.heldFrom)) {
    let o = null, id = p.heldFrom, r = {};
    for (let n = 0; id && n < 8; n++) {
      o = await B.get("prints", id).catch(() => null);
      if (!o) return;
      r = { ...o.rp ? { rp: o.rp } : {}, ...o.zr ? { zr: o.zr } : {}, ck: o.ck || "", inv: o.inv || "", ...+o.am > 0 ? { am: o.am } : {} };
      if (o.ck || o.rp || o.inv) break;
      id = o.heldFrom;
    }
    heldKeys.set(p.heldFrom, r);
  }
  Object.assign(p, heldKeys.get(p.heldFrom));
}));
const goneOrder = (p, orders, now) => p.heldFrom && orders.find((o) => o.printId === p.heldFrom && !o.voided && o.status !== "canceled") || p.ck && orders.find((o) => o.branch === p.branch && !o.voided && o.status !== "canceled" && o.printId !== p.id && o.tOut >= (p.heldFrom ? p.heldAt || p.ts : p.ts) && now - o.tOut > 6e4 && custKey(o.phone) === p.ck);
const heldIs = (p, o) => {
  const k = custKey(o.phone);
  return p.branch === o.branch && (p.ck ? !!k && p.ck === k : +p.am > 0 && Math.abs(p.am - o.amount) < 1);
};
const goneHeld = (p, orders) => (orders || []).some((o) => !o.voided && o.status !== "canceled" && (o.printId === p.id || o.tOut >= p.ts && heldIs(p, o)));
async function heldHit(phone, amount, br, waiting) {
  const o = { phone, amount: +amount || 0, branch: br }, ck = custKey(phone);
  if (waiting.some((p) => !p._claimed && (ck && p.ck === ck || +p.am > 0 && Math.abs(p.am - o.amount) < 1))) return null;
  const q = Promise.all([0, 1].map((k) => B.query("prints", [["day", "==", workDayOf(Date.now() - k * 864e5)], ["undone", "==", true], ["branch", "==", br]]).catch(() => []))).then((l) => l.flat().filter((p) => String(p.undoneBy || "").startsWith("⏸") && +p.undoneAt > Date.now() && heldIs(p, o)).sort((a, b) => b.ts - a.ts)[0] || null).catch(() => null);
  return Promise.race([q, new Promise((z) => setTimeout(() => z(null), 2500))]);
}
const reTaken = (o, all) => o.status === "canceled" && !o.voided && !o.settled && o.canOk !== false && !o.canNo && o.tCan && o.printId && custKey(o.phone) ? all.find((n) => n.id !== o.id && n.uid === o.uid && n.branch === o.branch && n.printId === o.printId && n.phone === o.phone && +n.amount === +o.amount && n.tOut >= o.tCan && n.tOut - o.tCan < 36e5 && !n.voided && n.status !== "canceled") || null : null;
let lastCnt = 0;
const blankPrint = (j) => {
  const b = !j.inv && !j.ck && lastCnt && j.ts >= lastCnt && j.ts - lastCnt <= 8e3;
  if (!b) lastCnt = j.ts;
  return b;
};
async function prevCust(br, ts, ck, id) {
  const l = (await B.query("prints", [["day", "==", workDayOf(ts)], ["ck", "==", ck]]).catch(() => [])).filter((p) => p.branch === br && p.id !== id);
  const wait = l.filter((p) => !p.taken);
  if (wait.length) return { undo: wait, cust: true };
  if (l.some((p) => p.undone && String(p.undoneBy || "").startsWith("⏸") && +p.undoneAt > Date.now())) return { skip: true, cust: true };
  const onRoad = await B.query("orders", [["branch", "==", br], ["status", "==", "out"]]).catch(() => []);
  if (onRoad.some((o2) => !o2.voided && ts - o2.tOut < 12 * 36e5 && custKey(o2.phone) === ck)) return { skip: true, cust: true };
  const gone = l.filter((p) => p.taken && !p.undone).sort((a, b) => b.ts - a.ts)[0];
  if (!(gone == null ? void 0 : gone.orderId)) return {};
  const o = await B.get("orders", gone.orderId).catch(() => null);
  return (o == null ? void 0 : o.status) === "out" && !o.voided ? { skip: true, cust: true } : {};
}
async function prevInv(br, ts, inv, id) {
  if (!inv) return {};
  const l = (await B.query("prints", [["day", "==", workDayOf(ts)], ["inv", "==", inv]]).catch(() => [])).filter((p) => p.branch === br && p.id !== id);
  const wait = l.filter((p) => !p.taken);
  if (wait.length) return { undo: wait };
  if (l.some((p) => p.undone && String(p.undoneBy || "").startsWith("⏸") && +p.undoneAt > Date.now())) return { skip: true };
  const gone = l.filter((p) => p.taken && !p.undone).sort((a, b) => b.ts - a.ts)[0];
  if (!gone) return {};
  const o = gone.orderId ? await B.get("orders", gone.orderId).catch(() => null) : null;
  return (o == null ? void 0 : o.status) === "returned" ? {} : { skip: true };
}
const undoPrev = (pv) => (pv.undo || []).forEach((p) => fire(B.set("prints", p.id, { taken: true, undone: true, undoneBy: "🔁 اتطبع تاني — تلقائي", undoneAt: Date.now() }, true)));
const heldListen = (bf) => {
  const P = {}, un = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
    const d = workDayOf(Date.now() - k * 864e5);
    return B.listen("prints", [["day", "==", d], ["undone", "==", true], ...bf || []], (l) => {
      P[d] = l;
      HELD = Object.values(P).flat().filter((p) => String(p.undoneBy || "").startsWith("⏸") && +p.undoneAt > Date.now());
      const hl = HELD;
      if (hl.some((p) => p.heldFrom && !p.ck)) heldFill(hl).then(() => {
        if (hl === HELD) cnEv();
      });
      cnEv();
    });
  });
  return () => un.forEach((u) => {
    try {
      u();
    } catch (e) {
    }
  });
};
const heldHTML = (h) => h.length ? `<div class="phl">${[...h].sort((a, b) => a.undoneAt - b.undoneAt).map((p) => `<div class="phrow"><span class="phtag">مؤجل</span><span>${custTxt(p) ? `<b class="phn" dir="auto">${esc(custTxt(p))}</b>` : ""}${+p.am > 0 ? `<b class="pha">${money(p.am)} ج</b>` : ""}<small>اتطبع ${tkT(p.ts)}، يرجع <b>${heldWhen(p.undoneAt)}</b> — ${esc(String(p.undoneBy).replace(/^⏸ مؤجل — /, ""))}</small></span><button class="sm" data-pback="${p.id}">رجّعه دلوقتي</button></div>`).join("")}</div>` : "";
document.addEventListener("click", (e) => {
  var _a2, _b2;
  const b = (_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, "[data-pback]");
  if (!b) return;
  e.stopPropagation();
  if (!confirm("ترجّع الأوردر المؤجل ده للصيدلية دلوقتي؟")) return;
  fire(B.set("prints", b.dataset.pback, { undoneAt: Date.now() }, true));
  HELD = HELD.filter((p) => p.id !== b.dataset.pback);
  toast("↩️ هيرجع للصيدلية خلال دقيقة");
});
const NA_MIN = 15, NA_MAX = 3, NA_GAP = 60, NA_SEC = 8;
let naQ = [];
const naParse = (q) => {
  try {
    const m = JSON.parse(q.na || "{}");
    return m && typeof m === "object" ? m : {};
  } catch (e) {
    return {};
  }
};
const naOf = (id) => {
  let b = null;
  naQ.forEach((q) => {
    const e = naParse(q)[id];
    if (e && +e.n > 0 && Date.now() - e.at < 12 * 36e5 && (!b || e.at > b.at)) b = { ...e, by: q.name || "", uid: q.uid || q.id };
  });
  return b;
};
const naEnd = (e) => e.off ? Math.min(+e.off, e.n >= NA_MAX ? 9e15 : e.at + NA_MIN * 6e4) : e.n >= NA_MAX ? 9e15 : e.at + NA_MIN * 6e4;
const naOn = (p) => {
  const e = naOf(p.id);
  return e && Date.now() < naEnd(e) ? e : null;
};
const naPaused = (p, now = Date.now()) => {
  const e = naOf(p.id);
  return e ? (+e.pm || 0) + Math.max(0, Math.min(now, naEnd(e)) - e.at) : 0;
};
const naLive = (l) => l.filter((p) => !naOn(p)).map((p) => {
  const m = naPaused(p);
  return m ? { ...p, ts0: p.ts, ts: p.ts + m } : p;
});
const naList = (l) => l.map((p) => ({ p, e: naOn(p) })).filter((x) => x.e).sort((a, b) => b.e.n - a.e.n || a.e.at - b.e.at);
const naHTML = (l) => {
  const L2 = naList(l);
  return L2.length ? `<div class="phl">${L2.map(({ p, e }) => `<div class="phrow narow ${e.n >= NA_MAX ? "nax" : ""}"><span class="phtag">📵 ${e.n >= NA_MAX ? "قرّر" : "مبيردش"}</span><span>${p.inv ? "فاتورة " + esc(p.inv) : "اتطبع " + fmtT(p.ts)} · ${telLink(esc(e.ph || ""))}${e.nk ? ' <b title="الرقم مش مقروء على الريسيت، راجعه">⚠️</b>' : ""}<small> — ${esc(e.by)}${e.wa ? " · 💬 واتساب" : ""} · ${e.n >= NA_MAX ? `اتصل ${e.n} مرات` : `مرة ${e.n} من ${NA_MAX} · يرجع ${fmtT(naEnd(e))}`}</small></span><button class="sm" data-nacan="${p.id}">✖ اتلغى</button>${e.n >= NA_MAX ? `<button class="sm phb" data-phold="${p.id}">⏸ مؤجل</button>` : ""}</div>`).join("")}</div>` : "";
};
document.addEventListener("click", (e) => {
  var _a2, _b2;
  const b = (_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, "[data-nacan]");
  if (!b) return;
  e.stopPropagation();
  if (!confirm("العميل مبيردش وهتلغي الأوردر ده؟ هيتشال من «في الصيدلية» خالص.")) return;
  fire(B.set("prints", b.dataset.nacan, { taken: true, undone: true, undoneBy: "✖ اتلغى، العميل مبيردش — " + ((ME == null ? void 0 : ME.name) || ""), undoneAt: Date.now() }, true));
  toast("✖ اتلغى واتشال من المستني");
});
const naWaText = (n) => {
  const br = ME.branch || "فيصل", tel = br === "الحدايق" ? "01067636685" : "01069556520", nm = (ME.name || "").trim(), hi = (/* @__PURE__ */ new Date()).getHours() >= 4 && (/* @__PURE__ */ new Date()).getHours() < 12 ? "صباح الخير" : "مساء الخير";
  return n >= NA_MAX ? `${hi} 🌷
مع حضرتك ${nm}، مندوب صيدليات خالد البدراوي.
كلمنا حضرتك أكتر من مرة على التليفون ومفيش رد.

أوردر حضرتك محفوظ عندنا في الصيدلية، وأول ما ترد علينا هنوصّله لحضرتك على طول.
📞 ${tel}` : `${hi} 🌷
مع حضرتك ${nm}، مندوب صيدليات خالد البدراوي.
بحاول أتواصل مع حضرتك على التليفون ومفيش رد.

أوردر حضرتك جاهز وعاوز أوصّله، ياريت حضرتك ترد عليا هنا أو تكلم الصيدلية:
📞 ${tel}`;
};
let naPre = null;
function queueCardHTML(q, meUid, pend, orders, held) {
  const pendAll = pend || [];
  if (orders && pend) pend = naLive(pend).filter((p) => !(p.heldFrom && goneOrder(p, orders, 9e15)));
  const { ready, loading, out, brk } = queueView(q);
  if (orders && pendAll.length) {
    custFill(pendAll);
    setTimeout(rcFill, 1500, pendAll);
  }
  if (orders) {
    const L2 = [...pend || []].sort((a, b) => a.ts - b.ts), n = L2.length, old = n ? Math.round((Date.now() - L2[0].ts) / 6e4) : 0, late = n && old >= PRINT_LATE, hl = (held || HELD).filter((p) => !goneHeld(p, orders));
    if (hl.length) custFill(hl);
    const rt = out.map((x) => ({ x, at: backEta(x.uid, orders) })).sort((a, b) => (a.at || 9e15) - (b.at || 9e15));
    const nx = ready.slice(1).map((x) => esc(x.name) + ntfIcon(x)).join("، "), eat = brk.map((x) => `${esc(x.name)} (${Math.max(0, Math.round((Date.now() - (+x.since || Date.now())) / 6e4))} د)`).join("، ");
    return `<div class="dq">
      <div class="dqs">
        <div class="dq-t ${ready.length ? "on" : ""}">${ready.length ? "<span>الدور على</span>" : ""}<b>${ready.length ? esc(ready[0].name) + ntfIcon(ready[0]) : "مفيش مندوب"}</b><small>${ready.length ? `هنا من ${tkT(ready[0].since)}${nx ? ` · بعده ${nx}` : ""}` : rt.length ? "كلهم بره" : "محدش في الصيدلية"}</small></div>
        <div class="dq-r">${rt.length ? rt.map(({ x, at }) => `<div class="dq-c"><span>${esc(x.name)}${ntfIcon(x)}</span>${at ? `<em data-eta="${at}">${etaTxt(at)}</em><small>يوصل ${tkT(at)}</small>` : "<small>لسه ما خرجش</small>"}</div>`).join("") : '<div class="dq-0">مفيش حد بره</div>'}</div>
        ${loading.length || eat ? `<div class="dq-m">${loading.length ? `<span>📦 بياخد أوردرات: ${loading.map((x) => esc(x.name)).join("، ")}</span>` : ""}${eat ? `<span>🍽️ بياكل: ${eat}</span>` : ""}</div>` : ""}
        <div class="dq-st"></div>
      </div>
      ${((sl) => sl.length ? `<div class="dq-sl">${sl.map(({ x, m }) => `<div>📵 <b>${esc(x.name)}</b> سلّم آخر أوردر من <b>${m} د</b> ولسه مسجّلش رجوعه<small>كلّموه يفتح البرنامج ويصوّر اللي معاه</small></div>`).join("")}</div>` : "")(rt.map(({ x, at }) => {
      const l = orders.filter((o) => o.uid === x.uid && !o.voided && !o.tRet && (o.status === "out" || o.status === "delivered")), t = Math.max(0, ...l.map((o) => +o.tDel || 0));
      return l.length && l.every((o) => o.status === "delivered") && at && Date.now() - at > 15 * 6e4 ? { x, m: Math.round((Date.now() - t) / 6e4) } : null;
    }).filter(Boolean))}
      <div class="dqh ${late ? "late" : ""}"><b class="dq-n">${n}</b><h4>${n ? n === 1 ? "أوردر في الصيدلية" : "أوردرات في الصيدلية" : "مفيش أوردرات مستنية"}</h4>${late ? `<p>أقدمهم من ${old} دقيقة، والمناديب بيرن عندهم${old >= 30 ? ". لو اتلغى دوس «لغا»" : ""}</p>` : ""}</div>
      ${n ? `<div class="tks">${L2.map(tkHTML).join("")}</div>` : ""}<div class="dq-h">${naHTML(pendAll)}${heldHTML(hl)}</div>
    </div>`;
  }
  return `<h3 style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap"><span>🚦 الدور على مين</span>${pendHTML(pend)}</h3>` + (ready.length ? `<div class="mini" style="gap:6px">${ready.map((x, i) => `<span class="pill ${i === 0 ? "o" : ""}" style="${x.uid === meUid ? "outline:2px solid var(--navy)" : ""};font-size:14px;padding:4px 10px">${i + 1}. ${esc(x.name)} <small class="muted">من ${fmtT(x.since)}</small></span>`).join("")}</div>` : '<p class="muted" style="margin:0">مفيش مندوب في الصيدلية دلوقتي</p>') + (loading.length ? `<div class="muted" style="margin-top:6px">📦 بياخد أوردرات: ${loading.map((x) => esc(x.name)).join("، ")}</div>` : "") + (out.length ? orders ? `<div style="margin-top:6px"><b>⏱️ متوقع يوصل:</b> <div class="mini" style="gap:6px;margin-top:4px">${out.map((x) => ({ x, at: backEta(x.uid, orders) })).sort((a, b) => (a.at || 9e15) - (b.at || 9e15)).map(({ x, at }) => `<span class="pill" style="font-size:14px;padding:4px 10px">🛵 ${esc(x.name)} · ${at ? `<span data-eta="${at}">${etaTxt(at)}</span> <small class="muted">(${fmtT(at)})</small>` : '<small class="muted">لسه ما خرجش</small>'}</span>`).join("")}</div></div>` : `<div class="muted">🛵 بره: ${out.map((x) => esc(x.name)).join("، ")}</div>` : "");
}
const tKey = (br, z) => (br || "فيصل") + "|" + z;
let TMUL = {}, TMV = null;
const tBk = (t) => {
  const d = new Date(t);
  return [(d.getDay() === 5 ? "f" : "w") + d.getHours(), "h" + d.getHours()];
};
const HD_T = { "منطقة د": [16, 8], "منطقة ج": [17], "منطقة ز": [20, 10], "الاستثماري": [23], "منطقة ك": [13, 11], "منطقة ع": [19, 7], "منطقة و": [13, 9], "منطقة م": [11], "منطقة ص": [24, 7], "مساكن الشباب": [20], "منطقة ل": [10, 4], "منطقة ن": [15, 6], "منطقة هـ": [15, 7], "اكتوبر": [41, 31], "مساكن الضباط": [26, 19], "منطقة ح": [13, 9], "مساكن الكهربا": [18, 13], "منطقة ط": [8, 3], "منطقة أ": [21, 11] }, HD_M = { "h21": 0.92, "h23": 0.88, "h22": 0.88, "h12": 1.13, "h20": 1.1, "h18": 0.88, "w18": 0.89, "w16": 1.05, "w12": 1.13, "f21": 0.81, "w14": 1.19, "w15": 1.25, "f23": 0.94, "w20": 0.93, "w19": 1.11, "h15": 1.2, "h14": 1.13, "w22": 0.88, "w1": 1.08, "w23": 0.83, "f0": 0.8, "w11": 0.94, "w13": 0.95, "h19": 1.05, "h11": 0.92, "h13": 0.91, "h0": 0.89, "h16": 1.1, "h1": 1.08, "w0": 0.9 };
const tMul = (br, t = Date.now()) => {
  var _a2, _b2;
  const m = br === "الحدايق" ? HD_M : TMUL[br || "فيصل"];
  if (!m) return 1;
  const [a, b] = tBk(t);
  return (_b2 = (_a2 = m[a]) != null ? _a2 : m[b]) != null ? _b2 : 1;
};
const expDel0 = (z, br) => {
  var _a2, _b2, _c, _d, _e, _f, _g;
  return (_g = (_e = (_c = br === "الحدايق" ? (_a2 = HD_T[z]) == null ? void 0 : _a2[0] : null) != null ? _c : (_b2 = TIMES[tKey(br, z)]) == null ? void 0 : _b2.del) != null ? _e : (_d = TIMES[z]) == null ? void 0 : _d.del) != null ? _g : ((_f = DRIVE[br || "فيصل"]) == null ? void 0 : _f[z]) != null ? Math.round(DRIVE[br || "فيصل"][z] * SLOW + HAND) : Math.round(8 + zPts(z) * 2);
};
const expRet0 = (z, br) => {
  var _a2, _b2, _c, _d, _e, _f, _g;
  return (_g = (_e = (_c = br === "الحدايق" ? (_a2 = HD_T[z]) == null ? void 0 : _a2[1] : null) != null ? _c : (_b2 = TIMES[tKey(br, z)]) == null ? void 0 : _b2.ret) != null ? _e : (_d = TIMES[z]) == null ? void 0 : _d.ret) != null ? _g : ((_f = DRIVE[br || "فيصل"]) == null ? void 0 : _f[z]) != null ? Math.round(DRIVE[br || "فيصل"][z] * SLOW + 2) : Math.round(5 + zPts(z) * 1.5);
};
let TFIX = null;
const tPeak = (t) => {
  const h = new Date(t).getHours();
  return h >= 14 && h < 21;
};
const fixOf = (z, br, t = Date.now()) => {
  var _a2;
  const f = (_a2 = TFIX == null ? void 0 : TFIX.z) == null ? void 0 : _a2[tKey(br, z)];
  if (!f || !(f.q > 0) || !(f.p > 0) || t < (+TFIX.from || 0)) return null;
  const T = tPeak(t) ? f.p : f.q, d = Math.round(T * (f.s > 0 && f.s < 1 ? f.s : 0.55));
  return { del: d, ret: T - d };
};
const expDel = (z, br, t) => {
  var _a2, _b2;
  return (_b2 = (_a2 = fixOf(z, br, t)) == null ? void 0 : _a2.del) != null ? _b2 : Math.round(expDel0(z, br) * tMul(br, t));
};
const expRet = (z, br, t) => {
  var _a2, _b2;
  return (_b2 = (_a2 = fixOf(z, br, t)) == null ? void 0 : _a2.ret) != null ? _b2 : Math.round(expRet0(z, br) * tMul(br, t));
};
const grace = (e) => Math.max(5, Math.round(e * 0.25));
const legBad = (leg, e) => leg > 60 && leg > 3 * e;
function computeLegs(orders) {
  var _a2;
  const out = {}, byU = {};
  orders.filter((o) => !o.voided).forEach((o) => {
    var _a3;
    return (byU[_a3 = o.uid] || (byU[_a3] = [])).push(o);
  });
  for (const list of Object.values(byU)) {
    const dl = list.filter((o) => o.tDel).sort((a, b) => a.tDel - b.tDel);
    dl.forEach((o, i) => {
      const start = Math.max(o.tDep || o.tOut, i > 0 && dl[i - 1].tDel > o.tOut ? dl[i - 1].tDel : 0);
      const leg = Math.max(0, (o.tDel - Math.min(start, o.tDel)) / 6e4), e = expDel(o.zone, o.branch, start || o.tOut);
      out[o.id] = { del: Math.round(leg), delExp: e, delLate: leg > e + grace(e) ? Math.round(leg - e) : 0, fast: !NO_GEO_ZONES.includes(o.zone) && leg < 2 ? Math.round(leg * 60) : 0 };
    });
    const groups = {};
    list.filter((o) => o.tRet && o.tDel).forEach((o) => {
      var _a3;
      return (groups[_a3 = o.tRet] || (groups[_a3] = [])).push(o);
    });
    for (const [t, g] of Object.entries(groups)) {
      const last = g.reduce((a, b) => b.tDel > a.tDel ? b : a);
      const leg = (+t - last.tDel) / 6e4, e = expRet(last.zone, last.branch, last.tDel);
      Object.assign(out[_a2 = last.id] || (out[_a2] = {}), { ret: Math.round(leg), retExp: e, retLate: leg > e + grace(e) ? Math.round(leg - e) : 0, retFor: g.length });
    }
  }
  return out;
}
function liveLeg(o, all) {
  if (!o.tDep) {
    const w = (Date.now() - o.tOut) / 6e4;
    return { waiting: true, wait: Math.round(w), leg: 0, exp: expDel(o.zone, o.branch), left: expDel(o.zone, o.branch), late: 0 };
  }
  const start = Math.max(o.tDep, ...all.filter((x) => x.uid === o.uid && x.tDel && x.tDel > o.tOut).map((x) => x.tDel));
  const leg = (Date.now() - start) / 6e4, e = expDel(o.zone, o.branch);
  return { leg: Math.round(leg), exp: e, left: Math.max(0, Math.round(e - leg)), late: leg > e + grace(e) ? Math.round(leg - e) : 0 };
}
const ZONE_RENAME = { "امبابه": "إمبابة", "البحر الاعظم": "البحر الأعظم", "العجوزه": "العجوزة", "المعتمديه": "المعتمدية", "ارض اللوا": "أرض اللواء", "الكونيسه": "الكونيسة", "الاخلاص": "الإخلاص", "ابوالهول": "أبو الهول", "المريطيه هرم": "المريوطية هرم", "نزله السيسي": "نزلة السيسي", "اخر فيصل": "آخر فيصل", "ساقيه مكي": "ساقية مكي", "الجيزه": "الجيزة", "شارع المحطه": "شارع المحطة", "نهيا": "ناهيا", "سهل حمزه": "سهل حمزة", "مريطيه فيصل": "المريوطية فيصل", "الكوم الاخضر": "الكوم الأخضر", "العمرانيه": "العمرانية", "بولاق": "بولاق الدكرور", "منشيه البكاري": "منشية البكاري", "طلبيه هرم": "الطالبية هرم", "مطبعه فيصل": "المطبعة فيصل", "مدينه عامر": "مدينة عامر", "المساحه": "المساحة", "طلبيه فيصل": "الطالبية فيصل", "اول فيصل": "أول فيصل" };
const HAD_ZONES = [[6, ["الاستثماري", "مساكن الكهربا", "مساكن الضباط", "مساكن الشباب"]], [4, ["منطقة أ", "منطقة ب", "منطقة ج", "منطقة د", "منطقة و", "منطقة ز", "منطقة ص"]], [3, ["منطقة هـ", "منطقة س", "منطقة ع", "منطقة م", "منطقة ن"]], [2, ["منطقة ح", "منطقة ك", "منطقة ل"]], [1, ["منطقة ط"]]];
const DEFAULT_DIRS = {
  // فيصل — المناطق القريبة (العشرين، الكفر، المطبعة، زنين) مش في اتجاه: تتجمع مع أي طلعة
  "فيصل ناحية آخر فيصل": ["حسن محمد", "التعاون فيصل", "الطوابق", "المريوطية فيصل", "الكوم الأخضر", "اللبيني فيصل", "التلاتيني الجديد", "آخر فيصل", "سهل حمزة", "عز الدين عمر", "تقسيم عمرو", "المساكن"],
  "فيصل ناحية الجيزة": ["أول فيصل", "مدكور فيصل", "الطالبية فيصل", "المساحة", "الجيزة", "شارع المحطة", "الملك الصالح"],
  "العمرانية والمنيب والبحر الأعظم": ["العمرانية", "المنيب", "ساقية مكي", "مدينة عامر", "البحر الأعظم", "المحولات", "خاتم المرسلين"],
  "الهرم": ["الطالبية هرم", "مدكور هرم", "التعاون هرم", "ترسا", "نزلة السيسي", "الإخلاص", "منشية البكاري", "المريوطية هرم", "الكونيسة", "اللبيني هرم", "مشعل", "أبو الهول"],
  "بولاق والمهندسين والدقي وإمبابة": ["بولاق الدكرور", "أرض اللواء", "المهندسين", "الدقي", "العجوزة", "إمبابة", "بشتيل"],
  "ناهيا والمعتمدية والبراجيل": ["ناهيا", "المعتمدية", "البراجيل"]
};
const dirOf = (z) => {
  const d = (CFG == null ? void 0 : CFG.dirs) || DEFAULT_DIRS;
  for (const [k, l] of Object.entries(d)) if (l.includes(z)) return k;
  return null;
};
const runOf = (o, all) => all.filter((x) => x.uid === o.uid && !x.voided && (o.tRet ? x.tRet === o.tRet : !x.tRet && x.status !== "returned"));
function mixedRun(o, all) {
  if (o.voided) return null;
  const ds = [...new Set(runOf(o, all).map((x) => dirOf(x.zone)).filter(Boolean))];
  return ds.length > 1 ? ds : null;
}
function offlineAlone(o, all) {
  if (o.zone !== "افلاين" || o.voided) return false;
  const g = all.filter((x) => x.uid === o.uid && !x.voided && (o.tRet ? x.tRet === o.tRet : !x.tRet && x.status !== "returned"));
  return g.length > 0 && g.every((x) => x.zone === "افلاين");
}
function zoneListHTML(f, sel, br = ME == null ? void 0 : ME.branch) {
  const norm = (s) => s.replace(/[ةه]/g, "ه").replace(/[أإآا]/g, "ا");
  f = norm((f || "").trim());
  return zoneGroups(br).map(([p, ns]) => {
    const l = ns.filter((n) => !f || norm(n).includes(f));
    return l.length ? `<div class="zgrp">${p} نقطة</div><div class="chips">${l.map((n) => `<button class="chip ${n === sel ? "sel" : ""}" data-z="${esc(n)}">${esc(n)}</button>`).join("")}</div>` : "";
  }).join("") || '<p class="muted">مفيش منطقة بالاسم ده</p>';
}
function newOrderSheet(photo, recent, onSave, rcZone) {
  let sel = null, pay = "";
  const m = modal(`<h3>أوردر جديد</h3><img class="prev" src="${photo}">
    <label>📞 موبايل العميل</label><input id="ph" type="tel" inputmode="numeric" dir="ltr" placeholder="01xxxxxxxxx أو +966…" maxlength="18"><div id="cinfo"></div>
    <div class="row"><div><label>قيمة الفاتورة (جنيه)</label><input id="am" type="number" inputmode="decimal" min="0" step="0.5" dir="ltr"></div>
    <div><label>مرتجع (لو مفيش اكتب 0)</label><input id="rt" type="number" inputmode="decimal" min="0" step="0.5" dir="ltr" placeholder="0"></div></div>
    <label>الدفع</label><div class="seg"><button data-pay="cash">💵 كاش</button><button data-pay="انستاباي">📱 انستاباي</button><button data-pay="فيزا">💳 فيزا</button><button data-pay="${PAIDK}">✅ خالص</button><button data-pay="paid">⚠️ خالص نتيجة خطأ</button></div>
    <label style="display:flex;align-items:center;gap:8px;margin-top:8px;font-weight:700"><input type="checkbox" id="depC" style="width:auto"> 💰 العميل دافع ديبوزيت (عربون) قبل كده</label>
    <div id="depBox" style="display:none;background:#fff7ec;border:1px solid #f3c98b;border-radius:10px;padding:8px;margin-top:4px"><div class="row"><div><label>مبلغ الديبوزيت</label><input id="depA" type="number" inputmode="decimal" min="0" step="0.5" dir="ltr"></div><div><label>دفعه إزاي</label><select id="depM"><option value="">اختار…</option><option>كاش في الصيدلية</option><option>انستاباي</option><option>فيزا</option></select></div></div><div id="depHint" style="font-weight:800;color:#a35200;margin-top:4px"></div></div>
    <div id="custBox" style="display:none"><label>اسم العميل</label><input id="cust"></div>
    <div id="zlk"></div><div id="zbx"><label>المنطقة</label><input id="zs" placeholder="🔍 دوّر على المنطقة…"><div id="zl"></div></div>
    <p id="nerr" class="late"></p>
    <div class="sticky-bottom"><button class="primary" style="width:100%;padding:14px" id="zok">تسجيل — طالع 🛵</button></div>`);
  const draw = () => {
    $("#zl", m).innerHTML = zoneListHTML($("#zs", m).value, sel);
    $$(".chip", m).forEach((b) => b.onclick = () => {
      sel = b.dataset.z;
      draw();
    });
  };
  $("#zs", m).oninput = draw;
  draw();
  if (naPre && Date.now() - naPre.t < 3 * 6e4) {
    const v = naPre.ph;
    setTimeout(() => {
      const e = $("#ph", m);
      if (e && !e.value) {
        e.value = v;
        e.oninput();
        toast("📞 الرقم اتكتب لوحده — راجعه على الريسيت");
      }
    }, 0);
  }
  naPre = null;
  let zBusy = null, zFor = "";
  const zLock = (p) => {
    if (!rcZone || zFor === p) return;
    zFor = p;
    const lk = $("#zlk", m), bx = $("#zbx", m);
    bx.style.display = "none";
    lk.innerHTML = '<div class="hzl w">🧾 بيقرا المنطقة من الريسيت…</div>';
    zBusy = rcZone(p).then((n) => {
      if (zFor !== p) return;
      if (n) {
        sel = n;
        draw();
        lk.innerHTML = `<div class="hzl"><small>المنطقة من الريسيت 🔒</small><b>${esc(n.replace("منطقة ", ""))}</b><i>${zoneCash(n)} ج</i></div>`;
      } else {
        bx.style.display = "";
        lk.innerHTML = `<div class="hzl u">🧾 منطقة الريسيت ماتقراش. اختارها، وهتتحسب ${PAY2.zones[0][0]} ج لحد ما د. خالد يراجعها</div>`;
      }
    }).catch(() => {
      bx.style.display = "";
      lk.innerHTML = "";
    }).finally(() => {
      if (zFor === p) zBusy = null;
    });
  };
  let lastLook = "", lastC = null;
  $("#ph", m).oninput = async () => {
    const p = cleanPhone($("#ph", m).value);
    if (!validPhone(p) || p === lastLook) {
      if (!validPhone(p)) $("#cinfo", m).innerHTML = "";
      return;
    }
    lastLook = p;
    zLock(p);
    const c = await B.get("customers", p).catch(() => null);
    if (cleanPhone($("#ph", m).value) !== p) return;
    lastC = c ? { ...c, phone: p } : null;
    if (!c) {
      $("#cinfo", m).innerHTML = '<div class="muted" style="margin:4px 0">🆕 عميل جديد</div>';
      return;
    }
    if (c.zone && CFG.zones.some((z) => z.n === c.zone) && !sel) {
      sel = c.zone;
      draw();
    }
    if (c.name && !$("#cust", m).value) $("#cust", m).value = c.name;
    $("#cinfo", m).innerHTML = `<div style="margin:4px 0;padding:6px 10px;border-radius:10px;background:#e8f6ee;color:#14663a;font-weight:700">👤 عميل قديم — طلب ${c.count || 1} مرة · آخر مرة ${esc(c.zone || "")} ${c.last ? "· " + new Date(c.last).toLocaleDateString("ar-EG", { day: "numeric", month: "short" }) : ""}${c.loc ? " · 📍 مكانه محفوظ (بعته بنفسه)" : c.dloc ? ` · 📍 اتسلّم في نفس المكان ${c.dloc.hits || 1} مرة` : ""}</div>`;
  };
  const depH = () => {
    const a = parseFloat($("#am", m).value) || 0, r = parseFloat($("#rt", m).value) || 0, d = parseFloat($("#depA", m).value) || 0;
    $("#depHint", m).textContent = d > 0 && a > 0 ? `حصّل من العميل ${money(Math.max(0, a - r - d))} ج بس` : "";
  };
  $("#depC", m).onchange = (e) => {
    $("#depBox", m).style.display = e.target.checked ? "" : "none";
    depH();
  };
  ["#depA", "#am", "#rt"].forEach((k) => $(k, m).addEventListener("input", depH));
  $$("[data-pay]", m).forEach((b) => b.onclick = () => {
    pay = b.dataset.pay;
    $$("[data-pay]", m).forEach((x) => x.classList.toggle("on", x === b));
    $("#custBox", m).style.display = pay === "paid" ? "" : "none";
  });
  $("#zok", m).onclick = () => {
    if (zBusy) return toast("ثانية، بيقرا منطقة الريسيت");
    const z = CFG.zones.find((z2) => z2.n === sel), amount = parseFloat($("#am", m).value), ret = parseFloat($("#rt", m).value) || 0, cust = $("#cust", m).value.trim(), phone = cleanPhone($("#ph", m).value);
    if (amount > 5e4 || ret > 5e4) return toast("⚠️ راجع المبلغ — شكله رقم تليفون");
    const err = !validPhone(phone) ? "اكتب موبايل العميل صح (مصري 01xxxxxxxxx أو دولي يبدأ بـ +)" : !(amount > 0) ? "اكتب قيمة الفاتورة" : $("#rt", m).value.trim() === "" ? "اكتب المرتجع (لو مفيش اكتب 0)" : ret < 0 ? "المرتجع مش مظبوط" : !pay ? "اختار طريقة الدفع" : !z ? "اختار المنطقة" : pay === "paid" && !cust ? "اكتب اسم العميل (الخالص)" : "";
    const depOn = $("#depC", m).checked, dep = depOn ? parseFloat($("#depA", m).value) || 0 : 0, depBy = depOn ? $("#depM", m).value : "";
    const err2 = err || (depOn && !(dep > 0) ? "اكتب مبلغ الديبوزيت" : depOn && !depBy ? "اختار العميل دفع الديبوزيت إزاي" : depOn && dep > amount - ret ? "الديبوزيت أكبر من الفاتورة" : "");
    if (err2) {
      $("#nerr", m).textContent = err2;
      return;
    }
    if ((lastC == null ? void 0 : lastC.phone) === phone && lastC.zone && z && lastC.zone !== z.n && !(rcZone && $("#zbx", m).style.display === "none") && !confirm(`⚠️ العميل ده اتسجّل قبل كده في منطقة «${lastC.zone}»${lastC.zoneBy ? ` (${lastC.zoneBy})` : ""}.
إنت اخترت «${z.n}». متأكد؟ هيتبعت تنبيه للإدارة.`)) return;
    m.remove();
    const tr = pay === "انستاباي" || pay === "فيزا" || pay === "محفظة" || pay === PAIDK;
    onSave({ z, amount, ret, pay: tr ? "cash" : pay, payReq: tr ? pay : "", cust, phone, dep, depBy });
  };
}
const spotDone = /* @__PURE__ */ new Set();
const FAR_DEL = 300;
const CAN_REASONS = { late: "⏰ اتأخرنا عليه", change: "✏️ هيزوّد أو هيغيّر حاجة", absent: "🚪 مش موجود" };
const canKind = (r) => {
  r = String(r || "").trim();
  if (CAN_REASONS[r]) return r;
  if (/ت[أاإ]خ[يّ]*ر|متأخر|اتأخر|اتاخر/.test(r)) return "late";
  if (/هيزو|هيزي?د|يزود|هيغي|يغير/.test(r)) return "change";
  if (/مش موجود|مش في البيت|مش ف البيت/.test(r)) return "absent";
  return "";
};
const canReasonTxt = (r) => CAN_REASONS[r] || r || "من غير سبب";
async function saveDelSpot(phone, pos, oid, precise) {
  try {
    if (!phone || !(pos == null ? void 0 : pos.lat) || (pos.acc || 0) > 120) return;
    const first = !spotDone.has(oid);
    if (!first && !precise) return;
    spotDone.add(oid);
    const c = await B.get("customers", phone).catch(() => null), d = c == null ? void 0 : c.dloc, same = (d == null ? void 0 : d.lat) && dist(d, pos) < 150;
    const hits = same ? (d.hits || 1) + (first ? 1 : 0) : 1;
    fire(B.set("customers", phone, { dloc: { lat: pos.lat, lng: pos.lng, acc: pos.acc || 0, at: Date.now(), hits } }, true));
  } catch (e) {
  }
}
const VIO_CUTS = [[0, "من غير خصم"], [15, "ربع ساعة"], [30, "نص ساعة"], [40, "40 دقيقة"], [60, "ساعة"], [90, "ساعة ونص"], [120, "ساعتين"], [-1, "✏️ تحديد…"]];
const fmtMin = (m) => m >= 60 ? `${Math.floor(m / 60) === 1 ? "ساعة" : Math.floor(m / 60) === 2 ? "ساعتين" : Math.floor(m / 60) + " ساعات"}${m % 60 ? " و" + m % 60 + " دقيقة" : ""}` : `${m} دقيقة`;
const vioOn = (o) => !!(o.voided || o.vio), vioPts = (o) => +(o.vio ? o.ptsWas : o.pts) || 0;
function vioModal(o, after, reason0) {
  let cut = 30;
  const m = modal(`<h3>⛔ مخالفة — ${esc(o.name || "")}</h3><p class="muted">${esc(o.zone || "")} · ${o.pts || 0} نقطة · ${money(o.amount)} ج · ${fmtD(o.tOut)} ${fmtT(o.tOut)}</p>
    <label>السبب</label><input id="vr" value="${esc(reason0 || "مخالفة قواعد التوصيل")}">
    <label class="row" style="color:inherit;margin-top:10px"><input type="checkbox" id="vp" ${vioOn(o) ? "disabled" : "checked"} style="width:auto;flex:0"> <span><b>شيل نقط الأوردر</b> (${vioPts(o)} نقطة مش هتتحسب)${vioOn(o) ? " — متشالة أصلاً" : ""}</span></label>
    ${vioOn(o) ? "" : `<label class="row" style="color:inherit;margin-top:8px"><input type="checkbox" id="vdup" style="width:auto;flex:0"> <span><b>الأوردر متصوّر مرتين</b> — شيله من الحساب كله</span></label>`}
    <label style="margin-top:10px">⏱️ خصم وقت</label><div class="chips" id="vcuts" style="display:flex;flex-wrap:wrap;gap:6px">${VIO_CUTS.map(([v, l]) => `<button class="sm ${v === cut ? "ok" : ""}" data-cut="${v}">${l}</button>`).join("")}</div>
    <div id="vcw" style="display:none;margin-top:6px"><label>كام دقيقة؟</label><input id="vcm" type="number" inputmode="numeric" min="1" max="600" dir="ltr"></div>
    <p id="vsum" class="muted" style="font-weight:700;margin-top:8px"></p><button class="bad" style="width:100%;margin-top:6px" id="vgo">تأكيد</button>`);
  const mins2 = () => cut === -1 ? parseInt($("#vcm", m).value) || 0 : cut;
  const sum = () => {
    var _a2;
    const dup = !!((_a2 = $("#vdup", m)) == null ? void 0 : _a2.checked), p = ($("#vp", m).checked || dup) && !vioOn(o), mn = mins2();
    $("#vsum", m).textContent = p || mn ? `هيحصل: ${[p ? `شيل ${vioPts(o)} نقطة` : "", mn ? `خصم ${fmtMin(mn)}` : ""].filter(Boolean).join(" + ")} — ${dup ? `والـ ${money(o.amount)} ج هتتشال من حساب المندوب` : "والفلوس تفضل في حساب المندوب"}` : "اختار شيل النقط أو خصم وقت";
  };
  $$("[data-cut]", m).forEach((b) => b.onclick = () => {
    cut = +b.dataset.cut;
    $$("[data-cut]", m).forEach((x) => x.classList.toggle("ok", x === b));
    $("#vcw", m).style.display = cut === -1 ? "" : "none";
    if (cut === -1) $("#vcm", m).focus();
    sum();
  });
  $("#vcm", m).oninput = sum;
  $("#vp", m).onchange = sum;
  if ($("#vdup", m)) $("#vdup", m).onchange = sum;
  sum();
  $("#vgo", m).onclick = () => {
    var _a2;
    const dup = !!((_a2 = $("#vdup", m)) == null ? void 0 : _a2.checked), p = ($("#vp", m).checked || dup) && !vioOn(o), mn = mins2(), why = $("#vr", m).value.trim() || "مخالفة";
    if (!p && !mn) return toast("اختار شيل النقط أو خصم وقت");
    if (cut === -1 && !(mn > 0)) return toast("اكتب عدد الدقايق");
    if (p) fire(B.set("orders", o.id, { ...dup ? { voided: true } : { vio: true, ptsWas: +o.pts || 0, pts: 0 }, voidReason: why, voidBy: ME.name, voidAt: Date.now() }, true));
    if (mn) fire(B.add("adj", { uid: o.uid, name: o.name, hours: -Math.round(mn / 60 * 1e3) / 1e3, mins: mn, reason: "مخالفة: " + why, orderId: o.id, period: o.period || periodOf(o.tOut), ts: Date.now(), by: ME.name }));
    m.remove();
    toast(`⛔ اتسجّلت المخالفة${p ? dup ? " — الأوردر اتشال من الحساب" : " — النقط اتشالت" : ""}${mn ? " — خصم " + fmtMin(mn) : ""}`);
    after && after();
  };
}
function vioUndoModal(o, adjL, after) {
  var _a2;
  const cuts = adjL.filter((a) => a.orderId === o.id && +a.hours < 0), mn = Math.round(-cuts.reduce((x, a) => x + +a.hours, 0) * 60);
  const opts = [vioOn(o) && ["pts", `↩️ رجّع ${o.voided ? "الأوردر ونقطه" : "النقط بس"} (${vioPts(o)} نقطة)`], cuts.length && ["cut", `↩️ شيل الخصم بس (${fmtMin(mn)})`], vioOn(o) && cuts.length && ["both", "↩️ رجّع النقط وشيل الخصم"]].filter(Boolean);
  if (!opts.length) return toast("مفيش مخالفة على الأوردر ده");
  const m = modal(`<h3>↩️ رجوع في المخالفة — ${esc(o.name || "")}</h3><p class="muted">${esc(o.zone || "")} · ${esc(o.voidReason || ((_a2 = cuts[0]) == null ? void 0 : _a2.reason) || "")}</p>${opts.map(([k, l]) => `<button class="big" style="margin:6px 0;background:#fff;border:2px solid var(--line);color:var(--navy);box-shadow:none" data-vu="${k}">${l}</button>`).join("")}`);
  $$("[data-vu]", m).forEach((b) => b.onclick = () => {
    const k = b.dataset.vu;
    if (k !== "cut") fire(B.set("orders", o.id, { voided: false, ...o.dupOf ? { dupOf: null } : {}, ...o.vio ? { vio: false, pts: +o.ptsWas || 0, ptsWas: null } : {}, voidReason: null, voidBy: null, voidAt: null }, true));
    if (k !== "pts") cuts.forEach((a) => fire(B.del("adj", a.id)));
    m.remove();
    toast("↩️ اتعمل");
    after && after();
  });
}
function payChangeModal(o, done, direct) {
  const cur = o.pay === "paid" ? "خالص" : o.pay === "transfer" ? o.payMethod || "تحويل" : "كاش";
  const m = modal(`<h3>💳 تغيير الدفع — ${esc(o.zone)} · ${money(o.amount)} ج</h3><p class="muted">دلوقتي: <b>${esc(cur)}</b> ${direct ? "" : " — الطلب بيروح للدكتور يأكّد"}</p>
    ${[["انستاباي", "📱 انستاباي"], ["فيزا", "💳 فيزا"], ["كاش", "💵 كاش"], [PAIDK, "✅ خالص"], ["خالص", "⚠️ خالص نتيجة خطأ"]].map(([k, l]) => `<button class="big" style="margin:6px 0;background:#fff;border:2px solid var(--line);color:var(--navy);box-shadow:none" data-pm="${k}">${l}</button>`).join("")}
    <div id="pmc" style="display:none"><label>اسم العميل (خالص نتيجة خطأ)</label><input id="pmn"><button class="big navy" id="pmok" style="margin-top:8px">ابعت</button></div>
    ${direct ? `<div style="margin-top:12px;background:#fff7ec;border:1px solid #f3c98b;border-radius:10px;padding:8px"><b>💰 ديبوزيت (عربون)</b>${+o.dep > 0 ? ` <span class="muted">— دلوقتي ${money(o.dep)} ج ${esc(o.depBy || "")}</span>` : ""}
      <div class="row"><div><label>المبلغ (0 = مفيش)</label><input id="pdA" type="number" inputmode="decimal" min="0" step="0.5" dir="ltr" value="${+o.dep > 0 ? o.dep : ""}"></div><div><label>دفعه إزاي</label><select id="pdM"><option value="">اختار…</option>${["كاش في الصيدلية", "انستاباي", "فيزا"].map((x) => `<option ${o.depBy === x ? "selected" : ""}>${x}</option>`).join("")}</select></div></div>
      <div id="pdH" class="muted" style="font-weight:700"></div><button class="big navy" id="pdOk" style="margin-top:6px">💾 احفظ الديبوزيت</button></div>` : ""}`);
  if (direct) {
    const pdH = () => {
      const d = parseFloat($("#pdA", m).value) || 0;
      $("#pdH", m).textContent = d > 0 ? `المندوب هيتحسب عليه ${money(Math.max(0, o.amount - (+o.ret || 0) - d))} ج بس` : "";
    };
    $("#pdA", m).oninput = pdH;
    pdH();
    $("#pdOk", m).onclick = () => {
      const d = parseFloat($("#pdA", m).value) || 0, by = $("#pdM", m).value;
      if (d < 0 || d > o.amount - (+o.ret || 0)) return toast("مبلغ الديبوزيت مش مظبوط");
      if (d > 0 && !by) return toast("اختار العميل دفعه إزاي");
      const upd = d > 0 ? { dep: d, depBy: by, depOk: true, depOkBy: ME.name, depOkAt: Date.now() } : { dep: 0, depBy: "", depOk: null };
      fire(B.set("orders", o.id, upd, true));
      Object.assign(o, upd);
      m.remove();
      toast(d > 0 ? `💰 اتسجّل ديبوزيت ${money(d)} ج` : "اتشال الديبوزيت");
      msgRider(o, d > 0 ? `💰 ${ME.name}: أوردر ${o.zone} العميل دافع ديبوزيت ${money(d)} ج (${by}) — حصّل ${money(Math.max(0, o.amount - (+o.ret || 0) - d))} ج بس` : `💰 ${ME.name}: أوردر ${o.zone} مفيهوش ديبوزيت — حصّل الفاتورة كاملة`);
    };
  }
  $$("[data-pm]", m).forEach((b) => b.onclick = () => {
    const k = b.dataset.pm;
    if (k === cur) return toast("دي نفس طريقة الدفع");
    if (k === "خالص") {
      $("#pmc", m).style.display = "";
      $("#pmn", m).focus();
      return;
    }
    m.remove();
    if (!direct && ME.role === "rider" && k === "كاش" && o.pay !== "cash") {
      fire(B.set("orders", o.id, { pay: "cash", payMethod: "", payReq: null, payReqCust: "", transferBy: ME.name }, true));
      Object.assign(o, { pay: "cash", payMethod: "", payReq: null });
      fire(B.add("messages", { uid: ME.uid, riderName: ME.name, branch: ME.branch || "", day: workDay(), ts: Date.now(), from: "rider", by: ME.name, text: `💵 حوّلت أوردر ${o.zone} (${money(o.amount)} ج) من ${cur} لـ كاش — المبلغ هيتحسب عليا`, orderId: o.id, orderZone: o.zone, orderAmount: +o.amount || 0, orderTime: o.tOut, readStaff: false, readRider: true }));
      toast("💵 اتحوّل لكاش");
      return;
    }
    done(k);
  });
  $("#pmok", m).onclick = () => {
    const n = $("#pmn", m).value.trim();
    if (!n) return toast("اكتب اسم العميل");
    m.remove();
    done("خالص", n);
  };
}
const payReqLabel = (o) => o.payReq === "كاش" ? "✓ موافق — كاش" : o.payReq === "خالص" ? `✓ موافق — خالص (${esc(o.payReqCust || "")})` : o.payReq === PAIDK ? `✓ أيوه خالص (${money(o.amount - (o.ret || 0))} ج)` : `✓ التحويل وصل (${money(o.amount - (o.ret || 0))} ج)`;
const NOSHOT = "من غير سكرين — المدير أكّد", NOBANK = "من غير رسالة بنك — المدير أكّد", AUTOBK = "🏦 تلقائي — رسالة البنك", BANK_FROM = "2026-12-28";
const VIABK = "🏦 وصل البنك";
const applyPayReq = (o, bank) => {
  if (o.payReq === "خالص") qcPaid({ ...o, cust: o.payReqCust || "" }, ME.name);
  fire(B.set("orders", o.id, o.payReq === "كاش" ? { pay: "cash", payMethod: "", payReq: null, transferBy: ME.name } : o.payReq === "خالص" ? { pay: "paid", cust: o.payReqCust || "", payReq: null, transferBy: ME.name } : { pay: "transfer", payMethod: o.payReq, payReq: null, transferBy: ME.name + (bank ? " · " + VIABK : "") }, true));
  if (bank) payOkPush(o);
};
function reqHTML(o) {
  if (!o) return "";
  return (o.status === "canceled" && !o.voided ? `<span class="muted" style="font-size:12px">✖ اتلغى ${o.tCan ? `${fmtD(o.tCan)} الساعة ${fmtT(o.tCan)}` : ""}${o.canReason ? ` · ${esc(canReasonTxt(o.canReason))}` : ""}</span><br><button class="sm" style="background:#d64545;color:#fff" data-canok="${o.id}">✓ استلمت الأوردر الملغي (${esc(o.zone)} · ${money(o.amount)} ج)</button> <button class="sm" style="background:#fff;color:#d64545;border:2px solid #d64545" data-canno="${o.id}">✗ ما استلمتوش</button> ` : "") + (o.zoneReq ? ME.role === "admin" ? `<button class="sm navy" data-zph="${o.id}">🧾 الريسيت</button> <button class="sm ok" data-zok="${o.id}">✓ غيّر المنطقة لـ ${esc(o.zoneReq)}</button> <button class="sm bad" data-zno="${o.id}">✗</button> ` : `<span class="pill o" style="font-size:12px">⏳ تغيير المنطقة لـ ${esc(o.zoneReq)} مستني د. خالد</span> ` : "") + (o.payReq && o.status !== "canceled" ? TR_METHODS.includes(o.payReq) ? `<span class="pill o" style="font-size:12px">🖼️ بيتأكد بصورة التحويل من تاب «💸 التحويلات»</span> ` : `<button class="sm ok" data-pok="${o.id}">${payReqLabel(o)}</button> <button class="sm bad" data-pno="${o.id}">${o.payReq === "فيزا" ? "✗ ما اتحوّلش" : "✗ لا"}</button> ` : "");
}
const msgRider = (o, text) => fire(B.add("messages", { uid: o.uid, riderName: o.name || "", branch: o.branch || "", day: workDay(), ts: Date.now(), from: "staff", by: ME.name, text, orderId: o.id, orderZone: o.zone, orderAmount: +o.amount || 0, orderTime: o.tOut, orderPhone: o.phone || "", readStaff: true, readRider: false }));
function bindReq(root, findO, after) {
  const go = (sel, fn, noAfter) => $$(sel, root).forEach((b) => b.onclick = () => {
    const o = findO(b.dataset[Object.keys(b.dataset)[0]]);
    if (!o) return;
    fn(o);
    const p = b.parentElement;
    b.outerHTML = '<span class="okt">✓ اتسجّل</span>';
    p && $$("button", p).forEach((x) => {
      if (x.dataset.pok === o.id || x.dataset.pno === o.id || x.dataset.canok === o.id || x.dataset.canno === o.id || x.dataset.zok === o.id || x.dataset.zno === o.id) x.remove();
    });
    !noAfter && after && after(o);
  });
  go("[data-canok]", (o) => {
    fire(B.set("orders", o.id, { voided: true, canceled: true, canOk: true, canOkBy: ME.name, canOkAt: Date.now() }, true));
    o.voided = true;
  });
  go("[data-zok]", (o) => {
    const z = (CFG.zones || []).find((z2) => z2.n === o.zoneReq && zBr(z2) === (o.branch || "فيصل")) || (CFG.zones || []).find((z2) => z2.n === o.zoneReq);
    fire(B.set("orders", o.id, { zone: o.zoneReq, ...z ? o.vio ? { ptsWas: z.p } : { pts: z.p } : {}, zoneOld: o.zone, zoneReq: null, zoneBy: ME.name }, true));
    if (o.phone) fire(B.set("customers", o.phone, { zone: o.zoneReq, zoneBy: ME.name }, true));
    o.zone = o.zoneReq;
    o.zoneReq = null;
  });
  go("[data-zno]", (o) => {
    fire(B.set("orders", o.id, { zoneReq: null }, true));
    o.zoneReq = null;
  });
  go("[data-pok]", (o) => {
    applyPayReq(o);
    o.payReq = null;
  });
  go("[data-pno]", (o) => {
    const m = o.payReq;
    fire(B.set("orders", o.id, { payReq: null, payReqCust: "", payNoBy: ME.name }, true));
    o.payReq = null;
    msgRider(o, `✗ ${ME.name}: ${["انستاباي", "فيزا", "محفظة"].includes(m) ? `التحويل (${m}) ما وصلش` : `طلب "${m}" اترفض`} — أوردر ${o.zone} (${money(o.amount)} ج) اتحسب عليك كاش`);
  }, true);
  go("[data-canno]", (o) => {
    fire(B.set("orders", o.id, { status: "delivered", canNo: true, canNoBy: ME.name, canNoAt: Date.now() }, true));
    o.status = "delivered";
    msgRider(o, `✗ ${ME.name}: ما استلمش أوردر ${o.zone} الملغي (${money(o.amount)} ج) — اتحسب عليك. سلّمه للصيدلية وكلّم الدكتور`);
  }, true);
}
const BASE_TITLE = document.title;
const WBseen = (() => {
  let o = {};
  try {
    o = JSON.parse(localStorage.getItem("wb_seen2") || "{}");
  } catch (e) {
  }
  const cut = Date.now() - 3 * 864e5;
  return new Map(Object.entries(o).filter(([, v]) => v && v.t > cut).map(([k, v]) => [k, v]));
})();
let wbSaveQ = 0;
const wbSave = () => {
  if (wbSaveQ) return;
  wbSaveQ = setTimeout(() => {
    wbSaveQ = 0;
    try {
      localStorage.setItem("wb_seen2", JSON.stringify(Object.fromEntries(WBseen)));
    } catch (e) {
    }
  }, 2e3);
};
const WB_CAN_SKIP = /بيرد|مغلق|مقفول|هيجي|هييجي|يستلم|هيزود|هيزوّد|هيغير|هيغيّر|مش موجود|مش في البيت/;
const wbCanOk = (r) => r === "late" || !CAN_REASONS[r] && String(r || "").trim().length >= 4 && !WB_CAN_SKIP.test(r);
const wbCase = (id, d) => {
  if (!d.phone) return;
  B.set("wb_in", id, { src: d.src, phone: String(d.phone), name: d.name || "", what: String(d.what || "").slice(0, 190), note: String(d.note || "").slice(0, 590), at: Date.now(), ref: d.ref || "", by: (ME == null ? void 0 : ME.name) || "", b: (ME == null ? void 0 : ME.branch) || "" }).catch(() => {
  });
};
function wbCheck(list) {
  if (!B || !ME || !["staff", "admin"].includes(ME.role)) return;
  list.forEach((o) => {
    var _a2;
    const p = cleanPhone(o.phone || "");
    if (!p || !o.id || (o.tOut || 0) < Date.now() - 2 * 864e5) return;
    const dead = !!(o.voided || o.status === "canceled"), k = dead ? "x" : "ok";
    if (((_a2 = WBseen.get(o.id)) == null ? void 0 : _a2.k) === k) return;
    WBseen.set(o.id, { k, t: Date.now() });
    wbSave();
    sbc().then((sb) => sb.rpc("wb_check", { p_phone: p, p_oid: o.id, p_at: Math.round(o.tOut || Date.now()), p_amt: +o.amount || 0, p_rider: o.name || "", p_dead: dead })).catch(() => {
    });
  });
}
function setTaskbarBadge(n) {
  var _a2, _b2, _c, _d;
  try {
    document.title = n ? `(${n}) 💬 ${BASE_TITLE}` : BASE_TITLE;
  } catch (e) {
  }
  try {
    if (n) (_a2 = navigator.setAppBadge) == null ? void 0 : _a2.call(navigator, n).catch(() => {
    });
    else (_b2 = navigator.clearAppBadge) == null ? void 0 : _b2.call(navigator).catch(() => {
    });
  } catch (e) {
  }
  try {
    (_d = (_c = navigator.serviceWorker) == null ? void 0 : _c.controller) == null ? void 0 : _d.postMessage({ badge: n });
  } catch (e) {
  }
}
(() => {
  let base = null;
  const sig = async () => {
    try {
      const h = await fetch("app.js?chk=" + Date.now(), { method: "HEAD", cache: "no-store" });
      const e = h.ok && h.headers.get("etag");
      if (e) return "e" + e.replace(/^W\//, "");
    } catch (e) {
    }
    const r = await fetch("app.js?chk=" + Date.now(), { cache: "no-store" });
    const t = await r.text();
    return t.length + ":" + t.slice(-200);
  };
  setTimeout(async () => {
    try {
      base = await sig();
    } catch (e) {
    }
  }, 5e3);
  setInterval(async () => {
    if (!base || document.querySelector(".modal")) return;
    const a = document.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    try {
      const s = await sig();
      if (s !== base && s === await new Promise((r) => setTimeout(() => sig().then(r, () => r("")), 4e3))) location.reload();
    } catch (e) {
    }
  }, 5 * 6e4);
})();
(() => {
  const wd = () => new Date(Date.now() - 5 * 36e5).toLocaleDateString("en-CA"), d0 = wd();
  setInterval(() => {
    if (wd() === d0 || document.querySelector(".modal")) return;
    const a = document.activeElement;
    if (a && /INPUT|TEXTAREA/.test(a.tagName)) return;
    location.reload();
  }, 6e4);
})();
let audioCtx = null;
let WA_SEEN = null;
function waChime() {
  var _a2;
  try {
    audioCtx || (audioCtx = new (window.AudioContext || window.webkitAudioContext)());
    (_a2 = audioCtx.resume) == null ? void 0 : _a2.call(audioCtx);
    const t = audioCtx.currentTime;
    [[660, 0], [990, 0.16], [1320, 0.32]].forEach(([f, d]) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      o.connect(g);
      g.connect(audioCtx.destination);
      g.gain.setValueAtTime(1e-4, t + d);
      g.gain.exponentialRampToValueAtTime(0.3, t + d + 0.03);
      g.gain.exponentialRampToValueAtTime(1e-4, t + d + 0.35);
      o.start(t + d);
      o.stop(t + d + 0.4);
    });
  } catch (e) {
  }
}
const WA_AFTER = 6e4, waLast = (l) => Math.max(0, ...l.filter((o) => !o.tDep && !o.voided && o.status === "out").map((o) => +o.tOut || 0));
const waOut = (o, last, now = Date.now()) => !!(o.phone && !o.voided && !o.canceled && o.status !== "returned" && o.status !== "canceled" && (o.tDep || o.status === "out" && last && now - last >= WA_AFTER && now - o.tOut < 3 * 36e5));
function waCheck(groups) {
  const now = /* @__PURE__ */ new Map();
  groups.forEach((g) => {
    const l = [...g.today, ...g.unsettled], last = waLast(l);
    l.forEach((o) => {
      if (!o.notified && waOut(o, last)) now.set(o.id, g.name);
    });
  });
  if (WA_SEEN) {
    const nw = [...now.keys()].filter((id) => !WA_SEEN.has(id));
    if (nw.length) {
      const names = [...new Set(nw.map((id) => now.get(id)))].join("، ");
      waChime();
      toast(`📲 ابعتوا للعملاء حالاً — ${names}`);
      sysNotify("📲 ابعتوا للعملاء حالاً", `أوردرات مع ${names} — دوسوا "ابعت للعملاء" في الكارت`, "wa");
    }
  }
  WA_SEEN = new Set(now.keys());
  WA_NOW = now;
  WA_GR = groups;
  waBanner();
}
let WA_NOW = null, WA_GR = [];
let LEFT = [];
const LEFT_MIN = 5, LEFT_K = "left_ans";
const leftAns = () => {
  try {
    return JSON.parse(localStorage.getItem(LEFT_K) || "{}") || {};
  } catch (e) {
    return {};
  }
};
const leftCalc = (pend, orders, now = Date.now(), ans = leftAns()) => pend.map((p) => {
  const dep = Math.max(0, ...orders.filter((o) => o.branch === p.branch && o.tDep && !o.voided).map((o) => +o.tDep || 0));
  return { p, dep, old: Math.round((now - p.ts) / 6e4) };
}).filter(({ p, dep }) => dep - p.ts >= LEFT_MIN * 6e4 && now - dep < 2 * 36e5 && !(+ans[p.id] >= dep) && !goneOrder(p, orders, 9e15)).sort((a, b) => a.p.ts - b.p.ts);
const leftHTML = (l) => l.length ? `<section class="lf"><h4>دول لسه في الصيدلية وماخرجوش، ليه؟</h4>${l.map(({ p, old }) => `<div class="lf-r" data-lf="${p.id}"><div class="lf-t"><b dir="auto">${esc(custTxt(p) || (p.inv ? "فاتورة " + p.inv : "اتطبع " + tkT(p.ts0 || p.ts)))}</b>${+p.am > 0 ? `<span>${money(p.am)} ج</span>` : ""}<em>${old} د</em></div>
  <div class="lf-b"><button data-lfh>مؤجل</button><button data-lfw>لسه بيتجهز</button><button data-lfn>مع المندوب الجاي</button><button class="tk-u" data-pdup="${p.id}">لغا</button></div>
  <div class="lf-h" hidden>${[[30, "نص ساعة"], [60, "ساعة"], [120, "ساعتين"], [180, "3 ساعات"], [0, "10 الصبح"]].map(([v, t]) => `<button data-lfm="${v}">${t}</button>`).join("")}<button data-phold="${p.id}">ميعاد تاني</button></div></div>`).join("")}</section>` : "";
const next10 = () => {
  const d = /* @__PURE__ */ new Date();
  if (d.getHours() >= 10) d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  return +d;
};
function leftBind(m) {
  $$(".lf-r", m).forEach((row) => {
    const id = row.dataset.lf, it = LEFT.find((x) => x.p.id === id);
    if (!it) return;
    const q = (x) => row.querySelector(x);
    const done = (t) => {
      row.classList.add("ok");
      row.innerHTML = `<b>✓ ${t}</b>`;
      LEFT = LEFT.filter((x) => x.p.id !== id);
      waBanner();
    };
    const save = (due, why, t) => {
      row.querySelectorAll("button").forEach((b) => b.disabled = true);
      Promise.resolve(B.set("prints", id, { taken: true, undone: true, undoneBy: `⏸ مؤجل — ${why}${(ME == null ? void 0 : ME.name) || ""}`, undoneAt: due }, true)).then(() => done(t)).catch(() => {
        row.querySelectorAll("button").forEach((b) => b.disabled = false);
        toast("ماتسجّلش، جرّب تاني");
      });
    };
    q("[data-lfh]").onclick = () => {
      const h = q(".lf-h");
      h.hidden = !h.hidden;
    };
    row.querySelectorAll("[data-lfm]").forEach((b) => b.onclick = () => {
      const due = +b.dataset.lfm ? Date.now() + b.dataset.lfm * 6e4 : next10();
      save(due, "", `اتأجل لـ ${heldWhen(due)}`);
    });
    q("[data-lfw]").onclick = () => {
      const due = Date.now() + 15 * 6e4;
      save(due, "لسه بيتجهز، ", `لسه بيتجهز، يرجع ${heldWhen(due)}`);
    };
    q("[data-lfn]").onclick = () => {
      const a = leftAns(), n = Date.now();
      Object.keys(a).forEach((k) => {
        if (n - a[k] > 864e5) delete a[k];
      });
      a[id] = it.dep;
      try {
        localStorage.setItem(LEFT_K, JSON.stringify(a));
      } catch (e) {
      }
      done("مع المندوب الجاي");
    };
  });
}
function waSheet() {
  const ids = new Set(WA_NOW ? WA_NOW.keys() : []);
  const L2 = [];
  (WA_GR || []).forEach((g) => {
    const seen = /* @__PURE__ */ new Set();
    [...g.today, ...g.unsettled].forEach((o) => {
      if (ids.has(o.id) && !seen.has(o.id)) {
        seen.add(o.id);
        L2.push({ o, n: g.name });
      }
    });
  });
  if (!L2.length && !LEFT.length) {
    toast("مفيش عملاء مستنيين رسالة دلوقتي");
    return;
  }
  L2.sort((a, b) => a.n.localeCompare(b.n) || a.o.tOut - b.o.tOut);
  const m = modal(`${L2.length ? `<h3>📲 ابعتوا للعملاء حالاً (${L2.length})</h3><p class="muted">دوس واتساب قصاد كل عميل — الرسالة هتفتح جاهزة، دوس إرسال.</p>` : ""}${L2.map(({ o, n }) => `<div class="order"><div class="info"><div class="zn">🛵 ${esc(n)} · 🧾 ${esc(o.zone)} · ${money(o.amount)} ج</div><div>${telLink(o.phone)}</div></div><button class="sm" data-wao="${o.id}" style="background:#25D366;color:#fff">📲 واتساب</button></div>`).join("")}${leftHTML(LEFT)}`);
  leftBind(m);
  $$("[data-wao]", m).forEach((x) => x.onclick = () => {
    const it = L2.find((y) => y.o.id === x.dataset.wao);
    if (!it) return;
    window.open(waLink(it.o), "_blank");
    fire(B.set("orders", it.o.id, { notified: true, notifiedBy: ME.name }, true));
    x.textContent = "✓ اتفتح";
    x.disabled = true;
  });
}
function waBanner() {
  let b = document.getElementById("waBan");
  const n = (WA_NOW == null ? void 0 : WA_NOW.size) || 0;
  if (!n && !LEFT.length) {
    b == null ? void 0 : b.remove();
    return;
  }
  if (!b) {
    b = document.createElement("div");
    b.id = "waBan";
    b.style.cssText = "position:fixed;bottom:74px;left:8px;right:8px;border-radius:12px;z-index:9000;background:#d32f2f;color:#fff;font-weight:800;text-align:center;padding:10px 8px;font-size:16px;cursor:pointer;box-shadow:0 2px 8px #0004;animation:pulse 1.2s infinite";
    b.onclick = (e) => {
      if (e.target.closest("#waNOn")) return;
      waSheet();
    };
    document.body.appendChild(b);
  }
  if (!n) {
    b.style.background = "#b35f00";
    b.style.animation = "none";
    b.textContent = `❓ ${LEFT.length === 1 ? "أوردر ماخرجش" : LEFT.length + " أوردرات ماخرجوش"}، دوس قول ليه`;
    return;
  }
  b.style.background = "#d32f2f";
  b.style.animation = "pulse 1.2s infinite";
  const names = {};
  WA_NOW.forEach((nm) => names[nm] = (names[nm] || 0) + 1);
  const noN = window.Notification && Notification.permission !== "granted";
  b.innerHTML = `📲 ابعتوا للعملاء حالاً — ${esc(Object.entries(names).map(([k, v]) => `${k} (${v})`).join("، "))} · دوس هنا${noN ? ' <span id="waNOn" style="background:#fff;color:#c62828;border-radius:8px;padding:2px 8px;margin-inline-start:8px;font-size:13px">🔔 فعّل الإشعارات عشان تظهر بره البرنامج</span>' : ""}`;
  const en = document.getElementById("waNOn");
  if (en) en.onclick = (e) => {
    e.stopPropagation();
    Notification.requestPermission().then((p) => {
      if (p === "granted") {
        toast("🔔 الإشعارات اتفعّلت");
        sysNotify("📲 الإشعارات شغالة", "هيظهرلكم تنبيه هنا لما يبقى في عملاء محتاجين رسالة", "wa-test");
      } else toast("المتصفح رافض الإشعارات — فعّلها من القفل جنب العنوان");
      waBanner();
    });
  };
}
setInterval(() => {
  if (!(WA_NOW == null ? void 0 : WA_NOW.size) || (ME == null ? void 0 : ME.role) !== "staff") return;
  const names = [...new Set(WA_NOW.values())].join("، ");
  waChime();
  sysNotify("📲 ابعتوا للعملاء حالاً", `أوردرات مع ${names} لسه ما اتبعتش للعميل. دوسوا "ابعت للعملاء"`, "wa");
}, 6e4);
function beep() {
  try {
    audioCtx || (audioCtx = new (window.AudioContext || window.webkitAudioContext)());
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = 880;
    o.connect(g);
    g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.2, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(1e-3, audioCtx.currentTime + 0.6);
    o.start();
    o.stop(audioCtx.currentTime + 0.6);
  } catch (e) {
  }
}
const PRINT_LATE = 10, PRINT_MAX = 45;
const NATIVE = !!((_b = (_a = window.Capacitor) == null ? void 0 : _a.isNativePlatform) == null ? void 0 : _b.call(_a));
const NP = (name) => {
  var _a2, _b2, _c, _d;
  try {
    return ((_b2 = (_a2 = window.Capacitor) == null ? void 0 : _a2.Plugins) == null ? void 0 : _b2[name]) || ((_d = (_c = window.Capacitor) == null ? void 0 : _c.registerPlugin) == null ? void 0 : _d.call(_c, name));
  } catch (e) {
    return null;
  }
};
let alarmEl = null, audioOK = false;
function alarmWav() {
  const sr = 22050, dur = 1.6, n = Math.floor(sr * dur), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF");
  v.setUint32(4, 36 + n * 2, true);
  w(8, "WAVE");
  w(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, "data");
  v.setUint32(40, n * 2, true);
  for (let k = 0; k < n; k++) {
    const t = k / sr, tt = t < 0.6 ? t : t - 0.6, f = t < 0.6 ? 880 : 660, e = Math.exp(-tt * 4.5) * Math.min(1, tt * 60);
    v.setInt16(44 + k * 2, Math.round(Math.sin(2 * Math.PI * f * tt) * 15e3 * e), true);
  }
  let b = "";
  const u = new Uint8Array(buf);
  for (let k = 0; k < u.length; k += 8192) b += String.fromCharCode(...u.subarray(k, k + 8192));
  return "data:audio/wav;base64," + btoa(b);
}
function unlockAudio() {
  var _a2;
  try {
    audioCtx || (audioCtx = new (window.AudioContext || window.webkitAudioContext)());
    (_a2 = audioCtx.resume) == null ? void 0 : _a2.call(audioCtx);
  } catch (e) {
  }
  try {
    alarmEl || (alarmEl = Object.assign(new Audio(alarmWav()), { preload: "auto" }));
    alarmEl.volume = 1;
    alarmEl.muted = true;
    const p = alarmEl.play();
    p && p.then(() => {
      alarmEl.pause();
      alarmEl.currentTime = 0;
      alarmEl.muted = false;
      audioOK = true;
      document.dispatchEvent(new Event("audiook"));
    }).catch(() => {
    });
  } catch (e) {
  }
}
["pointerdown", "touchstart", "keydown"].forEach((ev) => document.addEventListener(ev, unlockAudio, { passive: true }));
const PUSH_URL = window.PUSH_URL || "";
async function registerPush(branch, role = (ME == null ? void 0 : ME.role) || "rider") {
  var _a2, _b2, _c;
  try {
    if (!PUSH_URL || !("PushManager" in window) || ((_a2 = window.Notification) == null ? void 0 : _a2.permission) !== "granted") return;
    const token = await ((_b2 = B.idToken) == null ? void 0 : _b2.call(B));
    if (!token) return;
    const reg = await navigator.serviceWorker.ready, { key } = await (await fetch(PUSH_URL + "/vapid")).json();
    let sub2 = await reg.pushManager.getSubscription();
    if (sub2 && b64uOf((_c = sub2.options) == null ? void 0 : _c.applicationServerKey) !== key) {
      await sub2.unsubscribe();
      sub2 = null;
    }
    sub2 || (sub2 = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: fromB64u(key) }));
    await fetch(PUSH_URL + "/sub", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, sub: sub2.toJSON(), branch: branch || "", role }) });
  } catch (e) {
    console.warn("push", e);
  }
}
const fromB64u = (s) => {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
};
const b64uOf = (buf) => buf ? btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : "";
const lastRing = {};
async function ringServer(branch, uids, body) {
  var _a2;
  try {
    if (!PUSH_URL || !uids.length || Date.now() - (lastRing[branch] || 0) < 55e3) return;
    lastRing[branch] = Date.now();
    const token = await ((_a2 = B.idToken) == null ? void 0 : _a2.call(B));
    if (!token) return;
    fetch(PUSH_URL + "/ring", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, branch, uids, title: "🚨 أوردر مستني في الصيدلية", body }) }).catch(() => {
    });
  } catch (e) {
  }
}
function notifyStaff(branch, title, body) {
  var _a2;
  try {
    if (!PUSH_URL) return;
    (_a2 = B.idToken) == null ? void 0 : _a2.call(B).then((token) => token && fetch(PUSH_URL + "/msg", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, branch, title, body }) }).catch(() => {
    }));
  } catch (e) {
  }
}
const payOkTxt = (o) => ({ t: "🏦 التحويل وصل البنك ✅", b: `${money(netAmt(o))} ج · ${o.cust || o.phone || ""}${o.cust || o.phone ? " · " : ""}${o.zone || ""}` });
function payOkPush(o) {
  var _a2;
  try {
    if (!PUSH_URL || !(o == null ? void 0 : o.uid) || !TR_METHODS.includes(o.payReq || o.payMethod)) return;
    const x = payOkTxt(o);
    (_a2 = B.idToken) == null ? void 0 : _a2.call(B).then((token) => token && fetch(PUSH_URL + "/payok", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, id: o.id, to: o.uid, title: x.t, body: x.b }) }).catch(() => {
    })).catch(() => {
    });
  } catch (e) {
  }
}
function payWatch(l) {
  let W = {};
  try {
    W = JSON.parse(localStorage.getItem("payW") || "{}") || {};
  } catch (e) {
  }
  const N = {};
  l.filter((o) => !o.voided && o.status !== "canceled").forEach((o) => {
    const pend = TR_METHODS.includes(o.payReq), ok = !o.payReq && o.pay === "transfer" && TR_METHODS.includes(o.payMethod), was = W[o.id];
    if (pend) {
      N[o.id] = "p";
      if (was === "k") payBar(`⏳ التحويل رجع مستني تأكيد`, payOkTxt(o).b, false);
    } else if (ok) {
      N[o.id] = "k";
      if (was === "p") {
        const x = payOkTxt(o);
        payBar(String(o.transferBy || "").includes("🏦") ? x.t : "✅ الدكتور أكّد التحويل", x.b, true);
      }
    }
  });
  try {
    localStorage.setItem("payW", JSON.stringify(N));
  } catch (e) {
  }
}
function payBar(t, b, good) {
  var _a2;
  let h = document.getElementById("payBar");
  if (!h) {
    h = document.createElement("div");
    h.id = "payBar";
    document.body.appendChild(h);
  }
  const e = document.createElement("button");
  e.className = good ? "ok" : "wt";
  e.innerHTML = `<b>${esc(t)}</b><span>${esc(b)}</span>`;
  e.onclick = () => e.remove();
  h.appendChild(e);
  setTimeout(() => e.remove(), 2e4);
  beep();
  if (good) setTimeout(beep, 450);
  try {
    (_a2 = navigator.vibrate) == null ? void 0 : _a2.call(navigator, good ? [250, 120, 250] : [200]);
  } catch (e2) {
  }
  if (NATIVE) nativeNotify(t, b, false);
  else if (document.hidden) sysNotify(t, b, "late");
}
function sysNotify(title, body, tag) {
  var _a2, _b2;
  if (NATIVE) return nativeNotify(title, body, false);
  try {
    if (((_a2 = window.Notification) == null ? void 0 : _a2.permission) !== "granted") return;
    (_b2 = navigator.serviceWorker) == null ? void 0 : _b2.getRegistration().then((r) => r ? r.showNotification(title, { body, icon: "icon-192.png", badge: "icon-192.png", vibrate: [300, 100, 300], requireInteraction: true, tag, renotify: true }) : new Notification(title, { body, icon: "icon-192.png", tag })).catch(() => {
    });
  } catch (e) {
  }
}
let nChan = false;
async function nativeNotify(title, body, important = true, fixedId = null) {
  const LN = NP("LocalNotifications");
  if (!LN) return;
  try {
    if (!nChan) {
      nChan = true;
      await LN.requestPermissions().catch(() => {
      });
      await LN.createChannel({ id: "late", name: "أوردر مستني", importance: 5, vibration: true, visibility: 1 }).catch(() => {
      });
      await LN.createChannel({ id: "msg", name: "رسايل", importance: 4, vibration: true }).catch(() => {
      });
    }
    if (fixedId) await LN.cancel({ notifications: [{ id: fixedId }] }).catch(() => {
    });
    await LN.schedule({ notifications: [{ id: fixedId || Math.floor(Math.random() * 2e9), title, body, channelId: important ? "late" : "msg" }] });
  } catch (e) {
  }
}
if (NATIVE) setTimeout(() => {
  var _a2;
  return (_a2 = NP("LocalNotifications")) == null ? void 0 : _a2.requestPermissions().catch(() => {
  });
}, 3e3);
const ringEvery = (m) => (m < 20 ? 60 : 40) * 1e3;
function alarm(msg) {
  var _a2, _b2, _c;
  if (NATIVE && msg) nativeNotify("🚨 أوردر مستني في الصيدلية", msg, true, 1001);
  try {
    if (alarmEl && audioOK) {
      alarmEl.muted = false;
      alarmEl.currentTime = 0;
      alarmEl.play().catch(() => {
      });
    } else beep();
  } catch (e) {
  }
  try {
    (_a2 = navigator.vibrate) == null ? void 0 : _a2.call(navigator, [300, 150, 300]);
  } catch (e) {
  }
  if (msg && document.hidden && ((_b2 = window.Notification) == null ? void 0 : _b2.permission) === "granted") (_c = navigator.serviceWorker) == null ? void 0 : _c.getRegistration().then((r) => r == null ? void 0 : r.showNotification("🚨 أوردر مستني في الصيدلية", { body: msg, icon: "icon-192.png", badge: "icon-192.png", vibrate: [600, 200, 600, 200, 600], requireInteraction: true, tag: "late", renotify: true })).catch(() => {
  });
}
let loudEl = null, loudT = null;
function loudWav() {
  const sr = 22050, dur = 1.2, n = Math.floor(sr * dur), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF");
  v.setUint32(4, 36 + n * 2, true);
  w(8, "WAVE");
  w(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, "data");
  v.setUint32(40, n * 2, true);
  for (let k = 0; k < n; k++) {
    const t = k / sr, tt = t < 0.5 ? t : t - 0.5, f = t < 0.5 ? 784 : 587, e = Math.exp(-tt * 5) * Math.min(1, tt * 50);
    v.setInt16(44 + k * 2, Math.round(Math.sin(2 * Math.PI * f * tt) * 9e3 * e), true);
  }
  let b = "";
  const u = new Uint8Array(buf);
  for (let k = 0; k < u.length; k += 8192) b += String.fromCharCode(...u.subarray(k, k + 8192));
  return "data:audio/wav;base64," + btoa(b);
}
function loudOnce() {
  var _a2;
  try {
    loudEl || (loudEl = Object.assign(new Audio(loudWav()), { preload: "auto" }));
    loudEl.volume = 1;
    loudEl.muted = false;
    loudEl.currentTime = 0;
    loudEl.play().catch(() => beep());
  } catch (e) {
    beep();
  }
  try {
    (_a2 = navigator.vibrate) == null ? void 0 : _a2.call(navigator, 200);
  } catch (e) {
  }
}
const LOUD_IDS = Array.from({ length: 4 }, (_, i) => 2100 + i);
async function loudNative(n) {
  const LN = NATIVE && NP("LocalNotifications");
  if (!LN) return;
  try {
    await nativeNotify("🖨️ فيه أوردر في الصيدلية", `الدور عليك — صوّره واتحرك خلال ${W_PT} دقايق`, true, 1002);
    await LN.cancel({ notifications: LOUD_IDS.map((id) => ({ id })) }).catch(() => {
    });
    const t0 = Date.now();
    await LN.schedule({ notifications: LOUD_IDS.map((id, i) => ({ id, title: "🚨 الدور عليك — فيه أوردر في الصيدلية", body: `اطلع خلال ${W_PT} دقايق`, channelId: "late", schedule: { at: new Date(t0 + (i + 1) * 6e4), allowWhileIdle: true } })) });
  } catch (e) {
  }
}
let loudIds = [], loudAck = /* @__PURE__ */ new Set(), loudAt = 0;
const loudTouch = () => {
  if (loudT && Date.now() - loudAt > 1200) setTimeout(loudStop, 0);
};
["pointerdown", "touchstart", "keydown"].forEach((e) => document.addEventListener(e, loudTouch, { capture: true, passive: true }));
const loudOpen = () => {
  if (!loudT || document.visibilityState !== "visible" || Date.now() - loudAt < 1200) return;
  const ov = document.getElementById("loudOv");
  if (ov) ov.id = "";
  loudStop();
  if (ov) {
    ov.querySelector("#loudOk").onclick = () => ov.remove();
    ov.addEventListener("pointerdown", () => setTimeout(() => ov.remove(), 0));
    setTimeout(() => ov.remove(), 4e3);
  }
};
document.addEventListener("visibilitychange", loudOpen);
document.addEventListener("resume", loudOpen);
addEventListener("focus", loudOpen);
function loudStop() {
  var _a2;
  loudIds.forEach((id) => loudAck.add(id));
  clearInterval(loudT);
  loudT = null;
  try {
    loudEl == null ? void 0 : loudEl.pause();
  } catch (e) {
  }
  (_a2 = document.getElementById("loudOv")) == null ? void 0 : _a2.remove();
  try {
    const LN = NATIVE && NP("LocalNotifications");
    if (LN) LN.cancel({ notifications: [...LOUD_IDS, 1002].map((id) => ({ id })) }).catch(() => {
    });
  } catch (e) {
  }
}
function loudStart(n, ids = []) {
  loudIds = ids;
  loudAt = Date.now();
  if (NATIVE) loudNative(n);
  if (!document.getElementById("loudOv")) {
    const ov = document.createElement("div");
    ov.id = "loudOv";
    ov.className = "loudov";
    ov.innerHTML = `<div class="loudbox"><div class="loud-i">🖨️</div><div class="loud-t">فيه أوردر في الصيدلية</div><div class="loud-s">الدور عليك — ادخل خده</div><div class="loud-w">⏱️ اطلع خلال ${W_PT} دقايق</div><div class="loud-n" id="loudN">${n}</div><button class="loud-ok" id="loudOk">تمام</button></div>`;
    document.body.appendChild(ov);
    ov.querySelector("#loudOk").onclick = loudStop;
  } else {
    const e = document.getElementById("loudN");
    if (e) e.textContent = n;
  }
  loudOnce();
  clearInterval(loudT);
  let c = 0;
  loudT = setInterval(() => {
    if (++c > 4) return loudStop();
    loudOnce();
  }, 6e4);
}
const defaultCfg = () => ({ zones: DEFAULT_ZONES.flatMap(([p, ns]) => ns.map((n) => ({ n, p }))), rates: DEFAULT_RATES.slice() });
const pad = (n) => String(n).padStart(2, "0");
let _cai = null;
function caiDay(ms) {
  const d = new Date(ms - 5 * 36e5);
  try {
    _cai || (_cai = new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }));
    const m = _cai.format(d).match(/^(\d\d)\/(\d\d)\/(\d{4})$/);
    if (m) return `${m[3]}-${m[1]}-${m[2]}`;
  } catch (e) {
  }
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function periodOf(ms = Date.now()) {
  const d = caiDay(ms);
  return `${d.slice(0, 7)}-${+d.slice(8) <= 15 ? 1 : 2}`;
}
function periodLabel(p) {
  const [y, m, h] = p.split("-").map(Number);
  const last = new Date(y, m, 0).getDate();
  return h === 1 ? `1 – 15 / ${m} / ${y}` : `16 – ${last} / ${m} / ${y}`;
}
const OCACHE = /* @__PURE__ */ (() => {
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => {
    const q = indexedDB.open("riders_cache", 1);
    q.onupgradeneeded = () => q.result.createObjectStore("p");
    q.onsuccess = () => ok(q.result);
    q.onerror = () => no(q.error);
  }));
  const op = (m, ...a) => db().then((d) => new Promise((ok, no) => {
    const t = d.transaction("p", m === "get" ? "readonly" : "readwrite").objectStore("p")[m](...a);
    t.onsuccess = () => ok(t.result);
    t.onerror = () => no(t.error);
  }));
  return { get: (k) => op("get", k).catch(() => null), set: (k, v) => op("put", v, k).catch(() => {
  }) };
})();
const QCACHE = /* @__PURE__ */ new Map();
function cachedQ(k, fn, ttl = 6e4) {
  const c = QCACHE.get(k);
  if (c && Date.now() - c.t < ttl) return c.p;
  const p = fn().catch(() => []);
  QCACHE.set(k, { t: Date.now(), p });
  return p;
}
async function ordersOfPeriod(p) {
  if (p === periodOf() || !window.indexedDB) return B.query("orders", [["period", "==", p]]).catch(() => []);
  const k = "o|" + p, c = await OCACHE.get(k);
  if (c && Date.now() - c.t < 24 * 36e5) return c.l;
  const l = await B.query("orders", [["period", "==", p]]).catch(() => null);
  if (!l) return (c == null ? void 0 : c.l) || [];
  OCACHE.set(k, { t: Date.now(), l });
  return l;
}
async function ordersSince(t) {
  const ps = periodsBack(Math.ceil((Date.now() - t) / 864e5 / 15) + 2);
  return (await Promise.all(ps.map(ordersOfPeriod))).flat().filter((o) => o.tOut >= t);
}
function periodsBack(n) {
  let [y, m, h] = periodOf().split("-").map(Number);
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push(`${y}-${pad(m)}-${h}`);
    if (h === 2) h = 1;
    else {
      h = 2;
      m--;
      if (m === 0) {
        m = 12;
        y--;
      }
    }
  }
  return out;
}
const fmtT = (ms) => ms ? new Date(ms).toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" }) : "—";
const fmtD = (ms) => ms ? new Date(ms).toLocaleDateString("ar-EG", { day: "numeric", month: "numeric" }) : "";
const mins = (a, b) => a && b ? Math.round((b - a) / 6e4) : null;
const ago = (ms) => {
  const m = Math.round((Date.now() - ms) / 6e4);
  return m < 1 ? "دلوقتي" : m < 60 ? `من ${m} د` : `من ${Math.floor(m / 60)} س ${m % 60} د`;
};
const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
let toastTimer;
function toast(msg, actionLabel, action) {
  const t = $("#toast");
  t.innerHTML = esc(msg) + (actionLabel ? ` <button>${esc(actionLabel)}</button>` : "");
  if (actionLabel) t.querySelector("button").onclick = () => {
    t.classList.remove("show");
    action();
  };
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), actionLabel ? 6e3 : 3e3);
}
function modal(html) {
  const m = document.createElement("div");
  m.className = "modal";
  m.innerHTML = `<div class="sheet">${html}</div>`;
  m.addEventListener("click", (e) => {
    if (e.target === m) m.remove();
  });
  document.body.appendChild(m);
  rcSwipe(m);
  return m;
}
let RCNAV = null;
document.addEventListener("click", (e) => {
  var _a2, _b2;
  const t = (_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, "[data-rc]");
  if (!t) return;
  const box = t.parentElement;
  RCNAV = box ? { box, id: t.dataset.rc } : null;
}, true);
function rcSwipe(m) {
  const img = m.querySelector("#rmImg");
  if (!img || !RCNAV || !RCNAV.box.isConnected) return;
  const tiles = () => [...RCNAV.box.querySelectorAll(":scope > [data-rc]")];
  const go = (d) => {
    const l = tiles(), i = l.findIndex((x) => x.dataset.rc === RCNAV.id), n = l[i + d];
    if (i < 0 || !n) {
      toast(d > 0 ? "دي آخر صورة" : "دي أول صورة");
      return;
    }
    m.remove();
    n.click();
  };
  if (tiles().length < 2) return;
  const wrap = document.createElement("div");
  wrap.style.cssText = "position:relative";
  img.parentNode.insertBefore(wrap, img);
  wrap.appendChild(img);
  const btn = (txt, side, d) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = txt;
    b.style.cssText = `position:absolute;top:50%;${side}:4px;transform:translateY(-50%);width:38px;height:38px;border-radius:50%;padding:0;background:rgba(4,17,49,.55);color:#fff;font-size:22px;line-height:38px;box-shadow:none;z-index:2`;
    b.onclick = (e) => {
      e.stopPropagation();
      go(d);
    };
    wrap.appendChild(b);
  };
  btn("›", "right", -1);
  btn("‹", "left", 1);
  let x0 = null, y0 = 0;
  img.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    x0 = t.clientX;
    y0 = t.clientY;
  }, { passive: true });
  img.addEventListener("touchend", (e) => {
    if (x0 == null) return;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? -1 : 1);
  }, { passive: true });
}
async function copyText(t) {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch (e) {
    try {
      const x = Object.assign(document.createElement("textarea"), { value: t });
      x.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(x);
      x.select();
      const ok = document.execCommand("copy");
      x.remove();
      return ok;
    } catch (e2) {
      return false;
    }
  }
}
document.addEventListener("click", (e) => {
  var _a2, _b2, _c, _d;
  const c = (_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, "[data-copy]:not(a)");
  if (c) {
    copyText(c.dataset.copy).then((ok) => toast(ok ? `📋 اتنسخ: ${c.dataset.copy}` : c.dataset.copy));
    return;
  }
  const a = (_d = (_c = e.target).closest) == null ? void 0 : _d.call(_c, 'a[href^="tel:"]');
  if (!a || a.id === "naC" && (NATIVE || matchMedia("(pointer:coarse)").matches)) return;
  const n = a.dataset.copy || a.getAttribute("href").slice(4);
  const touch = NATIVE || matchMedia("(pointer:coarse)").matches;
  if (!touch) e.preventDefault();
  copyText(n).then((ok) => toast(ok ? `📋 اتنسخ: ${n}` : n));
}, true);
const AUD_C = /* @__PURE__ */ new Map();
const PAYN = (o) => !o ? "" : o.pay === "paid" ? "خالص نتيجة خطأ" : o.pay === "transfer" ? o.payMethod || "تحويل" : "كاش";
function auditEvents(col, id, d, b) {
  var _a2;
  const E = [], A = (type, text, x = {}) => E.push({ type, text, risky: false, ...x });
  b || (b = {});
  const tag = b.zone ? `${b.zone} · ${money(b.amount || 0)} ج` : "";
  if (col === "orders") {
    if ("pay" in d && d.pay !== b.pay) A("pay", `غيّر طريقة الدفع: ${PAYN(b)} ← ${PAYN({ ...b, ...d })}`, { risky: d.transferBy !== AUTOBK && b.pay !== "paid" && b.pay !== "transfer" && (d.pay === "paid" || d.pay === "transfer") });
    if ("ret" in d && +d.ret !== +(b.ret || 0)) A("ret", `مرتجع: ${money(+b.ret || 0)} ← ${money(+d.ret || 0)} ج`, { risky: +d.ret >= 200 });
    if ("dep" in d && +d.dep !== +(b.dep || 0)) A("dep", `ديبوزيت: ${money(+b.dep || 0)} ← ${money(+d.dep || 0)} ج ${d.depBy || ""}`, { risky: +d.dep > 0 });
    if ("depOk" in d && d.depOk !== b.depOk && !("dep" in d)) A("depOk", d.depOk === true ? `أكّد الديبوزيت ${money(+b.dep || 0)} ج` : d.depOk === false ? "رفض الديبوزيت (ما اتدفعش)" : "رجّع الديبوزيت لمستني", { risky: d.depOk === true });
    if (d.canOk === true && !b.canOk) A("canOk", "أكّد استلام الأوردر الملغي من المندوب", { risky: true });
    if (d.dupOf && !b.dupOf) A("dup", "📸 شال أوردر متصوّر مرتين من حساب المندوب", { risky: true });
    if ("dupOf" in d && !d.dupOf && b.dupOf) A("undoDup", "↩️ رجّع أوردر كان متشال (متصوّر مرتين)");
    if (d.canNo === true && !b.canNo) A("canNo", "قال ما استلمش الأوردر الملغي");
    if ("canOk" in d && d.canOk === false && b.canOk) A("undoCan", "↩️ رجع في تأكيد استلام الملغي", { risky: true });
    if ("canNo" in d && d.canNo === false && b.canNo) A("undoCanNo", '↩️ رجع في "ما استلمتش الملغي"', { risky: true });
    if ("zone" in d && b.zone && d.zone !== b.zone) A("zone", `غيّر المنطقة: ${b.zone} ← ${d.zone}`);
    if ("payReq" in d && d.payReq == null && b.payReq && !("pay" in d)) A("payReqNo", `رفض طلب الدفع ${b.payReq}`);
  }
  if (col === "handovers") {
    if (d.confirmed === "ok" && b.confirmed !== "ok") A("handOk", `أكّد استلام ${money(b.amount || 0)} ج من المندوب`);
    if (d.confirmed === "no" && b.confirmed !== "no") A("handNo", `قال ما استلمش ${money(b.amount || 0)} ج: ${d.note || ""}`, { risky: true });
    if ("confirmed" in d && d.confirmed == null && b.confirmed) A("undoHand", `↩️ رجع في تأكيد ${b.confirmed === "ok" ? "استلام" : "رفض"} ${money(b.amount || 0)} ج (كان أكّده ${b.confirmedBy || "؟"})`, { risky: true });
  }
  if (col === "orders" && String(d.transferBy || "").includes("من غير رسالة بنك")) A("noBank", `أكّد تحويل ${money(b.amount || 0)} ج من غير رسالة بنك (المدير أكّد)`, { risky: true });
  if (col === "transfers") {
    if (d.done === true && b.done !== true) A("trOk", `أكّد تحويل ${money(b.amount || 0)} ج`);
    if (d.done === false && b.done !== false) A("trNo", `قال التحويل ما وصلش (${money(b.amount || 0)} ج)`);
    if (d.hidden === true && !b.hidden) A("trHide", `شال صورة تحويل ${money(b.amount || 0)} ج`, { risky: true });
  }
  if (col === "settlements" && d.due != null && !b.due) A("settle", `قفّل حساب المندوب: المطلوب ${money(d.due)} ج — استلم ${money((_a2 = d.received) != null ? _a2 : 0)} ج${d.diff ? ` (فرق ${money(d.diff)})` : ""}`, { risky: (+d.received || 0) < (+d.due || 0) - 1 });
  if (col === "prints" && d.undone === true && !b.undone) A("prUndo", `شال تسجيل "طبعت أوردر" ${b.ts ? fmtT(b.ts) : ""}`);
  return E.map((e) => ({ ...e, col, docId: id, orderId: col === "orders" ? id : b.orderId || "", riderUid: b.uid || b.takenUid || d.uid || "", riderName: b.name || b.riderName || d.name || "", branch: b.branch || d.branch || (ME == null ? void 0 : ME.branch) || "", tag }));
}
function auditWrap(B2) {
  const _set = B2.set.bind(B2), _add = B2.add.bind(B2), _listen = B2.listen.bind(B2), _get = B2.get.bind(B2), _query = B2.query.bind(B2);
  const W = ["orders", "handovers", "transfers", "prints"];
  const keep = (col, l) => {
    if (W.includes(col)) (l || []).forEach((x) => (x == null ? void 0 : x.id) && AUD_C.set(col + "/" + x.id, { ...x }));
  };
  B2.listen = (col, f, cb, onSrv) => _listen(col, f, (l) => {
    keep(col, l);
    cb(l);
  }, onSrv);
  B2.query = (col, f) => _query(col, f).then((l) => {
    keep(col, l);
    return l;
  });
  const log = (ev) => {
    const now = Date.now();
    ev.forEach((e) => _add("audit", { ...e, ts: now, day: workDayOf(now), byUid: (ME == null ? void 0 : ME.uid) || "", by: (ME == null ? void 0 : ME.name) || "", role: (ME == null ? void 0 : ME.role) || "" }).catch(() => {
    }));
  };
  const st = () => ME && (ME.role === "staff" || ME.role === "admin");
  B2.set = (col, id, d, merge) => {
    const on = st() && (W.includes(col) || col === "settlements") && d && typeof d === "object";
    const b = on ? AUD_C.get(col + "/" + id) : null, r = _set(col, id, d, merge);
    if (on) {
      const go = (bb) => {
        const ev = auditEvents(col, id, d, bb);
        if (ev.length) Promise.resolve(r).then(() => log(ev)).catch(() => {
        });
        AUD_C.set(col + "/" + id, { ...bb || {}, ...d, id });
      };
      if (b) go(b);
      else _get(col, id).then((x) => go(x ? { id, ...x } : {})).catch(() => go({}));
    }
    return r;
  };
}
const fire = (p) => {
  Promise.resolve(p).catch((e) => {
    console.error(e);
    toast("حصل خطأ في الحفظ: " + (e.code || e.message));
  });
};
const mKey = (c, f) => c + (f && f.length ? "[" + f.map((x) => x[0] + x[1] + (Array.isArray(x[2]) ? "list" : typeof x[2] === "number" ? "n" : String(x[2]).slice(0, 12))).join(",") + "]" : "");
const RM = {
  c: {},
  t: 0,
  add(k, n) {
    if (!n) return;
    this.c[k] = (this.c[k] || 0) + n;
    this.t += n;
  },
  dev: (() => {
    try {
      return localStorage.rmDev || (localStorage.rmDev = Math.random().toString(36).slice(2, 8));
    } catch (e) {
      return "x";
    }
  })(),
  async flush() {
    if (!B || B.mode !== "firebase" || !ME || !this.t) return;
    const c = this.c, t = this.t;
    this.c = {};
    this.t = 0;
    const id = `${workDay()}_${ME.uid}_${this.dev}`, F = window._F;
    try {
      await F.setDoc(F.doc(window._fs, "meter", id), { day: workDay(), uid: ME.uid, name: ME.name || "", role: ME.role || "", branch: ME.branch || "", dev: this.dev, ua: navigator.userAgent.slice(0, 60), ts: Date.now(), total: F.increment(t), c: Object.fromEntries(Object.entries(c).map(([k, v]) => [k.replace(/[.\\/~*[\]]/g, "_"), F.increment(v)])) }, { merge: true });
    } catch (e) {
      console.warn("meter", e);
    }
  }
};
setInterval(() => RM.flush(), 10 * 6e4);
addEventListener("pagehide", () => RM.flush());
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") RM.flush();
});
function LocalBackend() {
  const KEY = "riders_demo_db_v1";
  const load = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || { cols: {}, accounts: {} };
    } catch (e) {
      return { cols: {}, accounts: {} };
    }
  };
  let db = load();
  const listeners = /* @__PURE__ */ new Set();
  let authCb = null;
  const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const notify = () => listeners.forEach((l) => l());
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch (e) {
      toast("مساحة الوضع التجريبي امتلأت");
    }
    notify();
  };
  addEventListener("storage", (e) => {
    if (e.key === KEY) {
      db = load();
      notify();
    }
  });
  const col = (c) => db.cols[c] || (db.cols[c] = {});
  const match = (d, f) => f.every(([k, op, v]) => op === "==" ? d[k] === v : op === "in" ? v.includes(d[k]) : op === ">=" ? d[k] >= v : op === "<=" ? d[k] <= v : op === ">" ? d[k] > v : op === "<" ? d[k] < v : true);
  const cur = () => {
    try {
      return sessionStorage.getItem("riders_demo_uid");
    } catch (e) {
      return null;
    }
  };
  const setCur = (u) => {
    try {
      u ? sessionStorage.setItem("riders_demo_uid", u) : sessionStorage.removeItem("riders_demo_uid");
    } catch (e) {
    }
    authCb && authCb(u);
  };
  const B2 = {
    mode: "local",
    async get(c, id) {
      const d = col(c)[id];
      return d ? JSON.parse(JSON.stringify(d)) : null;
    },
    async set(c, id, data, merge) {
      col(c)[id] = merge ? { ...col(c)[id], ...data } : { ...data };
      save();
    },
    async add(c, data) {
      const id = rid();
      col(c)[id] = { ...data };
      save();
      return id;
    },
    newId: () => rid(),
    async del(c, id) {
      delete col(c)[id];
      save();
    },
    async query(c, f = []) {
      return Object.entries(col(c)).filter(([, d]) => match(d, f)).map(([id, d]) => ({ id, ...JSON.parse(JSON.stringify(d)) }));
    },
    listen(c, f, cb, onSrv) {
      const run = async () => cb(await B2.query(c, f));
      run().then(() => onSrv == null ? void 0 : onSrv());
      listeners.add(run);
      return () => listeners.delete(run);
    },
    listenDoc(c, id, cb) {
      const run = async () => cb(await B2.get(c, id));
      run();
      listeners.add(run);
      return () => listeners.delete(run);
    },
    onAuth(cb) {
      authCb = cb;
      cb(cur());
    },
    currentUid: () => cur(),
    async signIn(u, p) {
      const a = db.accounts[u];
      if (!a || a.pass !== p) throw { code: "auth/invalid-credential" };
      setCur(a.uid);
    },
    async signOut() {
      setCur(null);
    },
    async changePass(oldP, newP) {
      const a = Object.values(db.accounts).find((x) => x.uid === cur());
      if (!a || a.pass !== oldP) throw { code: "auth/wrong-password" };
      if (newP.length < 6) throw { code: "auth/weak-password" };
      a.pass = newP;
      save();
    },
    idToken: async () => null,
    async createAccount(u, p, silent) {
      if (db.accounts[u]) throw { code: "auth/email-already-in-use" };
      if (p.length < 6) throw { code: "auth/weak-password" };
      const uid = rid();
      db.accounts[u] = { pass: p, uid };
      save();
      if (!silent) {
        try {
          sessionStorage.setItem("riders_demo_uid", uid);
        } catch (e) {
        }
      }
      return uid;
    },
    async adminCreate(u, p) {
      return B2.createAccount(u, p, true);
    },
    async deleteCurrent() {
    }
  };
  return B2;
}
async function FirebaseBackend(cfg) {
  const base = "https://www.gstatic.com/firebasejs/10.12.2/";
  const [FA, A, F] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
  const fb = FA.initializeApp(cfg);
  let auth;
  if (NATIVE) {
    try {
      auth = A.initializeAuth(fb, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence] });
    } catch (e) {
      auth = A.getAuth(fb);
    }
  } else auth = A.getAuth(fb);
  let fs;
  try {
    fs = F.initializeFirestore(fb, { localCache: F.persistentLocalCache() });
  } catch (e) {
    fs = F.getFirestore(fb);
  }
  window._F = F;
  window._fs = fs;
  const email = (u) => `${u}@${DOMAIN}`;
  const q = (c, f) => F.query(F.collection(fs, c), ...f.map(([a, o, v]) => F.where(a, o, v)));
  const onErr = (e) => {
    console.error(e);
    toast("خطأ اتصال: " + (e.code || e.message));
  };
  return {
    mode: "firebase",
    // server = true: من السيرفر بس (مش من الكاش) — للقرارات اللي ممكن تكتب فوق بيانات
    async get(c, id, server) {
      RM.add("g:" + c, 1);
      const ref = F.doc(fs, c, id);
      const t = new Promise((_, rej) => setTimeout(() => rej({ code: "timeout" }), server ? 15e3 : 8e3));
      let s;
      if (server) s = await Promise.race([F.getDocFromServer(ref), t]);
      else try {
        s = await Promise.race([F.getDoc(ref), t]);
      } catch (e) {
        if (e.code !== "timeout") throw e;
        s = await F.getDocFromServer(ref);
      }
      return s.exists() ? s.data() : null;
    },
    // merge = 'fields': الحقول المكتوبة بتتبدّل بالكامل (من غير ما تدمج الخرايط القديمة)
    set: (c, id, d, merge) => F.setDoc(F.doc(fs, c, id), d, merge === "fields" ? { mergeFields: Object.keys(d) } : merge ? { merge: true } : {}),
    add(c, d) {
      const ref = F.doc(F.collection(fs, c));
      fire(F.setDoc(ref, d));
      return Promise.resolve(ref.id);
    },
    del: (c, id) => F.deleteDoc(F.doc(fs, c, id)),
    newId: () => F.doc(F.collection(fs, "orders")).id,
    async query(c, f = []) {
      const s = await F.getDocs(q(c, f));
      RM.add("q:" + mKey(c, f), s.metadata.fromCache ? 0 : Math.max(1, s.size));
      return s.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    listen: (c, f, cb, onSrv) => {
      let said = false, srv = false, wasCache = false, shown = false;
      const k = mKey(c, f);
      return F.onSnapshot(q(c, f), { includeMetadataChanges: true }, (s) => {
        const ch = s.docChanges().length;
        if (s.metadata.fromCache) wasCache = true;
        else if (!srv) {
          RM.add("L:" + k, Math.max(1, s.size));
          srv = true;
          wasCache = false;
        } else if (wasCache) {
          RM.add("R:" + k, Math.max(1, s.size));
          wasCache = false;
        } else RM.add("L:" + k, ch);
        if (!shown || ch) {
          shown = true;
          cb(s.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
        if (srv && !said) {
          said = true;
          onSrv == null ? void 0 : onSrv();
        }
      }, onErr);
    },
    listenDoc: (c, id, cb) => {
      const k = "D:" + c;
      return F.onSnapshot(F.doc(fs, c, id), (s) => {
        if (!s.metadata.fromCache) RM.add(k, 1);
        if (!s.exists() && s.metadata.fromCache) return;
        cb(s.exists() ? s.data() : null);
      }, onErr);
    },
    onAuth: (cb) => A.onAuthStateChanged(auth, (u) => cb(u ? u.uid : null)),
    signIn: (u, p) => A.signInWithEmailAndPassword(auth, email(u), p),
    currentUid: () => {
      var _a2;
      return ((_a2 = auth.currentUser) == null ? void 0 : _a2.uid) || null;
    },
    signOut: () => A.signOut(auth),
    async changePass(oldP, newP) {
      const u = auth.currentUser;
      await A.reauthenticateWithCredential(u, A.EmailAuthProvider.credential(u.email, oldP));
      await A.updatePassword(u, newP);
    },
    idToken: () => auth.currentUser ? auth.currentUser.getIdToken() : null,
    async createAccount(u, p) {
      const r = await A.createUserWithEmailAndPassword(auth, email(u), p);
      return r.user.uid;
    },
    async adminCreate(u, p) {
      const sec = FA.initializeApp(cfg, "sec" + Date.now());
      const sa = A.getAuth(sec);
      try {
        const r = await A.createUserWithEmailAndPassword(sa, email(u), p);
        return r.user.uid;
      } finally {
        await A.signOut(sa).catch(() => {
        });
        FA.deleteApp(sec).catch(() => {
        });
      }
    },
    async botCreate(u, p) {
      const sec = FA.initializeApp(cfg, "bot" + Date.now());
      const sa = A.getAuth(sec);
      try {
        const r = await A.createUserWithEmailAndPassword(sa, email(u), p);
        return { uid: r.user.uid, refresh: r.user.refreshToken };
      } finally {
        await A.signOut(sa).catch(() => {
        });
        FA.deleteApp(sec).catch(() => {
        });
      }
    },
    async deleteCurrent() {
      var _a2;
      try {
        await ((_a2 = auth.currentUser) == null ? void 0 : _a2.delete());
      } catch (e) {
      }
    }
  };
}
const AUTH_ERR = { "auth/invalid-credential": "اسم المستخدم أو الباسورد غلط", "auth/wrong-password": "الباسورد غلط", "auth/user-not-found": "اسم المستخدم مش موجود", "auth/email-already-in-use": "اسم المستخدم ده موجود قبل كده", "auth/weak-password": "الباسورد لازم 6 حروف/أرقام على الأقل", "auth/too-many-requests": "محاولات كتير — استنى شوية", "auth/network-request-failed": "مفيش إنترنت", "permission-denied": "مش مسموح" };
const authMsg = (e) => AUTH_ERR[e == null ? void 0 : e.code] || ((e == null ? void 0 : e.code) || (e == null ? void 0 : e.message) || "خطأ");
const toEn = (s) => String(s || "").replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 1776);
const cleanUser = (u) => toEn(u).trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
const cleanPass = (p) => toEn(p).trim();
let B, ME, CFG, unsubs = [], ticker = null, bootstrapping = false;
const sub = (fn) => unsubs.push(fn);
function cleanup() {
  unsubs.forEach((u) => {
    try {
      u();
    } catch (e) {
    }
  });
  unsubs = [];
  stopTracking();
  clearInterval(ticker);
}
async function boot() {
  try {
    B = window.FIREBASE_CONFIG ? await FirebaseBackend(window.FIREBASE_CONFIG) : LocalBackend();
    auditWrap(B);
  } catch (e) {
    app.innerHTML = `<div class="login">${LOGO(true)}<h2>مش قادر يوصل للسيرفر</h2><p class="muted">اتأكد من الإنترنت وافتح تاني.</p><button class="primary" onclick="location.reload()">إعادة المحاولة</button></div>`;
    return;
  }
  if (B.mode === "local") document.body.classList.add("demo");
  let authed = false;
  B.onAuth((uid) => {
    authed = true;
    if (!uid && $("#lgo")) return;
    if (!bootstrapping) enter(uid);
  });
  setTimeout(() => {
    var _a2;
    if (authed || bootstrapping || ME || document.querySelector(".login")) return;
    enter(((_a2 = B.currentUid) == null ? void 0 : _a2.call(B)) || null);
  }, 8e3);
}
const splash = (msg) => {
  app.innerHTML = `<div class="splash"><div>${LOGO(true)}<p>${esc(msg)}</p></div></div>`;
};
let enteringUid = null;
async function enter(uid) {
  if (uid && enteringUid === uid) return;
  enteringUid = uid || null;
  setTimeout(() => {
    if (enteringUid === uid) enteringUid = null;
  }, 3e4);
  cleanup();
  if (!uid) return showLogin();
  splash("جاري الدخول…");
  let u, err = null;
  for (let i = 0; i < 4; i++) {
    try {
      u = await B.get("users", uid);
      err = null;
      break;
    } catch (e) {
      err = e;
      splash("جاري الدخول… (بنحاول تاني)");
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
    }
  }
  if (err) {
    app.innerHTML = `<div class="login"><div class="card" style="text-align:center">${LOGO(true)}<h2>مش قادر يوصل للسيرفر</h2><p class="muted">اتأكد من النت وحاول تاني</p><button class="navy" style="width:100%" onclick="location.reload()">إعادة المحاولة</button><button class="sm alt" style="color:var(--muted)" id="lo2">خروج</button></div></div>`;
    $("#lo2").onclick = () => B.signOut();
    return;
  }
  if (!u) {
    await B.signOut();
    return showLogin("الحساب ده مش متفعّل — كلّم المدير");
  }
  if (!u.active) {
    await B.signOut();
    return showLogin("الحساب ده موقوف");
  }
  ME = { uid, ...u };
  document.body.classList.remove("auth");
  let cfgErr = null;
  const cfgFail = () => {
    app.innerHTML = `<div class="login"><div class="card" style="text-align:center">${LOGO(true)}<h2>مش قادر يقرا إعدادات البرنامج</h2><p class="muted">اتأكد من النت وحاول تاني</p><button class="navy" style="width:100%" onclick="location.reload()">إعادة المحاولة</button><button class="sm alt" style="color:var(--muted)" id="lo3">خروج</button></div></div>`;
    $("#lo3").onclick = () => B.signOut();
  };
  for (let i = 0; i < 4; i++) {
    try {
      CFG = await B.get("config", "main");
      cfgErr = null;
      break;
    } catch (e) {
      cfgErr = e;
      splash("جاري تحميل الإعدادات… (بنحاول تاني)");
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
    }
  }
  if (cfgErr) {
    cfgFail();
    return;
  }
  if (!CFG) {
    await new Promise((r) => setTimeout(r, 2e3));
    CFG = await B.get("config", "main", true).catch(() => void 0);
  }
  if (CFG === void 0) {
    cfgFail();
    return;
  }
  if (!CFG) {
    CFG = defaultCfg();
    if (ME.role === "admin") await B.set("config", "main", CFG);
  }
  sub(B.listenDoc("config", "main", (c) => {
    if (c) {
      CFG = c;
      onCfg && onCfg();
    }
  }));
  sub(B.listenDoc("config", "times", (t) => {
    TIMES = (t == null ? void 0 : t.zones) || {};
    TMUL = (t == null ? void 0 : t.mul) || {};
    TFIX = (t == null ? void 0 : t.fix) || null;
    TMV = t ? t.mulV || 0 : null;
  }));
  ME.role === "admin" ? showAdmin() : ME.role === "staff" ? showStaff() : showRider();
}
let onCfg = null;
function showLogin(err) {
  document.body.classList.add("auth");
  app.innerHTML = `<div class="login"><div class="card"><div class="head">${LOGO(true)}<h2>${BRAND}</h2><p class="muted" style="margin-top:0">تطبيق المناديب — سجّل دخولك</p></div><label>اسم المستخدم</label><input id="lu" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="username" dir="ltr">
  <label>الباسورد</label><div style="position:relative"><input id="lp" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" dir="ltr" style="padding-left:46px"><button type="button" id="peek" class="sm" style="position:absolute;left:4px;top:4px;background:none;font-size:18px">👁</button></div>
  <p id="lerr" style="color:var(--bad);min-height:1em;margin:8px 0">${esc(err || "")}</p>
  <button class="navy" style="width:100%;padding:13px" id="lgo">دخول</button></div>
  <button class="sm alt" id="setup">أول مرة؟ إنشاء حساب المدير</button></div>`;
  $("#peek").onclick = () => {
    const i = $("#lp");
    i.type = i.type === "password" ? "text" : "password";
    i.focus();
  };
  const go = async () => {
    var _a2, _b2;
    $("#lerr").textContent = "";
    $("#lgo").disabled = true;
    const u = cleanUser($("#lu").value), raw = $("#lp").value, p = cleanPass(raw);
    if (!u) {
      $("#lerr").textContent = "اكتب اسم المستخدم بالإنجليزي";
      $("#lgo").disabled = false;
      return;
    }
    $("#lgo").textContent = "جاري الدخول…";
    const t0 = Date.now(), poll = setInterval(() => {
      var _a3;
      const uid = (_a3 = B.currentUid) == null ? void 0 : _a3.call(B);
      if (uid && $("#lgo")) {
        clearInterval(poll);
        enter(uid);
      } else if (!$("#lgo") || Date.now() - t0 > 25e3) clearInterval(poll);
    }, 600);
    try {
      const cr = await B.signIn(u, p);
      const uid = ((_a2 = cr == null ? void 0 : cr.user) == null ? void 0 : _a2.uid) || ((_b2 = B.currentUid) == null ? void 0 : _b2.call(B));
      if (uid) setTimeout(() => {
        if ($("#lgo")) enter(uid);
      }, 800);
    } catch (e) {
      try {
        if (raw !== p) await B.signIn(u, raw);
        else throw e;
      } catch (e2) {
        $("#lerr").textContent = authMsg(e2);
        if ($("#lgo")) {
          $("#lgo").textContent = "دخول";
          $("#lgo").disabled = false;
        }
      }
    }
  };
  $("#lgo").onclick = go;
  $("#lp").addEventListener("keydown", (e) => {
    if (e.key === "Enter") go();
  });
  $("#setup").onclick = showSetup;
}
function showSetup() {
  const m = modal(`<h3>إنشاء حساب المدير (مرة واحدة بس)</h3><p class="muted">أول حساب يتعمل على النظام بيبقى المدير. بعد كده المدير هو اللي يضيف المناديب.</p>
  <label>الاسم</label><input id="sn" value="خالد البدراوي"><label>اسم المستخدم (إنجليزي)</label><input id="su" dir="ltr" value="admin">
  <label>الباسورد (6 على الأقل)</label><input id="sp" type="password" dir="ltr"><p id="serr" style="color:var(--bad)"></p>
  <button class="primary" style="width:100%" id="sgo">إنشاء</button>`);
  $("#sgo", m).onclick = async () => {
    const u = cleanUser($("#su", m).value), p = cleanPass($("#sp", m).value), n = $("#sn", m).value.trim();
    if (!u || !n) return $("#serr", m).textContent = "اكتب الاسم واسم المستخدم";
    bootstrapping = true;
    $("#sgo", m).disabled = true;
    try {
      const uid = await B.createAccount(u, p);
      try {
        await B.set("users", uid, { name: n, username: u, role: "admin", branch: "الكل", active: true, createdAt: Date.now() });
        await B.set("config", "main", defaultCfg());
      } catch (e) {
        await B.deleteCurrent();
        throw { code: e.code === "permission-denied" ? "already" : e.code };
      }
      m.remove();
      bootstrapping = false;
      enter(uid);
    } catch (e) {
      bootstrapping = false;
      $("#sgo", m).disabled = false;
      $("#serr", m).textContent = e.code === "already" ? "النظام متفعّل بالفعل وفيه مدير — ادخل بحسابك" : authMsg(e);
    }
  };
}
let lastPosTs = 0, watchId = null, lastPos = null, lastSent = 0, lastSentPos = null, wakeLock = null, gpsState = "off";
function dist(a, b) {
  const R = 6371e3, t = Math.PI / 180;
  const dLa = (b.lat - a.lat) * t, dLo = (b.lng - a.lng) * t;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
let posHooks = [];
function onPos(lat, lng, acc) {
  const gap = lastPosTs ? (Date.now() - lastPosTs) / 6e4 : 99;
  lastPos = { lat: r6(lat), lng: r6(lng), acc: Math.round(acc || 0) };
  lastPosTs = Date.now();
  setGps("on");
  const now = Date.now();
  posHooks.forEach((h) => {
    try {
      h(lastPos, gap);
    } catch (e) {
      console.warn(e);
    }
  });
  if (!lastSentPos || now - lastSent > 6e4 || dist(lastSentPos, lastPos) > 150) {
    lastSent = now;
    lastSentPos = lastPos;
    pushLive();
  }
}
let hbT = null;
function heartbeat() {
  clearInterval(hbT);
  hbT = setInterval(() => {
    var _a2;
    if (watchId === null || Date.now() - lastPosTs < 5e4) return;
    (_a2 = navigator.geolocation) == null ? void 0 : _a2.getCurrentPosition((p) => onPos(p.coords.latitude, p.coords.longitude, p.coords.accuracy), (e) => {
      if (e.code === 1) setGps("denied");
      else navigator.geolocation.getCurrentPosition((p) => onPos(p.coords.latitude, p.coords.longitude, p.coords.accuracy), () => {
      }, { enableHighAccuracy: false, maximumAge: 6e4, timeout: 2e4 });
    }, { enableHighAccuracy: true, maximumAge: 3e4, timeout: 2e4 });
  }, 3e4);
}
function startTracking() {
  if (watchId !== null) return;
  heartbeat();
  if (NATIVE && NP("BackgroundGeolocation")) {
    setGps("wait");
    watchId = "native";
    NP("BackgroundGeolocation").addWatcher(
      { backgroundTitle: "مناديب البدراوي — الشيفت شغّال", backgroundMessage: "الموقع شغّال لحد ما تقفل الشيفت", requestPermissions: true, stale: false, distanceFilter: 15 },
      (loc, err) => {
        if (err) {
          setGps(err.code === "NOT_AUTHORIZED" ? "denied" : "err");
          return;
        }
        if (loc) onPos(loc.latitude, loc.longitude, loc.accuracy);
      }
    ).then((id) => {
      if (watchId === "native") watchId = "native:" + id;
      else NP("BackgroundGeolocation").removeWatcher({ id });
    }).catch(() => {
      watchId = null;
      setGps("err");
    });
    return;
  }
  if (!navigator.geolocation) {
    setGps("err");
    return;
  }
  setGps("wait");
  watchId = navigator.geolocation.watchPosition(
    (p) => onPos(p.coords.latitude, p.coords.longitude, p.coords.accuracy),
    (e) => {
      setGps(e.code === 1 ? "denied" : "err");
    },
    { enableHighAccuracy: true, maximumAge: 15e3, timeout: 3e4 }
  );
  keepAwake();
}
const r6 = (x) => Math.round(x * 1e6) / 1e6;
function stopTracking() {
  var _a2;
  clearInterval(hbT);
  if (typeof watchId === "string") {
    if (watchId.startsWith("native:")) (_a2 = NP("BackgroundGeolocation")) == null ? void 0 : _a2.removeWatcher({ id: watchId.slice(7) }).catch(() => {
    });
  } else if (watchId !== null) navigator.geolocation.clearWatch(watchId);
  watchId = null;
  try {
    wakeLock == null ? void 0 : wakeLock.release();
  } catch (e) {
  }
  wakeLock = null;
  setGps("off");
}
async function keepAwake() {
  try {
    if ("wakeLock" in navigator && document.visibilityState === "visible") wakeLock = await navigator.wakeLock.request("screen");
  } catch (e) {
  }
}
document.addEventListener("visibilitychange", () => {
  if (watchId === null || NATIVE) return;
  if (document.visibilityState === "visible") {
    keepAwake();
    pushLive({ hiddenAt: null });
  } else pushLive({ hiddenAt: Date.now() });
});
function pushLive(extra = {}) {
  if (!ME || ME.role === "admin") return;
  fire(B.set("live", ME.uid, { uid: ME.uid, name: ME.name, branch: ME.branch || "", ts: Date.now(), onShift: true, ...lastPos || {}, ...lastPos ? { posTs: lastPosTs || Date.now() } : {}, ...extra }, true));
}
let onGps = null;
function setGps(s) {
  gpsState = s;
  onGps && onGps();
}
const GPS_ALERT = false;
const GPS_TXT = { off: ["", "اللوكيشن مقفول"], wait: ["warn", "بيدوّر على اللوكيشن…"], on: ["on", "اللوكيشن شغال"], denied: ["", "اللوكيشن مرفوض — افتحه من إعدادات المتصفح"], err: ["warn", "مشكلة في GPS"] };
function compress(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      let max = 1100, q = 0.6, out;
      for (let i = 0; i < 6; i++) {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        out = c.toDataURL("image/jpeg", q);
        if (out.length < 35e4) break;
        max *= 0.8;
        q = Math.max(0.4, q - 0.05);
      }
      URL.revokeObjectURL(url);
      res(out);
    };
    img.onerror = () => rej(new Error("الصورة مش مقروءة"));
    img.src = url;
  });
}
const zBr = (z) => z.b || "فيصل";
function zoneGroups(br) {
  const g = {};
  (CFG.zones || []).filter((z) => !br || br === "الكل" || zBr(z) === br).forEach((z) => {
    var _a2;
    return (g[_a2 = z.p] || (g[_a2] = [])).push(z.n);
  });
  return Object.entries(g).sort((a, b) => b[0] - a[0]);
}
function zonePicker({ title, photo, current, onPick, branch }) {
  let sel = current || null;
  const m = modal(`<h3>${esc(title)}</h3>${photo ? `<img class="prev" src="${photo}">` : ""}
    <input id="zs" placeholder="🔍 دوّر على المنطقة…"><div id="zl"></div>
    <div class="sticky-bottom"><button class="primary" style="width:100%" id="zok" disabled>اختار المنطقة</button></div>`);
  const draw = () => {
    const f = $("#zs", m).value.trim().replace(/[ةه]/g, "ه").replace(/[أإآا]/g, "ا");
    const norm = (s) => s.replace(/[ةه]/g, "ه").replace(/[أإآا]/g, "ا");
    $("#zl", m).innerHTML = zoneGroups(branch).map(([p, ns]) => {
      const l = ns.filter((n) => !f || norm(n).includes(f));
      return l.length ? `<div class="zgrp">${p} نقطة</div><div class="chips">${l.map((n) => `<button class="chip ${n === sel ? "sel" : ""}" data-z="${esc(n)}">${esc(n)}</button>`).join("")}</div>` : "";
    }).join("") || '<p class="muted">مفيش منطقة بالاسم ده</p>';
    $$(".chip", m).forEach((b) => b.onclick = () => {
      sel = b.dataset.z;
      draw();
    });
    const z = CFG.zones.find((z2) => z2.n === sel);
    const ok = $("#zok", m);
    ok.disabled = !z;
    ok.textContent = z ? `تأكيد: ${z.n} — ${z.p} نقطة` : "اختار المنطقة";
  };
  $("#zs", m).oninput = draw;
  draw();
  $("#zok", m).onclick = () => {
    const z = CFG.zones.find((z2) => z2.n === sel);
    if (z) {
      m.remove();
      onPick(z);
    }
  };
}
function shiftHours(s) {
  return Math.max(0, ((s.end || Date.now()) - s.start) / 36e5);
}
function mergeSegs(list) {
  const a = list.filter((x) => x.start).map((x) => [x.start, x.end || Date.now(), !x.end]).sort((x, y) => x[0] - y[0]), out = [];
  a.forEach(([s, e, open]) => {
    const l = out[out.length - 1];
    if (l && s <= l[1] + 6e4) {
      if (open && !l[2] && s > l[0] + 6e4) {
        l[1] = Math.max(l[1], e);
        l[2] = true;
      } else if (!open) l[1] = Math.max(l[1], e);
    } else out.push([s, e, open]);
  });
  return out;
}
const LIVE_K = "|2|live";
function shiftsFull(orders, shifts) {
  const D = new Set(shifts.filter((x) => x.start).map((x) => workDayOf(x.start)));
  return [...new Set(orders.filter((o) => o.tOut).map((o) => workDayOf(o.tOut)))].filter((d) => !D.has(d)).length <= 1;
}
function hoursOf(list) {
  return mergeSegs(list).reduce((t, [s, e]) => t + Math.max(0, e - s), 0) / 36e5;
}
const speedCfg = () => ({ on: true, fast: 5, bonus: 1, late: 10, pen: 1, ...(CFG == null ? void 0 : CFG.speed) || {} });
function speedAdj(prints) {
  const c = speedCfg(), m = {};
  if (!c.on) return m;
  prints.filter((p) => p.taken && p.takenAt).forEach((p) => {
    var _a2;
    const w = (p.takenAt - p.ts) / 6e4;
    if (w <= c.fast && p.takenUid) (m[_a2 = p.takenUid] || (m[_a2] = { plus: 0, minus: 0 })).plus += c.bonus;
    if (w > c.late) (p.readyUids || []).forEach((u) => (m[u] || (m[u] = { plus: 0, minus: 0 })).minus += c.pen);
  });
  return m;
}
function arrBoard(board) {
  const R = (board.rows || []).filter((r) => r.arrN > 0 && r.hours >= 0.25).sort((a, b) => b.arrH - a.arrH);
  if (!R.length) return "";
  const sg = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v);
  return `<h3 style="margin:14px 0 4px">⚡ منافسة سرعة الطلعة</h3><p class="muted" style="margin:0 0 6px;font-size:12px">لكل طلعة كاملة (رايح + راجع): الدقايق اللي خلصتها أسرع من الطبيعي (+) أو اتأخرتها (−)، والمجموع ÷ ساعات شغلك</p><table><tr><th>المركز</th><th>الاسم</th><th>دقايق ±</th><th>ساعة</th><th>دقيقة/س</th></tr>${R.map((r, i) => `<tr class="${r.uid === ME.uid ? "me" : ""}"><td>${i + 1}</td><td>${esc(r.name)}</td><td style="color:${r.arrM >= 0 ? "var(--ok,#1f9d55)" : "var(--bad,#d64545)"}"><b>${sg(r.arrM)}</b></td><td>${r1(r.hours)}</td><td><b>${sg(r2(r.arrH))}</b></td></tr>`).join("")}</table>`;
}
const PAY2_FROM = "2027-01-1", PAY2 = { r: [40, 38, 35, 34, 32, 30], minH: 40, low: 60, prep: 5, more: 5, up: 10, down: 15, zAdj: { "المريوطية فيصل": 7, "التلاتيني الجديد": 6, "المنيب": 10, "مدكور فيصل": -5 }, base: 35, floor: 45, zones: [[5, ["ط"]], [7, ["ح", "ك", "ل"]], [9, ["هـ", "س", "ع", "م", "ن"]], [11, ["أ", "ب", "ج", "د", "و", "ز", "ص"]]], far: 15, oct: 35 };
const FAISAL = "old";
const pay2On = (p, br) => String(p || "") >= PAY2_FROM && (br === "الحدايق" || FAISAL === "new");
const zoneCash = (z) => {
  var _a2;
  z = String(z || "").trim();
  if (/^[اأ]كتوبر/.test(z)) return PAY2.oct;
  const m = z.match(/^منطقة (.+)$/);
  return m && ((_a2 = PAY2.zones.find(([, l]) => l.includes(m[1]))) == null ? void 0 : _a2[0]) || PAY2.far;
};
const perPart = (P, now = Date.now()) => {
  const [y, m, h] = P.split("-").map(Number), a = +new Date(y, m - 1, h === 1 ? 1 : 16, 5), b = +new Date(y, h === 1 ? m - 1 : m, h === 1 ? 16 : 1, 5);
  return Math.min(1, Math.max(0.04, (now - a) / (b - a)));
};
const T_WHY = { np: "ريسيت من غير طباعة", nl: "الرجوع من غير لوكيشن", nd: "التسليم من غير لوكيشن", zf: "مكان التسليم أقرب من المنطقة المختارة", cx: "فيها أوردر العميل لغاه", im: "الزراير اتداست ورا بعض", fo: "الريسيت اتصوّر بعد الخروج", lg: "أكتر من 4 ساعات", ok: "اتقبلت بعد إعادة النظر" };
const zBad = (o, at) => {
  if (/لاين$/.test(o.zone)) return null;
  const c = zoneCheck(o);
  return (c == null ? void 0 : c.flag) && expDel(o.zone, o.branch, at || o.tOut) - expDel(c.near, o.branch, at || o.tOut) >= 3 ? c.near : null;
};
const outPhoto = (o) => {
  const b = BRANCH_LOC[o.branch || "فيصل"], p = o.locOut;
  return !!(b && (p == null ? void 0 : p.lat) && (p.acc || 0) <= 300 && dist({ lat: b[0], lng: b[1] }, p) > 400 + (p.acc || 0));
};
const trSt = (st, dep, l) => Math.max(st, Math.min(dep, Math.max(...l.map((o) => o.tOut)) + 3e5, Math.max(...l.map((o) => o.tOut - (o.printWait > 0 ? o.printWait * 6e4 : 0)))));
function trips2(orders, shifts, adj = []) {
  const g = {}, cx = {}, okT = new Set(adj.filter((x) => x.kind === "trip").map((x) => x.trip));
  orders.forEach((o) => {
    var _a2, _b2;
    if (o.voided && !o.canceled) return;
    if (o.status === "canceled" || o.canceled) {
      if (o.tDep && o.tCan > o.tDep) (cx[_a2 = o.uid] || (cx[_a2] = [])).push(o);
      return;
    }
    if (o.tRet) (g[_b2 = o.uid + "|" + o.tRet] || (g[_b2] = [])).push(o);
  });
  const by = {};
  Object.values(g).forEach((l) => {
    const uid = l[0].uid;
    (by[uid] || (by[uid] = [])).push({ uid, l, dep: Math.min(...l.map((o) => o.tDep || o.tOut)), ret: l[0].tRet });
  });
  const all = [];
  for (const [u, l] of Object.entries(by)) {
    l.sort((a, b) => a.dep - b.dep);
    const sg = [];
    mergeSegs(shifts.filter((x) => x.uid === u)).forEach(([a, b]) => {
      const z = sg[sg.length - 1];
      if (z && a - z[1] < 30 * 6e4) z[1] = Math.max(z[1], b);
      else sg.push([a, b]);
    });
    l.forEach((t) => {
      var _a2;
      const pv = Math.max(0, ...l.filter((x) => x !== t && x.ret <= t.dep && t.dep - x.ret < 5 * 36e5).map((x) => x.ret)), s0 = ((_a2 = sg.find(([a, b]) => a <= t.dep + 6e4 && b >= t.dep - 6e4)) == null ? void 0 : _a2[0]) || 0;
      t.arr = Math.max(pv, s0);
      all.push(t);
    });
  }
  const out = {};
  all.forEach((t) => {
    var _a2;
    const turn = Math.max(0, ...all.filter((x) => x.uid !== t.uid && x.arr && x.arr < t.arr && x.dep > t.arr && x.dep < t.dep && x.dep - t.arr < 3 * 36e5).map((x) => x.dep));
    const l = [...new Map(t.l.map((o) => [o.phone || o.id, o])).values()], pr = Math.min(...t.l.map((o) => o.tOut - (o.printWait > 0 ? o.printWait * 6e4 : 0)));
    const late = t.l.some((o) => o.noPrint && outPhoto(o)), st = Math.min(t.dep, late ? Math.max(t.arr || t.dep, turn) : Math.max(t.arr, pr, turn)), act = (t.ret - st) / 6e4, exp = tripExpected(l, t.dep) + PAY2.prep + PAY2.more * (l.length - 1) + l.reduce((x, o) => x + (PAY2.zAdj[o.zone] || 0), 0) / l.length, id = t.uid + "_" + t.ret;
    let gain = Math.max(-PAY2.down, Math.min(PAY2.up, exp - act)), why = "";
    if (act >= 240) why = "lg";
    if ((cx[t.uid] || []).some((o) => o.tDep >= t.dep - 6e4 && o.tDep < t.ret) && gain < 0) {
      gain = 0;
      why = "cx";
    }
    const flat = t.l.some((o) => o.noPrint) ? "np" : t.l.some((o) => o.retNoLoc) ? "nl" : t.l.some((o) => zBad(o, t.dep)) ? "zf" : t.l.some((o) => {
      var _a3;
      return o.tDel && !/لاين$/.test(o.zone) && (!((_a3 = o.locDel) == null ? void 0 : _a3.lat) || (o.locDel.acc || 0) > 300);
    }) ? "nd" : "";
    if (flat && gain > 0) {
      gain = 0;
      why = flat;
    }
    if (late && !why) why = "fo";
    if (act < exp / 3 && exp > 20) {
      gain = -PAY2.down;
      why = "im";
    }
    if (okT.has(id) && gain < 0) {
      gain = 0;
      why = "ok";
    }
    (out[_a2 = t.uid] || (out[_a2] = [])).push({ id, z: l.map((o) => o.zone).join("، "), st, sx: trSt(st, t.dep, t.l), ret: t.ret, act: Math.round(act), exp: Math.round(exp), gain, why });
  });
  for (const l of Object.values(out)) l.sort((a, b) => b.ret - a.ret);
  return out;
}
function pay2(rows, orders, shifts, br, P, adj) {
  const at = (l, k) => l[Math.min(k, l.length) - 1];
  if (br === "الحدايق") {
    const HT = trips2(orders, shifts, adj);
    rows.forEach((r) => {
      r.ht = hdTrips(HT[r.uid]);
      r.lts = new Set(r.ht.filter((t) => t.lt).map((t) => t.ret));
      const z = orders.filter((o) => o.uid === r.uid && !o.voided && o.status !== "out" && o.status !== "canceled").reduce((t, o) => t + hdPay(o, r.lts), 0), sal = r.hours * PAY2.base + z, fl = r.hours * PAY2.floor;
      Object.assign(r, { v2: "h", zc: z, floorAdd: Math.max(0, Math.round(fl - sal)), salary: Math.round(Math.max(sal, fl)) });
      r.rate = r.hours >= 0.25 ? r2(r.salary / r.hours) : PAY2.base;
    });
    const L3 = rows.filter((r) => r.hours > 0).sort((a, b) => b.rate - a.rate);
    L3.forEach((r, i) => r.rank = i + 1);
    return [...L3, ...rows.filter((r) => !(r.hours > 0)).map((r) => ({ ...r, rank: null }))];
  }
  const T = trips2(orders, shifts, adj), need = PAY2.minH * perPart(P);
  rows.forEach((r) => {
    const tl = T[r.uid] || [], t = tl.filter((x) => x.gain != null);
    Object.assign(r, { v2: "f", tl, tn: t.length, gain: t.length ? t.reduce((x, y) => x + y.gain, 0) / t.length : null, low: r.hours < need });
  });
  const L2 = rows.filter((r) => r.hours > 0 && !r.low), rk = (l, f, k) => l.sort((a, b) => f(b) - f(a)).forEach((r, i) => {
    r[k] = i > 0 && r2(f(r)) === r2(f(l[i - 1])) ? l[i - 1][k] : i + 1;
  });
  rk([...L2], (r) => r.score, "k1");
  rk([...L2], (r) => {
    var _a2;
    return (_a2 = r.gain) != null ? _a2 : -99;
  }, "k2");
  L2.forEach((r) => {
    r.p1 = at(PAY2.r, r.k1);
    r.p2 = at(PAY2.r, r.k2);
    r.rate = r.p1 + r.p2;
  });
  L2.sort((a, b) => b.rate - a.rate || b.score - a.score).forEach((r, i) => r.rank = i > 0 && L2[i - 1].rate === r.rate ? L2[i - 1].rank : i + 1);
  const W = rows.filter((r) => r.hours > 0 && r.low).sort((a, b) => b.hours - a.hours);
  W.forEach((r) => {
    r.rate = PAY2.low;
    r.rank = null;
  });
  const all = [...L2, ...W];
  all.forEach((r) => r.salary = Math.round(r.hours * r.rate));
  return [...all, ...rows.filter((r) => !(r.hours > 0)).map((r) => ({ ...r, rank: null, rate: 0, salary: 0 }))];
}
const FT = {
  cut0: new Date(2027, 0, 1, 5).getTime(),
  cut: new Date(2027, 0, 2, 9).getTime(),
  /* 1 يناير: بونص من غير خصم، لأنهم ماكانوش يعرفوا */
  from: "2026-12-1",
  each: 3,
  late: 10,
  hz: 5,
  np: new Date(2026, 11, 24, 5).getTime(),
  /* ربط الطباعة بالريسيت اشتغل كويس من 24/12 */
  ease: [0, 0, 3, 6, 9]
};
const ftPh = (o) => {
  var _a2;
  const b = BRANCH_LOC[o.branch || "فيصل"], g = GEO[o.zone], at = b && { lat: b[0], lng: b[1] };
  return !!(at && ((_a2 = o.locDel) == null ? void 0 : _a2.lat) && !/لاين$/.test(o.zone) && dist(at, o.locDel) < 200 && g && dist(at, g) > 500);
};
const FT_W = { d1: "أول يوم، من غير خصم", ph: "داس «سلّمت» في الصيدلية، من غير بونص", np: "ريسيت من غير طباعة متسجلة، من غير بونص", nd: "سلّم من غير لوكيشن، من غير بونص", off: "أوفلاين لوحده، من غير بونص", left: "ساب أوردر أقدم جاهز، من غير بونص", nl: "رجع من غير لوكيشن، من غير بونص", zf: "المنطقة أبعد من مكان التسليم، من غير بونص", fo: "صوّر بعد ما خرج، من غير بونص", cx: "العميل لغى، من غير خصم", ok: "اتقبلت بعد إعادة النظر", lg: "أكتر من 4 ساعات، مش محسوبة", im: "الزراير اتداست ورا بعض" };
function ftLink(ol, prints) {
  const om = new Map(ol.map((o) => [o.id, o])), used = /* @__PURE__ */ new Set();
  return ol.map((o) => {
    if (!o.noPrint || !(o.amount >= 5)) return o;
    const p = prints.filter((p2) => !used.has(p2.id) && Math.abs((+p2.am || 0) - o.amount) < 1 && p2.ts <= o.tOut + 6e4 && p2.ts > o.tOut - 72e5).filter((p2) => {
      const x = om.get(p2.orderId);
      return !x || x.voided || x.status === "canceled" || Math.abs(x.amount - p2.am) >= 1;
    }).sort((a, b) => b.ts - a.ts)[0];
    if (!p) return o;
    used.add(p.id);
    return { ...o, noPrint: false, printWait: Math.max(0, Math.round((o.tOut - p.ts) / 6e4)) };
  });
}
function payF(rep, ol, shifts, adj, prints) {
  ol = ftLink(ol, prints);
  const T = trips2(ol, shifts, adj), by = {};
  ol.forEach((o) => {
    var _a2;
    if (o.tRet && !o.voided && o.status !== "canceled") (by[_a2 = o.uid + "_" + o.tRet] || (by[_a2] = [])).push(o);
  });
  const pr = prints.filter((p) => p.taken && !p.undone && p.takenAt && p.orderId), pO = new Map(pr.map((p) => [p.orderId, p]));
  return rep.filter((r) => r.hours > 0).map((r) => {
    const tl = (T[r.uid] || []).map((t) => {
      var _a2;
      const k = t.z.split("، ").length, m = Math.max(1, t.z.split("، ").filter((z) => !/لاين$/.test(z)).length), due = Math.ceil((((_a2 = t.sx) != null ? _a2 : t.st) + (t.exp + FT.ease[Math.min(4, k)]) * 6e4) / 6e4) * 6e4, late = Math.floor(t.ret / 6e4) - due / 6e4, os = by[t.id] || [], mine = os.map((o) => pO.get(o.id)).filter(Boolean), dep = Math.max(0, ...os.map((o) => o.tOut)), ids = new Set(os.map((o) => o.id)), old = mine.length ? Math.min(...mine.map((p) => p.ts)) : 0;
      let v = 0, w = "";
      if (t.why === "lg") w = "lg";
      else if (t.why === "ok") w = "ok";
      else if (t.why === "im") {
        v = -FT.each * m;
        w = "im";
      } else if (late > FT.late) {
        if (t.why === "cx") w = "cx";
        else v = -FT.each * m;
      } else if (late <= 0) {
        if (t.z.split("، ").every((z) => /لاين$/.test(z))) w = "off";
        else if (["nl", "zf", "fo"].includes(t.why)) w = t.why;
        else if (os.some((o) => zBad(o, t.st))) w = "zf";
        else if (t.ret > FT.np && os.some((o) => o.noPrint)) w = "np";
        else if (os.some(ftPh)) w = "ph";
        else if (os.some((o) => {
          var _a3;
          return o.tDel && !/لاين$/.test(o.zone) && (!((_a3 = o.locDel) == null ? void 0 : _a3.lat) || (o.locDel.acc || 0) > 300);
        })) w = "nd";
        else if (old && pr.some((p) => !p.heldFrom && !ids.has(p.orderId) && p.ts < old - 12e4 && p.takenAt > dep + 12e4)) w = "left";
        else v = FT.each * m;
      }
      if (v < 0 && t.ret >= FT.cut0 && t.ret < FT.cut) {
        v = 0;
        w = "d1";
      }
      return { ...t, k, m, late, v, w, due };
    });
    const g = tl.filter((t) => t.v > 0).reduce((a, t) => a + t.m, 0), b = tl.filter((t) => t.v < 0).reduce((a, t) => a + t.m, 0), net = Math.max(0, tl.reduce((a, t) => a + t.v, 0)), base = Math.max(0, (r.rate || 0) - FT.hz);
    return { uid: r.uid, name: r.name, pts: r.pts, h: r.hours, base, g, b, net, avg: base + net / r.hours, hz: Math.round(r.hours * FT.hz), tl };
  }).sort((a, b) => b.avg - a.avg);
}
const ftSg = (v) => `<bdi dir="ltr">${v > 0 ? "+" : v < 0 ? "−" : ""}${money(Math.abs(v))}</bdi>`;
function ftCard(R) {
  const net = R.reduce((a, r) => a + r.net, 0), hz = R.reduce((a, r) => a + r.hz, 0), N = R.reduce((a, r) => a + r.tl.length, 0), L2 = R.reduce((a, r) => a + r.tl.filter((t) => t.v < 0).length, 0);
  return `<div class="card ftc"><h3>🛵 بونص فيصل <span class="pill o">الحساب عليك</span></h3>
    <div class="ftt"><div><small>الزيادة عليك</small><b>${ftSg(net)} ج</b></div><div><small>مكافأة الاستقرار</small><b>${money(hz)} ج</b></div><div><small>طلعات متأخرة</small><b>${L2}<i> من ${N}</i></b></div></div>
    <div class="ftr"><div class="g"><b><bdi dir="ltr">+${FT.each}</bdi></b>أوردر في ميعاده</div><div><b>0</b>تأخير لحد ${FT.late} د</div><div class="r"><b><bdi dir="ltr">−${FT.each}</bdi></b>أكتر من ${FT.late} د</div></div>
    ${R.length ? `<table class="p2t"><tr><th>المندوب</th><th>السعر</th><th>في ميعاده</th><th>متأخر</th><th>البونص</th><th>المتوسط</th><th>المكافأة</th></tr>${R.map((r) => `<tr data-ft="${r.uid}"><td><b>${esc(r.name)}</b></td><td>${r.base}</td><td class="gd">${r.g}</td><td class="bd">${r.b}</td><td>${ftSg(r.net)}</td><td><b>${r1(r.avg)}</b></td><td>${money(r.hz)}</td></tr>`).join("")}</table><p class="muted" style="margin:6px 0 0;font-size:12.5px">الأوفلاين مالوش بونص، والبونص مابينزلش عن صفر. دوس على المندوب تشوف طلعاته. البونص بيتضاف على مرتب الترتيب</p>` : '<p class="muted">لسه مفيش ساعات في الفترة دي</p>'}</div>`;
}
const ftTrips = (r) => `<h3>🛵 ${esc(r.name)} — ${ftSg(r.net)} ج</h3>${r.tl.length ? r.tl.map((t) => {
  var _a2;
  return `<div class="ftl ${t.v > 0 ? "g" : t.v < 0 ? "r" : ""}"><b>${ftSg(t.v)}</b><span>${esc(t.z)}<small>${fmtD(t.st)} · العداد من ${fmtT((_a2 = t.sx) != null ? _a2 : t.st)} · رجع ${fmtT(t.ret)}، المفروض ${fmtT(t.due)}${t.w ? ` · ${FT_W[t.w]}` : ""}</small></span></div>`;
}).join("") : '<p class="muted">لسه مفيش طلعات</p>'}`;
const HZ_FROM = new Date(2027, 0, 2, 9).getTime();
const hzWait = (o) => o.branch === "الحدايق" && o.tOut >= HZ_FROM && !o.zr && !o.zcSeen && !o.zoneBy && zoneCash(o.zone) > PAY2.zones[0][0];
const hzCash = (o) => hzWait(o) ? PAY2.zones[0][0] : zoneCash(o.zone);
const HDL = { from: new Date(2027, 0, 1, 17, 45).getTime(), off: 2, late: 10, ease: [0, 0, 3, 6, 9] }, hdPr2 = (c) => Math.max(0, c - HDL.off);
function hdTrips(T) {
  return (T || []).map((t) => {
    var _a2;
    const k = Math.min(4, t.z.split("، ").length), due = Math.ceil((((_a2 = t.sx) != null ? _a2 : t.st) + (t.exp + HDL.ease[k]) * 6e4) / 6e4) * 6e4, late = Math.floor(t.ret / 6e4) - due / 6e4;
    return { ...t, due, late, lt: t.st >= HDL.from && late > HDL.late && !["lg", "ok", "cx"].includes(t.why) };
  });
}
const hdPay = (o, lts) => (lts == null ? void 0 : lts.has(o.tRet)) ? hdPr2(hzCash(o)) : hzCash(o);
const hdSlim = (r, ol) => (r.ht || []).slice(0, 40).map((t) => ({ id: t.id, z: t.z, ret: t.ret, due: t.due, lt: t.lt ? 1 : 0, c: ol.filter((o) => o.uid === r.uid && o.tRet === t.ret && !o.voided && o.status !== "canceled").reduce((a, o) => a + hdPay(o, r.lts), 0) }));
const hdTl = (tl) => tl.map((t) => `<div class="ftl ${t.lt ? "" : "g"}"><b>${t.c}</b><span>${esc(t.z)}<small>${fmtD(t.ret)} · رجعت ${fmtT(t.ret)}، الميعاد ${fmtT(t.due)}${t.lt ? ` · بعد الميعاد بأكتر من ${HDL.late} دقايق` : ""}</small></span></div>`).join("");
const hzName = (z) => {
  var _a2;
  return !z ? "" : ((_a2 = (CFG.zones || []).find((x) => x.n === (z.length > 2 ? z : "منطقة " + z) && zBr(x) === "الحدايق")) == null ? void 0 : _a2.n) || "";
};
const hzRead = async (p) => {
  if (!p) return "";
  if (p.zr) return p.zr;
  if (!p.rp) return "";
  if (p._zr != null) return p._zr;
  const v = await Promise.race([(async () => {
    const d = await B.get("photos", p.rp);
    return (d == null ? void 0 : d.data) ? (await import("./zr.js?v=0103")).readZone(d.data) : null;
  })().catch(() => null), new Promise((q) => setTimeout(q, 5e3, null))]);
  if (v != null) p._zr = v;
  return v || "";
};
let ftGeo = false;
const FT_LIVE = "2027-01-1", ftOn = (P, br) => (br || "فيصل") === "فيصل" && String(P || "") >= FT_LIVE;
const ftPack = (r) => ({ uid: r.uid, name: r.name, pts: r.pts, h: r2(r.h), base: r.base, g: r.g, b: r.b, net: r.net }), ftSlim = (l) => l.slice(0, 40).map((t) => ({ id: t.id, z: t.z, st: t.st, ret: t.ret, due: t.due, v: t.v, w: t.w }));
const ftDay = (d) => {
  const [, m] = periodOf(d).split("-").map(Number);
  return m <= 6 ? ["يوليو", "1 يوليو"] : ["يناير", "1 يناير"];
};
const ftAv = (r) => r.base + (r.h > 0 ? r.net / r.h : 0);
const ftTl = (tl, own) => tl.map((t) => `<div class="ftl ${t.v > 0 ? "g" : t.v < 0 ? "r" : ""}"><b>${ftSg(t.v)}</b><span>${esc(t.z)}<small>${fmtD(t.ret)} · رجعت ${fmtT(t.ret)}، المفروض ${fmtT(t.due)}${t.w ? ` · ${FT_W[t.w] || ""}` : ""}</small></span></div>`).join("");
function ftBoard(rows, uid, tl) {
  const me = rows.find((r) => r.uid === uid), [mo, dy] = ftDay(Date.now()), pH = (r) => r.h > 0 ? (r.pts || 0) / r.h : 0, L2 = rows.filter((r) => r.h > 0).sort((a, b) => pH(b) - pH(a) || ftAv(b) - ftAv(a));
  return `${me ? `<div class="fta"><small>متوسط سعر ساعتك شامل مكافأة الاستقرار</small><b>${r1(ftAv(me) + FT.hz)}<i>ج</i></b><div><span>سعر مركزك<em>${me.base}</em></span><span>بونص الأوردرات<em><bdi dir="ltr">${me.net > 0 ? "+" : ""}${r1(ftAv(me) - me.base)}</bdi></em></span><span class="o">مكافأة الاستقرار<em><bdi dir="ltr">+${FT.hz}</bdi></em></span></div><p>بتقبض منهم ${r1(ftAv(me))} كل 15 يوم، و${FT.hz} في ${mo}</p></div>
    <div class="fth"><b>كمّل معانا لحد ${dy} وتستلم مكافأة الاستقرار كلها</b><small>المكافأة ماتتصرفش لو سيبت الشغل قبلها، ولو بيوم</small></div>` : '<p class="muted" style="text-align:center;margin:6px 0">لسه ماشتغلتش في الفترة دي. متوسط سعر ساعتك هيظهر بعد أول شيفت</p>'}
    <div class="ftr"><div class="g"><b><bdi dir="ltr">+${FT.each}</bdi></b>أوردر في ميعاده</div><div><b>0</b>تأخير لحد ${FT.late} د</div><div class="r"><b><bdi dir="ltr">−${FT.each}</bdi></b>أكتر من ${FT.late} د</div></div>
    <table class="p2t p2n"><tr style="line-height:1.45"><th>المندوب</th><th>النقط</th><th>الساعات</th><th>نقطة في<br>الساعة</th><th>بونص<br>الأوردرات</th><th>سعر الساعة<br>بالمكافآت</th></tr>${L2.map((r) => {
    var _a2;
    return `<tr class="${r.uid === uid ? "me" : ""}"><td><b>${esc(r.name)}</b></td><td>${(_a2 = r.pts) != null ? _a2 : "—"}</td><td>${r1(r.h)}</td><td><b>${r.h > 0 && r.pts != null ? r1(r.pts / r.h) : "—"}</b></td><td style="font-weight:800${r.net > 0 ? ";color:#149a4c" : ""}">${ftSg(r.net)}</td><td><b class="p2h">${r1(ftAv(r) + FT.hz)}</b></td></tr>`;
  }).join("")}</table>
    ${(tl == null ? void 0 : tl.length) ? `<details class="p2d" ${ftBoard.o ? "open" : ""}><summary>🛵 طلعاتي (${tl.length})</summary>${ftTl(tl)}</details>` : ""}
    <div class="ftn"><b>البونص ده زيادة فوق مرتبك</b>التأخير أكتر من ${FT.late} دقايق بيقلل البونص، وسعر ساعتك مابيتلمسش. القاعدة واحدة على الكل، ومفيهاش مراجعة</div>`;
}
function ftDue(l, arr) {
  l = l.filter((o) => !o.voided && o.status !== "canceled");
  if (!l.length) return null;
  const u = [...new Map(l.map((o) => [o.phone || o.id, o])).values()], dep = Math.min(...l.map((o) => o.tDep || o.tOut)), pr = Math.min(...l.map((o) => o.tOut - (o.printWait > 0 ? o.printWait * 6e4 : 0))), st = trSt(Math.min(dep, Math.max(arr || 0, pr)), dep, l);
  const exp = tripExpected(u, dep) + PAY2.prep + PAY2.more * (u.length - 1) + u.reduce((x, o) => x + (PAY2.zAdj[o.zone] || 0), 0) / u.length;
  return { st, due: Math.ceil((st + (Math.round(exp) + FT.ease[Math.min(4, u.length)]) * 6e4) / 6e4) * 6e4, n: u.filter((o) => !/لاين$/.test(o.zone)).length };
}
const hdGo = (d, l, now = Date.now()) => {
  if (!d) return "";
  const m = d.due / 6e4 - Math.floor(now / 6e4), lt = -m, pc = Math.max(0, Math.min(100, (now - d.st) / (d.due - d.st) * 100)), v = l.filter((o) => !o.voided && o.status !== "canceled"), c = v.reduce((a, o) => a + hzCash(o), 0), c2 = v.reduce((a, o) => a + hdPr2(hzCash(o)), 0), n = v.length, on = n === 1 ? "الأوردر" : n === 2 ? "الأوردرين" : `${n} أوردرات`, aft = lt > HDL.late && d.st >= HDL.from;
  return `<div class="ftg ${m >= 0 ? "" : "mid"}"><small>ارجع قبل</small><b>${fmtT(d.due)}</b><em>${aft ? `سعر ${on} ${c2} ج` : `وخد ${c} ج على ${on}`}</em><div class="br"><i style="width:${pc}%"></i></div><small>${m >= 0 ? `فاضل ${m} دقيقة` : aft ? `بعد الميعاد بأكتر من ${HDL.late} دقايق` : "الحق، لسه السعر كامل"}</small></div>`;
};
const ftGo = (d, now = Date.now()) => {
  if (!d) return "";
  const m = d.due / 6e4 - Math.floor(now / 6e4), lt = -m, pc = Math.max(0, Math.min(100, (now - d.st) / (d.due - d.st) * 100)), on = d.n === 1 ? "الأوردر" : d.n === 2 ? "الأوردرين" : `${d.n} أوردرات`;
  return `<div class="ftg ${m >= 0 ? "" : lt > FT.late ? "bad" : "mid"}"><small>ارجع قبل</small><b>${fmtT(d.due)}</b>${!d.n ? "<em>الأوفلاين مالوش بونص</em>" : m >= 0 ? `<em>وخد ${d.n * FT.each} ج على ${on}</em>` : lt > FT.late ? `<em>متأخر ${lt} دقيقة</em>` : `<em>متأخر ${lt} د، الحق قبل ما تخصم من البونص</em>`}<div class="br"><i style="width:${pc}%"></i></div>${m >= 0 ? `<small>فاضل ${m} دقيقة</small>` : ""}</div>`;
};
const zVal = (o, z, p) => o.branch === "الحدايق" && pay2On(o.period, "الحدايق") ? `${zoneCash(z)} ج` : `${p != null ? p : "?"} نقطة`;
const v2Row = (r) => {
  var _a2, _b2, _c, _d;
  return !r.v2 && r.low ? { low: true, rate: r.rate } : r.v2 ? { v2: r.v2, rate: r.rate, ...r.v2 === "h" ? { zc: r.zc, fa: r.floorAdd } : { k1: (_a2 = r.k1) != null ? _a2 : null, k2: (_b2 = r.k2) != null ? _b2 : null, p1: (_c = r.p1) != null ? _c : null, p2: (_d = r.p2) != null ? _d : null, gain: r.gain == null ? null : r1(r.gain), tn: r.tn, low: !!r.low } } : {};
};
const gTxt = (g) => g == null ? "—" : Math.abs(g) < 0.05 ? "في وقته" : g > 0 ? `أسرع ${r1(g)} د` : `أبطأ ${r1(-g)} د`;
function board2(rows, uid, tl) {
  const me = rows.find((r) => r.uid === uid), h = rows[0].v2 === "h", nm = (r) => `<b>${esc(r.name)}</b>`;
  if (h) return `${me ? `<div class="p2me"><div class="p2r"><small>متوسط ساعتك</small><b>${r1(me.rate)}<i>ج</i></b></div><div class="p2c"><span>ساعة ثابتة<b>${PAY2.base}</b></span><span>فلوس المناطق<b>${money(me.zc)}</b></span></div></div>` : `<div class="p2me"><div class="p2r"><small>سعر ساعتك</small><b>${PAY2.base}<i>ج</i></b></div><div class="p2c"><span>فوقهم فلوس كل أوردر<b>+</b></span><span>أقل متوسط ليك<b>${PAY2.floor}</b></span></div></div><p class="muted" style="text-align:center;margin:6px 0">لسه ماشتغلتش في الفترة دي. متوسط ساعتك هيظهر بعد أول شيفت</p>`}
    <table class="p2t"><tr><th>المندوب</th><th>ساعات</th><th>أوردرات</th><th>المناطق</th><th>المتوسط</th></tr>${rows.map((r) => `<tr class="${r.uid === uid ? "me" : ""}"><td>${nm(r)}</td><td>${r1(r.hours)}</td><td>${r.orders}</td><td>${money(r.zc)}</td><td><b>${r1(r.rate)}</b></td></tr>`).join("")}</table>
    <table class="p2t hdp"><tr><th>المنطقة</th><th>في ميعادك</th><th>بعد ميعادك بأكتر من ${HDL.late} دقايق</th></tr>${[...PAY2.zones.map(([c, l]) => [c, l.join(" ")]), [PAY2.far, "الاستثماري والمساكن"], [PAY2.oct, "أكتوبر"]].map(([c, t]) => `<tr><td><b>${t}</b></td><td class="hg">${c} ج</td><td>${hdPr2(c)} ج</td></tr>`).join("")}</table>
    ${(tl == null ? void 0 : tl.length) ? `<details class="p2d" ${ftBoard.o ? "open" : ""}><summary>🛵 طلعاتي (${tl.length})</summary>${hdTl(tl)}</details>` : ""}`;
  const pl = (k, p) => k ? `<span class="p2k k${Math.min(k, 4)}">${k}</span> <b>${p}</b>` : "";
  return `${me ? `<div class="p2me"><div class="p2r"><small>سعر ساعتك دلوقتي</small><b>${me.rate}<i>ج</i></b></div>${me.low ? `<div class="p2c"><span>لسه بره الترتيب<b>${r1(me.hours)} س</b></span></div>` : `<div class="p2c"><span>النقط · مركز ${me.k1}<b>${me.p1}</b></span><span>السرعة · مركز ${me.k2}<b>${me.p2}</b></span></div>`}</div>` : ""}
    <table class="p2t"><tr><th>المندوب</th><th>النقط</th><th>سرعة الطلعة</th><th>الساعة</th></tr>${rows.map((r) => `<tr class="${r.uid === uid ? "me" : ""}"><td>${nm(r)}</td><td>${pl(r.k1, r.p1)}<small>${r2(r.score)} نقطة/س</small></td><td>${pl(r.k2, r.p2)}<small class="${r.gain > 0 ? "gd" : ""}">${r.gain == null ? "لسه" : gTxt(r.gain)}</small></td><td><b class="p2h">${r.rate}</b></td></tr>`).join("")}</table>
    <div class="p2z">${PAY2.r.map((v, i) => `<span><b>${v} ج</b>${i === 5 ? "السادس وبعده" : "مركز " + (i + 1)}</span>`).join("")}</div><p class="muted" style="margin:4px 0 0;font-size:12px">كل مسابقة ليها نفس الأسعار، وسعر ساعتك مجموعهم · شامل حافز الـ 6 شهور</p>`;
}
function hdCard(rep) {
  const L2 = rep.filter((r) => r.hours > 0), S = (f) => L2.reduce((a, r) => a + (f(r) || 0), 0);
  return `<div class="card ftc hdc"><h3>🛵 مرتب الحدايق الجديد</h3>
    <div class="ftt"><div><small>إجمالي المرتبات</small><b>${money(S((r) => r.salary))} ج</b></div><div><small>الساعات × ${PAY2.base}</small><b>${money(S((r) => r.hours * PAY2.base))} ج</b></div><div><small>فلوس المناطق</small><b>${money(S((r) => r.zc))} ج</b></div></div>
    ${L2.length ? `<table class="p2t"><tr><th>المندوب</th><th>ساعات</th><th>أوردرات</th><th>المناطق</th><th>المتوسط</th><th>المرتب</th></tr>${L2.map((r) => `<tr data-hd="${r.uid}"><td><b>${esc(r.name)}</b></td><td>${r1(r.hours)}</td><td>${r.orders}</td><td class="gd">${money(r.zc)}</td><td><b>${r1(r.rate)}</b></td><td><b>${money(r.salary)}</b>${r.floorAdd ? `<small style="display:block;color:#b35400">منهم ${r.floorAdd} ضمان</small>` : ""}</td></tr>`).join("")}</table>` : '<p class="muted">لسه مفيش ساعات في الفترة دي</p>'}
    <p class="muted" style="margin:6px 0 0;font-size:12.5px">المتوسط مايقلش عن ${PAY2.floor} ج. دوس على المندوب تشوف أوردراته وشاشته</p></div>`;
}
const hdOrders = (r, ol) => {
  const g = {};
  ol.filter((o) => o.uid === r.uid && !o.voided && o.status !== "out" && o.status !== "canceled").forEach((o) => {
    var _a2;
    const k = o.zone + "|" + hdPay(o, r.lts) + "|" + (hzWait(o) ? 1 : ((_a2 = r.lts) == null ? void 0 : _a2.has(o.tRet)) ? 2 : 0);
    g[k] = (g[k] || 0) + 1;
  });
  return `<h3>🛵 ${esc(r.name)}: ${money(r.zc)} ج من المناطق</h3>${Object.entries(g).map(([k, n]) => {
    const [z, c, w] = k.split("|");
    return { z, c: +c, w: +w, n };
  }).sort((a, b) => b.c * b.n - a.c * a.n).map((x) => `<div class="ftl ${x.w ? "" : "g"}"><b>${x.c * x.n}</b><span>${esc(x.z)}<small>${x.n} × ${x.c} ج${x.w === 1 ? " · مستني موافقتك" : x.w === 2 ? ` · بعد الميعاد بأكتر من ${HDL.late} دقايق` : ""}</small></span></div>`).join("") || '<p class="muted">لسه مفيش أوردرات</p>'}<div style="height:12px"></div><h3>👁️ شاشته زي ما بيشوفها</h3>`;
};
const tripRow = (t, ap, me) => `<div class="p2l ${t.gain == null ? "off" : t.gain < 0 ? "bad" : "good"}"><b>${t.gain == null ? "—" : (t.gain > 0 ? "+" : t.gain < 0 ? "−" : "") + r1(Math.abs(t.gain))}</b><span>${esc(t.z)}<small>${fmtD(t.st)} · ${fmtT(t.st)} لـ ${fmtT(t.ret)} · ${t.act} د، المفروض ${t.exp} د${t.why ? ` · ${T_WHY[t.why] || ""}` : ""}</small></span>${me && (t.gain == null || t.gain < 0 || t.why === "zf") ? ap ? `<i>${ap.status === "ok" ? "✅ اتقبل" : ap.status === "no" ? "❌ اترفض" : "⏳ مستني"}</i>` : `<button class="sm" data-trap="${t.id}">طلب إعادة نظر</button>` : ""}</div>`;
function computeReport(users, orders, shifts, adj, rates, bio = {}, speed = {}, v2 = null) {
  if (v2 && pay2On(v2.P, v2.br)) speed = {};
  const LG = computeLegs(orders), okT2 = new Set(adj.filter((x) => x.kind === "trip").map((x) => x.trip));
  const rows = users.filter((u) => u.role === "rider").map((u) => {
    const myO = orders.filter((o) => o.uid === u.id);
    const done = myO.filter((o) => !o.voided && o.status !== "out" && o.status !== "canceled");
    const sp = speed[u.id] || { plus: 0, minus: 0 }, basePts = done.reduce((s, o) => {
      const n = v2 && pay2On(v2.P, v2.br) && v2.br === "فيصل" && !okT2.has(o.uid + "_" + o.tRet) ? zBad(o) : null;
      return s + (n ? Math.min(+o.pts || 0, zPts(n)) : +o.pts || 0);
    }, 0), pts = Math.max(0, basePts + sp.plus - sp.minus);
    const sh = hoursOf(shifts.filter((s) => s.uid === u.id));
    const ad = adj.filter((a) => a.uid === u.id).reduce((s, a) => s + (+a.hours || 0), 0);
    const appH = Math.max(0, sh + ad), hasBio = bio[u.id] != null, hours = hasBio ? Math.max(0, +bio[u.id] + ad) : appH;
    const dl = done.map((o) => {
      var _a2;
      return (_a2 = LG[o.id]) == null ? void 0 : _a2.del;
    }).filter((x) => x != null);
    const lateL = done.map((o) => LG[o.id]).filter((x) => x && (x.delLate || x.retLate));
    const arrO = done.filter((o) => {
      var _a2, _b2;
      return o.tRet && ((_a2 = LG[o.id]) == null ? void 0 : _a2.del) != null && ((_b2 = LG[o.id]) == null ? void 0 : _b2.delExp) != null;
    }), arrL = arrO.map((o) => LG[o.id]), arrM = Math.round(arrL.reduce((s, x) => s + (legBad(x.del, x.delExp) ? 0 : x.delExp - x.del) + (x.ret != null && x.retExp != null && !legBad(x.ret, x.retExp) ? x.retExp - x.ret : 0), 0));
    return { arrM, arrN: arrL.filter((x) => x.ret != null).length, arrH: hours >= 0.25 ? arrM / hours : 0, spPlus: sp.plus, spMinus: sp.minus, basePts, uid: u.id, name: u.name, branch: u.branch, active: u.active, orders: done.length, voided: myO.filter(vioOn).length, pts, shiftH: sh, adjH: ad, hours, appH, hasBio, score: hours >= 0.25 ? pts / hours : 0, avgDel: dl.length ? Math.round(dl.reduce((a, b) => a + b, 0) / dl.length) : null, lateN: lateL.length, lateMin: lateL.reduce((s, x) => s + (x.delLate || 0) + (x.retLate || 0), 0), flags: done.filter((o) => {
      var _a2;
      return (_a2 = zoneCheck(o)) == null ? void 0 : _a2.flag;
    }).length };
  }).filter((r) => r.active || r.orders || r.hours);
  if (v2 && pay2On(v2.P, v2.br)) return pay2(rows, orders, shifts, v2.br, v2.P, adj);
  if (FAISAL === "old40" && v2 && v2.br === "فيصل" && v2.P >= PAY2_FROM) {
    const T = trips2(orders, shifts, adj);
    rows.forEach((r) => {
      r.tl = T[r.uid] || [];
      const t = r.tl.filter((x) => x.gain != null);
      r.gain = t.length ? t.reduce((x, y) => x + y.gain, 0) / t.length : null;
    });
  }
  const ranked = rows.filter((r) => r.hours > 0).sort((a, b) => b.score - a.score);
  if (FAISAL === "old40" && (v2 == null ? void 0 : v2.br) === "فيصل" && v2.P >= PAY2_FROM) {
    const need = PAY2.minH * perPart(v2.P), lo = ranked.filter((r) => r.hours < need);
    lo.forEach((r) => {
      ranked.splice(ranked.indexOf(r), 1);
      rows.splice(rows.indexOf(r), 1);
      r.low = true;
      r.rank = null;
      r.rate = PAY2.low;
      r.salary = Math.round(r.hours * PAY2.low);
    });
    rows.push(...lo.map((r) => Object.assign(r, { _lo: 1 })));
  }
  ranked.forEach((r, i) => {
    var _a2;
    r.rank = i > 0 && r2(r.score) === r2(ranked[i - 1].score) ? ranked[i - 1].rank : i + 1;
    r.rate = (_a2 = rates[Math.min(r.rank, rates.length) - 1]) != null ? _a2 : 0;
    r.salary = Math.round(r.hours * r.rate);
  });
  return [...ranked, ...rows.filter((r) => r._lo), ...rows.filter((r) => !(r.hours > 0)).map((r) => ({ ...r, rank: null, rate: 0, salary: 0 }))];
}
const realNow = Date.now.bind(Date);
let ckOff = 0, ckW = 0, ckP = 0;
async function ckSync() {
  try {
    const a = realNow(), r = await fetch("manifest.json?ck=" + a, { method: "HEAD", cache: "no-store" }), b = realNow(), d = Date.parse(r.headers.get("date") || "");
    if (!d || b - a > 8e3 || b < a) return;
    const off = d + (+r.headers.get("age") || 0) * 1e3 + 500 + (b - a) / 2 - b;
    ckOff = Math.abs(off) > 9e4 ? off : 0;
  } catch (e) {
  }
}
function ckStart() {
  if (ckW) return;
  Date.now = () => realNow() + ckOff;
  ckW = realNow();
  ckP = performance.now();
  ckSync();
  setInterval(ckSync, 10 * 6e4);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") ckSync();
  });
  setInterval(() => {
    const w = realNow(), q = performance.now();
    if (Math.abs(w - ckW - (q - ckP)) > 2e4) ckSync();
    ckW = w;
    ckP = q;
  }, 1e4);
}
function showRider() {
  if (FAISAL === "new") ckStart();
  const P = periodOf();
  app.innerHTML = `
  <header class="top rhdr"><div class="brand">${LOGO()}<div><b>${esc(ME.name)}</b><small>فرع ${esc(ME.branch || "")}</small></div></div><div class="hbtns"><button class="hchat" id="chatBtn">💬 كلّم الصيدلية <span class="badge" id="chatBadge" style="display:none"></span></button><button class="ghost sm" id="logout">خروج</button></div></header>
  <main class="wrap rhome">
    <div class="rtop"><div id="topAlert"></div></div>
    <button class="big green" id="newOrder">📷 صوّر ريسيت أوردر جديد</button>
    <button class="big" id="depBtn" style="display:none;background:#d64545;color:#fff">🛵 خرجت</button>
    <button class="big navy" id="back" style="display:none">🏠 رجعت الصيدلية</button>
    <section class="card shift" id="shiftBox"></section>
    <input type="file" accept="image/*" capture="environment" id="cam" hidden>
    <section id="depBox"></section>
    <div id="tripBox"></div><div id="ftBox"></div>
    <section id="outBox"></section>
    <section id="retBox"></section>
    <section class="card" id="qBox"></section>
    <section class="card" id="cashBox"></section>
    <section class="card" style="border:2px solid #f5b800"><h3 style="display:flex;justify-content:space-between;align-items:center">${ME.branch === "الحدايق" || ftOn(periodOf(), ME.branch) ? "💰 مرتبي" : "🏆 الترتيب"} <span id="boardLive" class="muted" style="font-size:12px"></span></h3><div id="boardBox" class="tblwrap"></div></section>
    <section class="card"><h3>فترتي (${periodLabel(P)})</h3><div id="sumBox"></div></section>
    <details class="card"><summary><b>📋 جدول نقط المناطق</b></summary><div id="zonesTbl" style="margin-top:10px"></div></details>
  </main>
  <main class="wrap" id="rVio" style="display:none"><div id="rVioB2"></div></main>
  <main class="wrap" id="rAcc" style="display:none"><h2 style="margin:4px 0 10px">💰 حسابي <small class="muted" style="font-size:13px">من آخر تقفيل</small></h2><div id="rAccB"></div></main>
  <main class="wrap" id="rTrf" style="display:none"><div class="card"><h3>💸 صورة تحويل من العميل</h3><p class="muted" style="margin:0 0 8px">لو العميل حوّل انستاباي وبعتلك صورة التحويل، صوّرها أو اختارها من المعرض — البرنامج بيقرا المبلغ ويربطه بالأوردر، والدكتور بيأكّد.</p>
    <button class="big green" id="rTrBtn">🖼️ ضيف صورة تحويل</button><input id="rTrQ" inputmode="decimal" placeholder="🔍 دوّر بالمبلغ" style="margin-top:8px"><input id="rTrI" type="file" accept="image/*" style="display:none"><p id="rTrSt" class="muted" style="margin:6px 0 0"></p></div><div id="rTrL"></div></main>
  <main class="wrap" id="rGal" style="display:none"><div class="card"><div class="row"><input type="date" id="rgd" style="padding:6px 8px"><input id="rgq" inputmode="decimal" placeholder="🔍 دوّر بالمبلغ"><span class="muted" id="rgc" style="align-self:center"></span></div></div><div id="rgList"></div></main>
  <nav class="tabs"><button data-rv="home" class="on"><i>🛵</i>الرئيسية</button><button data-rv="acc"><i>💰</i>حسابي</button><button data-rv="trf"><i>💸</i>التحويلات</button><button data-rv="gal"><i>🧾</i>كل الصور</button><button data-rv="vio"><i>⛔<span class="badge" id="rVioB" style="display:none"></span></i>مخالفاتي</button></nav>`;
  {
    const mainEl = app.querySelector("main.wrap:not(#rGal):not(#rAcc):not(#rTrf):not(#rVio)");
    let gd = workDay();
    let galC = null;
    const drawGal = async (useCache) => {
      const t0 = +/* @__PURE__ */ new Date(gd + "T05:00"), t1 = t0 + 864e5;
      if (!useCache || !galC) {
        $("#rgList").innerHTML = '<p class="muted" style="text-align:center">بيحمّل…</p>';
        galC = (await B.query("orders", [["uid", "==", ME.uid], ["period", "==", periodOf(t0)]]).catch(() => [])).filter((o) => o.tOut >= t0 && o.tOut < t1);
      }
      const l = galC.filter((o) => amtMatch(o, toEn($("#rgq").value).trim()));
      $("#rgc").textContent = `${l.length} ريسيت`;
      $("#rgList").innerHTML = galleryHTML(l);
      fillThumbs($("#rgList"));
      $$("[data-rc]", $("#rgList")).forEach((t) => t.onclick = () => {
        const o = l.find((x) => x.id === t.dataset.rc);
        if (!o) return;
        const m = receiptModal(o, false);
        if (m && !o.settled && !o.voided && o.status !== "canceled") {
          const box = document.createElement("div");
          box.style.marginTop = "10px";
          box.innerHTML = (o.payReq ? `<p class="muted">⏳ طلب تغيير الدفع لـ ${esc(o.payReq)} مستني الدكتور</p>` : "") + '<button class="big navy" style="box-shadow:none">💳 تغيير طريقة الدفع</button>';
          (m.querySelector(".sheet") || m).appendChild(box);
          const bt = box.querySelector("button");
          if (bt) bt.onclick = () => {
            m.remove();
            payChangeModal(o, (meth, cust) => {
              fire(B.set("orders", o.id, { payReq: meth, payReqCust: cust || "" }, true));
              o.payReq = meth;
              const text = meth === "كاش" ? `💵 طريقة الدفع اتكتبت غلط — الأوردر كاش (${o.zone} · ${money(o.amount)} ج)` : meth === "خالص" ? `✅ طريقة الدفع اتكتبت غلط — الأوردر خالص (${cust}) · ${o.zone}` : meth === PAIDK ? `✅ طريقة الدفع اتكتبت غلط — الأوردر خالص، العميل دافع قبل كده (${o.zone} · ${money(o.amount - (o.ret || 0))} ج). أكّدوا` : `💳 طريقة الدفع اتكتبت غلط — العميل دفع ${meth} (${o.zone} · ${money(o.amount - (o.ret || 0))} ج). أكّدوا`;
              fire(B.add("messages", { uid: ME.uid, riderName: ME.name, branch: ME.branch || "", day: workDay(), ts: Date.now(), from: "rider", by: ME.name, action: "transfer", text, orderId: o.id, orderZone: o.zone, orderAmount: +o.amount || 0, orderTime: o.tOut, orderPhone: o.phone || "", readStaff: false, readRider: true }));
              notifyStaff(ME.branch || "", `💬 ${ME.name} — ${o.zone}`, text);
              toast("اتبعت للدكتور ✅");
            });
          };
        }
      });
    };
    $("#rgd").value = gd;
    $("#rgd").onchange = (e) => {
      gd = e.target.value;
      drawGal();
    };
    $("#rgq").oninput = () => drawGal(true);
    $$("[data-rv]").forEach((b) => b.onclick = () => {
      $$("[data-rv]").forEach((x) => x.classList.toggle("on", x === b));
      const g = b.dataset.rv === "gal";
      const v = b.dataset.rv;
      mainEl.style.display = v === "home" ? "" : "none";
      $("#rGal").style.display = v === "gal" ? "" : "none";
      $("#rAcc").style.display = v === "acc" ? "" : "none";
      $("#rTrf").style.display = v === "trf" ? "" : "none";
      $("#rVio").style.display = v === "vio" ? "" : "none";
      if (v === "trf") drawRTr();
      if (v === "vio") drawRVio();
      if (v === "gal") drawGal();
      if (v === "acc") drawAcc();
      window.scrollTo(0, 0);
    });
  }
  $("#logout").onclick = async () => {
    if (openShift && !confirm("الشيفت لسه مفتوح. تخرج من غير ما تقفله؟")) return;
    await B.signOut();
  };
  let shStarting = false, openAll = [], openShift = null, outs = [], dels = [], pOrders = [], pShifts = [], pAdj = [], board = null, mine = [], hands = [], queue = [];
  const setQ = (state, since, extra = {}) => fire(B.set("queue", ME.uid, { uid: ME.uid, name: ME.name, branch: ME.branch || "", state, since: since || Date.now(), firstAt: 0, ...state === "out" ? {} : { dep: 0, exp: 0 }, ...extra }, true));
  const bLoc = () => {
    const b = BRANCH_LOC[ME.branch];
    return b ? { lat: b[0], lng: b[1] } : null;
  };
  const freshPos = () => new Promise((res) => {
    if (watchId !== null && lastPos && Date.now() - lastPosTs < 2e4 && (lastPos.acc || 0) < 150) return res(lastPos);
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition((p) => {
      lastPos = { lat: r6(p.coords.latitude), lng: r6(p.coords.longitude), acc: Math.round(p.coords.accuracy) };
      lastPosTs = Date.now();
      res(lastPos);
    }, () => res(null), { enableHighAccuracy: true, timeout: 12e3, maximumAge: 0 });
  });
  const atBranch = async () => {
    const b = bLoc();
    if (!b) return { ok: true };
    toast("📍 بيتأكد إنك في الصيدلية…");
    if (navigator.onLine === false) return { ok: false, net: true };
    const near = (p2) => dist(b, p2) <= GEOFENCE + Math.min(p2.acc || 0, 150);
    let p = await freshPos();
    if (p && near(p)) return { ok: true, d: dist(b, p) };
    toast("📍 ثواني، بيتأكد من مكانك…");
    const q = await posTry(near);
    if (q) {
      p = q;
      lastPos = q;
      lastPosTs = Date.now();
    }
    if (!p) return { ok: false, noLoc: true };
    const d = dist(b, p);
    return near(p) ? { ok: true, d } : { ok: false, d, acc: p.acc || 0 };
  };
  const posTry = (ok) => new Promise((res) => {
    if (!navigator.geolocation) return res(null);
    let best = null, id = null, tm = null;
    const end = (v) => {
      clearTimeout(tm);
      if (id !== null) navigator.geolocation.clearWatch(id);
      res(v);
    };
    tm = setTimeout(() => end(best), 2e4);
    id = navigator.geolocation.watchPosition((x) => {
      const p = { lat: r6(x.coords.latitude), lng: r6(x.coords.longitude), acc: Math.round(x.coords.accuracy) };
      if (ok(p)) return end(p);
      if (!best || p.acc < best.acc) best = p;
    }, (e) => {
      if (e.code === 1) end(null);
    }, { enableHighAccuracy: true, timeout: 2e4, maximumAge: 0 });
  });
  const sfGet = () => {
    try {
      return JSON.parse(localStorage.getItem("sf_" + ME.uid) || "[]").filter((x) => Date.now() - x.t < 3 * 864e5);
    } catch (e) {
      return [];
    }
  };
  const sfLog = (t, c) => {
    const l = [...sfGet(), { t, why: c.net ? "net" : c.noLoc ? "noloc" : "far", d: Math.round(c.d || 0), acc: Math.round(c.acc || 0) }].slice(-10);
    try {
      localStorage.setItem("sf_" + ME.uid, JSON.stringify(l));
    } catch (e) {
    }
    fire(B.set("live", ME.uid, { sf: l }, true));
  };
  const sfStart = (now) => {
    const l = sfGet().filter((x) => x.why === "far" && now - x.t < 30 * 6e4 && now > x.t && (x.d <= x.acc + GEOFENCE || (x.d - GEOFENCE) / (now - x.t) * 3600 > 90));
    return l.length ? Math.min(...l.map((x) => x.t)) : now;
  };
  let rTrs = [];
  sub(B.listen("transfers", [["uid", "==", ME.uid], ["day", "==", workDay()]], (l) => {
    rTrs = l.filter((t) => !t.hidden);
    drawRTr();
  }));
  function drawRTr() {
    var _a2;
    const el = $("#rTrL");
    if (!el || $("#rTrf").style.display === "none") return;
    const q = toEn(((_a2 = $("#rTrQ")) == null ? void 0 : _a2.value) || "").trim();
    const wd = workDay(), ol = mine.filter((o) => !o.voided && o.status !== "canceled" && trMethodOf(o) && amtMatch(o, q) && workDayOf(o.tOut) === wd).sort((a, b) => a.tOut - b.tOut);
    const has = (o) => rTrs.some((t) => t.orderId === o.id);
    el.innerHTML = `<div class="card"><h3>أوردرات الانستاباي (${ol.length})</h3>${ol.length ? ol.map((o) => `<div class="order" style="padding:6px 8px"><div class="info"><b>${esc(o.zone)}</b> · ${money((+o.amount || 0) - (+o.ret || 0))} ج <span class="muted">${fmtT(o.tOut)}</span></div>
      <div>${!o.payReq && o.pay === "transfer" ? `<span class="pill g">${String(o.transferBy || "").includes("🏦") ? "🏦 وصل البنك ✓" : "✅ الدكتور أكّد"}</span>` : has(o) ? '<span class="pill o">🖼️ الصورة اتبعتت — مستني الدكتور</span>' : '<span class="pill r">⏳ مستني التحويل</span>'}</div></div>`).join("") : '<p class="muted">مفيش أوردرات انستاباي مفتوحة</p>'}</div>
      ${rTrs.length ? `<div class="card"><h3>صور التحويل اللي بعتها النهارده (${rTrs.length})</h3>${rTrs.filter((t) => !q || [t.amount, ...ocrNums(t.ocr).split(",")].some((v) => v && String(+v).includes(q.replace(/[^\d.]/g, "")))).sort((a, b) => b.ts - a.ts).map((t) => `<div style="margin:6px 0"><img src="${t.img}" data-rtimg="${t.id}" style="width:44px;height:60px;object-fit:cover;border-radius:6px;vertical-align:middle;margin-inline-end:6px;cursor:zoom-in"><b>${t.amount ? money(t.amount) + " ج" : "❓ المبلغ مش واضح"}</b> · ${fmtT(t.ts)}${t.orderId && t.orderId !== "__none__" ? " · 🔗 اتربط بأوردر" : ""}</div>`).join("")}</div>` : ""}`;
    $$("[data-rtimg]", el).forEach((i) => i.onclick = () => modal(`<img src="${i.src}" style="width:100%">`));
  }
  $("#rTrBtn").onclick = () => $("#rTrI").click();
  $("#rTrQ").oninput = () => drawRTr();
  $("#rTrI").onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    const st = $("#rTrSt");
    st.textContent = "⏳ بيقرا المبلغ من الصورة…";
    let img = "";
    try {
      img = await compress(f);
    } catch (e2) {
      return toast("الصورة مش مظبوطة");
    }
    let text = "";
    try {
      text = await ocrImage(f);
    } catch (e2) {
    }
    const open = mine.filter((o) => !o.voided && o.status !== "canceled" && trMethodOf(o) && !(o.pay === "transfer" && !o.payReq) && !rTrs.some((t) => t.orderId === o.id));
    let amount = pickTransferAmount(text, open);
    if (!amount && !window.__ocrMock) {
      try {
        const r = await ocrBands(f, (t) => pickTransferAmount(t, open), (k) => st.textContent = `⏳ بيدوّر على المبلغ في الصورة… (${k})`);
        text += r.text;
        amount = r.amount;
      } catch (e2) {
      }
    }
    const near = (n) => open.filter((o) => Math.abs((+o.amount || 0) - (+o.ret || 0) - n) <= 1 || Math.abs((+o.amount || 0) - n) <= 1);
    let hit = amount ? near(amount)[0] : null;
    const save = (amt, oid) => {
      fire(B.add("transfers", { branch: ME.branch || "فيصل", day: workDay(), done: false, ts: Date.now(), amount: amt || 0, amountAuto: true, method: "انستاباي", img, ocr: text.slice(0, 1500), by: ME.name, uid: ME.uid, ...oid ? { orderId: oid } : {} }));
      st.innerHTML = amt ? `✓ اتبعتت — <b>${money(amt)} ج</b>${oid ? " واتربطت بالأوردر" : ""}` : "✓ اتبعتت — الدكتور هيكتب المبلغ";
      toast("صورة التحويل اتبعتت للدكتور ✅");
    };
    if (hit) return save(amount, hit.id);
    const m = modal(`<h3>💸 التحويل ده لأنهي أوردر؟</h3>${amount ? `<p>المبلغ اللي اتقرا: <b>${money(amount)} ج</b></p>` : '<p class="muted">مقدرتش أقرا المبلغ</p>'}
      <label>المبلغ</label><input id="rtA" type="number" inputmode="decimal" dir="ltr" value="${amount || ""}">
      ${open.map((o) => `<button class="big" style="margin:6px 0;background:#fff;border:2px solid var(--line);color:var(--navy);box-shadow:none" data-rto="${o.id}">${esc(o.zone)} · ${money((+o.amount || 0) - (+o.ret || 0))} ج · ${fmtT(o.tOut)}</button>`).join("")}
      <button class="big navy" data-rto="" style="margin-top:6px">ابعتها من غير ما أربطها</button>`);
    $$("[data-rto]", m).forEach((b) => b.onclick = () => {
      const a = parseFloat(toEn($("#rtA", m).value)) || 0;
      m.remove();
      save(a, b.dataset.rto);
    });
  };
  function drawTrip() {
    const el = $("#tripBox");
    if (!el) return;
    const mineAll = [...outs, ...dels], one = pay2On(periodOf(), ME.branch || "فيصل") && ((ME.branch || "فيصل") === "الحدايق" || ftOn(periodOf(), ME.branch)), at = one && mineAll.some((o) => !o.voided && o.status !== "canceled") ? 0 : backEta(ME.uid, mineAll);
    if (one && mineAll.length) {
      el.innerHTML = "";
      return;
    }
    const last = tripsOf((typeof pOrders !== "undefined" ? pOrders : []).filter((o) => o.uid === ME.uid && workDayOf(o.tOut) === workDay()))[0];
    let h = "";
    if (at) {
      const dep = Math.min(...mineAll.filter((o) => o.tDep && !o.tRet).map((o) => o.tDep)), sec = Math.round((at - Date.now()) / 1e3), late = sec < 0;
      h += `<div class="card" style="text-align:center;border:2px solid ${late ? "#d64545" : "#2e9e5b"};background:${late ? "#fde7e7" : "#eef9f1"}${late && sec < -600 ? ";animation:pulse 1s infinite" : ""}">
        <div class="muted">⏱️ الطلعة دي — خرجت ${fmtT(dep)} · المفروض ترجع الصيدلية ${fmtT(at)}</div>
        <div style="font-size:34px;font-weight:900;font-family:system-ui,sans-serif;color:${late ? "#d64545" : "#14663a"}">${late ? `متأخر ${Math.ceil(-sec / 60)} د` : `<span dir="ltr">${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}</span>`}</div>
        ${late && sec < -600 ? '<div style="color:#d64545;font-weight:800">🚨 عدّيت 10 دقايق — اتبعت تنبيه للإدارة</div>' : ""}</div>`;
    } else if (last) {
      const d = Math.round(last.diff);
      h += `<div class="card" style="padding:8px 12px;font-size:14px">🛵 آخر طلعة (${fmtT(last.dep)}): المفروض ${Math.round(last.exp)} د — عملتها في ${Math.round(last.act)} د ${d > 0 ? `<b style="color:#d64545">🔴 متأخر ${d} د</b>` : `<b style="color:#14663a">🟢 ${d < 0 ? `أسرع بـ ${-d} د` : "في معادها"}</b>`}</div>`;
    }
    el.innerHTML = h;
  }
  {
    const tt = setInterval(drawTrip, 1e3);
    sub(() => clearInterval(tt));
  }
  let rAccDay = "";
  function drawAcc() {
    var _a2;
    const el = $("#rAccB");
    if (!el || $("#rAcc").style.display === "none") return;
    const d0 = rAccDay;
    if (!d0) {
      el.innerHTML = dayPickHTML("rAccDay", "") + accountHTML(mine, hands, false);
      fillThumbs(el);
    } else {
      if (((_a2 = $("#rAccDay")) == null ? void 0 : _a2.value) === d0 && $("#rAccDayB")) return;
      el.innerHTML = dayPickHTML("rAccDay", d0) + '<div id="rAccDayB"><p class="muted">بيحمّل…</p></div>';
      dayAccData(d0, [], ME.uid).then((x) => {
        const b = $("#rAccDayB");
        if (b && rAccDay === d0) {
          b.innerHTML = accountHTML(x.orders, x.hands, false);
          fillThumbs(b);
        }
      });
    }
    const i = $("#rAccDay");
    if (i) i.onchange = () => {
      rAccDay = i.value;
      drawAcc();
    };
    const c = $("[data-dpclr]", el);
    if (c) c.onclick = () => {
      rAccDay = "";
      drawAcc();
    };
  }
  const drawCash = () => {
    drawAcc();
    drawRTr();
    const l = mine.filter((o) => !o.voided), done = l.filter((o) => o.status !== "out"), pend = l.filter((o) => o.status === "out" && isCash(o));
    const cash = sumDue(done.filter(isCash)), ret = sumOf(done.filter(isCash), "ret"), handed = sumOf(hands.filter((h) => h.confirmed !== "no"), "amount");
    $("#cashBox").innerHTML = `<h3>💵 الفلوس اللي معايا</h3><div class="stats"><div><b>${money(cash)}</b><span>كاش اتحصّل</span></div><div><b>${money(ret)}</b><span>مرتجع</span></div><div><b>${money(handed)}</b><span>سلّمته للدكتور</span></div><div><b style="color:var(--orink)">${money(cash - ret - handed)}</b><span>لسه معايا</span></div></div>
    ${hands.length ? `<div style="margin-top:8px">${hands.sort((a, b) => a.ts - b.ts).map((h) => `<div class="muted">💵 سلّمت ${money(h.amount)} ج الساعة ${fmtT(h.ts)} — ${h.confirmed === "ok" ? `<span class="okt">✓ ${esc(h.confirmedBy || "")} أكّد</span>` : h.confirmed === "no" ? `<span class="late">⚠️ ${esc(h.confirmedBy || "")}: ${esc(h.note || "مش مظبوط")} — المبلغ رجع عليك</span>` : "مستني تأكيد الدكتور"}</div>`).join("")}</div>` : ""}
    ${cash - ret - handed > 0 ? `<button class="navy" style="width:100%;margin-top:10px" id="handBtn">💵 سلّمت فلوس للدكتور</button>` : ""}${pend.length ? `<p class="muted">+ ${money(pend.reduce((x, o) => x + netAmt(o), 0))} ج لسه هتتحصّل من ${pend.length} أوردر</p>` : ""}
    ${(() => {
      const rt = l.filter((o) => o.status === "returned").sort((a, b) => b.tOut - a.tOut);
      return rt.length ? `<details style="margin-top:10px"><summary style="list-style:none;cursor:pointer;background:#d64545;color:#fff;font-weight:900;font-size:16px;text-align:center;padding:12px;border-radius:12px;box-shadow:0 3px 8px #d6454555">⚠️ فيه خطأ في أوردر رجعت منه؟ دوس هنا</summary>${rt.map((o) => `<div class="order" data-iss="${o.id}" style="cursor:pointer"><div class="info"><b>${esc(o.zone)}</b> · ${money(o.amount)} ج <span class="muted">${fmtT(o.tOut)}</span>${issTag(o)}</div><span class="pill" style="color:#b42318">⚠️ بلّغ</span></div>`).join("")}</details>` : "";
    })()}`;
  };
  const thumbs = {};
  const onHand = (e) => {
    if (e.target.id !== "handBtn") return;
    const l = mine.filter((o) => !o.voided && o.status !== "out"), left = sumDue(l.filter(isCash)) - sumOf(l.filter(isCash), "ret") - sumOf(hands.filter((h) => h.confirmed !== "no"), "amount");
    const v = prompt(`سلّمت للدكتور كام جنيه؟ (معاك ${money(left)} ج)`, r2(left));
    if (v === null) return;
    const n = parseFloat(toEn(v)) || 0;
    if (n <= 0) return toast("اكتب المبلغ");
    if (n > left + 0.5 && !confirm(`المبلغ ده أكتر من اللي معاك (${money(left)} ج). متأكد؟`)) return;
    fire(B.add("handovers", { uid: ME.uid, name: ME.name, branch: ME.branch || "", amount: n, ts: Date.now(), settled: false, confirmed: null }));
    toast(`اتسجّل: سلّمت ${money(n)} ج — مستني الدكتور يأكّد`);
  };
  document.addEventListener("click", onHand);
  sub(() => document.removeEventListener("click", onHand));
  const drawShift = () => {
    const [cls, txt] = GPS_TXT[gpsState];
    $("#shiftBox").innerHTML = openShift ? `<div><b>🟢 الشيفت شغال</b> <span class="muted">من ${fmtT(openShift.start)} · ${r1(shiftHours(openShift))} س</span><div class="muted shtx"><span class="dot ${cls}"></span>${txt}</div>${lastPos && lastPos.acc > 300 ? `<div class="late">⚠️ اللوكيشن مش دقيق (±${km(lastPos.acc)} كم) — شغّل الـ GPS والموقع الدقيق للمتصفح</div>` : ""}</div><button class="navy sm" id="endShift">إنهاء الشيفت</button>` : `<div><b>الشيفت مقفول</b><div class="muted">ابدأ الشيفت علشان الساعات تتحسب واللوكيشن يشتغل</div></div><button class="ok" id="startShift">▶ بدء الشيفت</button>`;
    const s = $("#startShift"), e = $("#endShift");
    if (s) s.onclick = startShift;
    if (e) e.onclick = () => {
      if (outs.length && !confirm(`لسه معاك ${outs.length} أوردر مش متسلّم. تقفل الشيفت؟`)) return;
      const now = Date.now();
      try {
        autoBack(now, "shift");
      } catch (e2) {
      }
      (openAll.length ? openAll : [openShift]).forEach((x) => fire(B.set("shifts", x.id, { end: now, open: false }, true)));
      fire(B.set("live", ME.uid, { onShift: false, ts: Date.now() }, true));
      setQ("off");
      stopTracking();
    };
  };
  onGps = drawShift;
  const startShift = async () => {
    try {
      if (window.Notification && Notification.permission === "default") Notification.requestPermission().then((p) => p === "granted" && registerPush(ME.branch));
      else registerPush(ME.branch);
    } catch (e) {
    }
    if (openShift || shStarting) return false;
    shStarting = true;
    const t0 = Date.now();
    setTimeout(() => shStarting = false, 45e3);
    const c = await atBranch(), free = !c.ok && !c.net && FREE_START.includes(ME.uid);
    if (!c.ok && !free) {
      shStarting = false;
      sfLog(t0, c);
      alert(c.net ? "📶 مفيش نت — شغّل النت واللوكيشن وجرّب تاني.\nالشيفت بيبدأ من الصيدلية بس." : c.noLoc ? "📍 اللوكيشن مقفول أو مش شغال — شغّل اللوكيشن (GPS) واسمح للتطبيق بيه، وجرّب تاني من الصيدلية." : `📍 انت بعيد عن فرع ${ME.branch} بحوالي ${km(c.d)} كم.
الشيفت بيبدأ من الصيدلية بس.`);
      return false;
    }
    const now = Date.now(), st = c.ok ? sfStart(now) : now;
    await B.add("shifts", { uid: ME.uid, name: ME.name, branch: ME.branch || "", start: st, ...st < now ? { start0: now } : {}, end: null, open: true, period: periodOf(), startLoc: lastPos || null, noLoc: !!c.noLoc, ...free ? { locFree: true } : {} });
    setQ(outs.some((o) => !o.tDep && !o.voided) ? "loading" : "ready", 0, { firstAt: Date.now() });
    startTracking();
    toast(c.noLoc ? "الشيفت بدأ — بس اللوكيشن مقفول! شغّله" : "الشيفت بدأ ✅");
    return true;
  };
  let myIss = [];
  const ISS_KINDS = ["💵 فلوس ناقصة/زيادة", "💊 صنف ناقص/غلط", "🙅 العميل رفض", "📍 عنوان/رقم غلط", "✏️ حاجة تانية"];
  const reportIssue = (o) => {
    const m = modal(`<h3>⚠️ خطأ في أوردر ${esc(o.zone)} · ${money(o.amount)} ج</h3><p class="muted">البلاغ بيروح للمدير بس 🔒</p>
      <div class="chips" id="ik">${ISS_KINDS.map((k2) => `<span class="chip" data-k="${k2}">${k2}</span>`).join("")}</div>
      <textarea id="inote" placeholder="ملاحظة (لو عاوز)" style="min-height:70px;margin-top:8px"></textarea>
      <button class="big navy" id="isend" style="margin-top:8px">ابعت البلاغ</button>`);
    let k = "";
    $$("[data-k]", m).forEach((c) => c.onclick = () => {
      k = c.dataset.k;
      $$("[data-k]", m).forEach((x) => x.classList.toggle("sel", x === c));
    });
    $("#isend", m).onclick = () => {
      const note = $("#inote", m).value.trim();
      if (!k && !note) return toast("اختار نوع الخطأ أو اكتب ملاحظة");
      const isD = { uid: ME.uid, name: ME.name, branch: ME.branch || "", orderId: o.id, zone: o.zone, amount: o.amount, phone: o.phone || "", kind: k, note, ts: Date.now(), day: workDay(), done: false };
      B.add("issues", isD).then((id) => qcCaseIssue({ id, ...isD, cust: o.cust })).catch((e) => {
        console.error(e);
        toast("حصل خطأ في الحفظ");
      });
      m.remove();
      toast("اتبعت للمدير ✅");
    };
  };
  const issTag = (o) => myIss.some((i) => i.orderId === o.id) ? `<div class="late" style="font-size:12px">⚠️ اتبلّغ للمدير</div>` : "";
  const onIss = (e) => {
    const b = e.target.closest("[data-iss]");
    if (!b) return;
    const id = b.dataset.iss;
    const o = [...outs, ...dels, ...mine].find((x) => x.id === id);
    if (o) reportIssue(o);
  };
  document.addEventListener("click", onIss);
  sub(() => document.removeEventListener("click", onIss));
  const retBtn = (o) => `<button class="ocret" data-ret="${o.id}">↩︎ مرتجع</button>`;
  const orderCard = (o, btn, seqNo = 0, more = "") => {
    var _a2;
    const ll = o.status === "out" ? liveLeg(o, [...outs, ...dels]) : null;
    return `<div class="order oc" data-id="${o.id}"><img class="th" data-th="${o.id}" data-iss="${o.id}" alt="">
    <div class="info"><div class="oc1">${seqNo ? `<span class="ocn">${seqNo}</span>` : ""}<b class="zn">${esc(o.zone)}</b><span class="pill o">${o.pts}ن</span><span class="amt">${money(o.amount)} ج</span>${payPill(o)}</div>
    ${+o.dep > 0 ? `<div style="font-weight:800;font-size:13px;color:${o.depOk === false ? "var(--bad)" : "#a35200"}">${o.depOk === false ? `✗ الديبوزيت ما اتدفعش — حصّل ${money(Math.max(0, o.amount - (+o.ret || 0)))} ج` : `💰 ديبوزيت ${money(o.dep)} (${esc(o.depBy || "")}) — حصّل ${money(netAmt(o))} ج بس`}</div>` : ""}
    ${+o.ret > 0 ? `<div style="font-weight:800;font-size:13px;color:#b42318">↩︎ مرتجع ${money(o.ret)} ج${o.pay === "cash" ? ` — ${(+o.amount || 0) >= +o.ret ? `حصّل ${money(netAmt(o))} ج` : `ادفع للعميل ${money(+o.ret - (+o.amount || 0))} ج`}` : ""}</div>` : ""}
    <div class="oc2">${o.phone ? telLink(o.phone) + " · " : ""}${o.status === "out" ? o.tDep ? `خرج ${fmtT(o.tDep)}` : `صوّر ${fmtT(o.tOut)}` : `اتسلّم ${fmtT(o.tDel)}`}${ll ? ll.waiting ? "" : ll.late ? ` · <span class="late">⏰ متأخر ${ll.late} د</span>` : ` · <span class="okt">~${ll.left} د</span>` : ""}</div>
    ${issTag(o)}${o.zoneReq ? `<div class="pill o">⏳ طلب تغيير لـ ${esc(o.zoneReq)} — مستني د. خالد</div>` : ""}
    <div class="oc3">${o.status === "out" && ((_a2 = o.custLoc) == null ? void 0 : _a2.lat) ? `<a class="ocmap" target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=${o.custLoc.lat},${o.custLoc.lng}&travelmode=driving">🗺️ الطريق</a>` : ""}${btn.split('<button class="ocret"')[0]}<span class="ocg">${btn.includes('<button class="ocret"') ? '<button class="ocret"' + btn.split('<button class="ocret"')[1] : ""}<details class="ocm"><summary>⋯</summary><div class="ocmb">${more}<button class="sm" data-iss="${o.id}" style="background:#fff;border:1px solid #e5a3a3;color:#b42318">⚠️ خطأ في الأوردر</button></div></details></span></div></div></div>`;
  };
  const loadThumbs = () => $$("[data-th]").forEach(async (im) => {
    const id = im.dataset.th;
    if (!(id in thumbs)) {
      thumbs[id] = "";
      const p = await B.get("photos", id).catch(() => null);
      thumbs[id] = (p == null ? void 0 : p.data) || "";
    }
    im.src = thumbs[id] || "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  });
  const EX_K = "ex_" + ME.uid, EXP_K = "exP_" + ME.uid, EX_TO = (/* @__PURE__ */ new Date("2027-01-01T05:00")).getTime();
  let exP = null;
  try {
    exP = JSON.parse(localStorage.getItem(EXP_K) || "null");
  } catch (e) {
  }
  const exPut = (o) => {
    exP = o;
    try {
      o ? localStorage.setItem(EXP_K, JSON.stringify(o)) : localStorage.removeItem(EXP_K);
    } catch (e) {
    }
  };
  const exEnd = (sec) => {
    if (!exP) return;
    const e = [Math.round(exP.t / 1e3), sec, exP.d, exP.a];
    exPut(null);
    let l = [];
    try {
      l = JSON.parse(localStorage.getItem(EX_K) || "[]");
    } catch (e2) {
    }
    l = [...l, e].slice(-60);
    try {
      localStorage.setItem(EX_K, JSON.stringify(l));
    } catch (e2) {
    }
    fire(B.set("live", ME.uid, { ex: JSON.stringify(l) }, true));
  };
  const exStart = (t, auto) => {
    try {
      if (Date.now() > EX_TO) return;
      if (exP) exEnd(-1);
      const b = bLoc();
      exPut({ t, d: b && lastPos && Date.now() - lastPosTs < 6e4 ? Math.round(dist(b, lastPos)) : -1, a: auto ? 1 : 0, o: 0 });
    } catch (e) {
    }
  };
  const exHook = (pos) => {
    try {
      if (!exP) return;
      const now = Date.now();
      if (now - exP.t > 45 * 6e4) return exEnd(-1);
      const b = bLoc();
      if (!b || !pos || (pos.acc || 0) > 100) return;
      if (dist(b, pos) <= GEOFENCE + (pos.acc || 0)) {
        exP.o = 0;
        return;
      }
      if (!exP.o) {
        exP.o = now;
        return;
      }
      if (now - exP.o >= 8e3) exEnd(Math.max(0, Math.round((exP.o - exP.t) / 1e3)));
    } catch (e) {
    }
  };
  posHooks.push(exHook);
  sub(() => {
    posHooks = posHooks.filter((h) => h !== exHook);
  });
  let departing = false;
  const netBar = (on) => {
    let b = document.getElementById("depNet");
    if (!on) {
      b == null ? void 0 : b.remove();
      return;
    }
    if (b) return;
    b = document.createElement("div");
    b.id = "depNet";
    b.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:9500;background:#d32f2f;color:#fff;font-weight:800;text-align:center;padding:12px 10px;font-size:16px";
    b.textContent = "📡 خروجك لسه ماوصلش للصيدلية، افتح النت";
    document.body.appendChild(b);
  };
  sub(() => netBar(false));
  const depSend = async (l, t, auto, acks) => {
    var _a2;
    let ok = false;
    const done = () => {
      ok = true;
      netBar(false);
    };
    Promise.all(acks).then(done).catch(() => {
      netBar(false);
      ok = true;
    });
    const pid = (_a2 = window.FIREBASE_CONFIG) == null ? void 0 : _a2.projectId;
    if (!pid || !B.idToken) return;
    const base = `projects/${pid}/databases/(default)/documents/`, T = { integerValue: String(Math.round(t)) }, w = (path, fields) => ({ update: { name: base + path, fields }, updateMask: { fieldPaths: Object.keys(fields) }, currentDocument: { exists: true } });
    setTimeout(() => {
      if (!ok && document.body) netBar(true);
    }, 15e3);
    for (const wait of [0, 3e3, 6e3, 12e3, 2e4, 3e4, 6e4]) {
      if (wait) await new Promise((z) => setTimeout(z, wait));
      if (ok) return;
      try {
        const tok = await B.idToken();
        if (!tok || ok) return;
        let all = true;
        const go = (ws) => fetch(`https://firestore.googleapis.com/v1/projects/${pid}/databases/(default)/documents:commit`, { method: "POST", keepalive: true, headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ writes: ws }) });
        const rs = await Promise.all(l.map((o) => go([w("orders/" + o.id, { tDep: T, ...auto ? { depAuto: { booleanValue: true } } : {} })])));
        all = rs.every((r) => r.ok || r.status >= 400 && r.status < 500 && r.status !== 429 && r.status !== 404);
        if (!wait) l.filter((o) => o.track).forEach((o) => go([w("track/" + o.track, { status: { stringValue: "way" }, tDep: T })]).catch(() => {
        }));
        if (all) {
          if (rs.every((r) => r.ok)) done();
          return;
        }
      } catch (e) {
      }
    }
  };
  function departNow(auto, gap = 0, at = 0) {
    const wait = outs.filter((o) => !o.tDep && !o.voided);
    if (!wait.length || departing) return;
    departing = true;
    setTimeout(() => departing = false, 5e3);
    {
      const lastPhoto = Math.max(...wait.map((o) => o.tOut)), dm = ((at || Date.now()) - lastPhoto) / 6e4;
      if ((auto ? gap < 2.5 : true) && dm > DEP_MAX) {
        const mins2 = Math.round(dm);
        fire(B.set("violations", `dep_${ME.uid}_${lastPhoto}`, { uid: ME.uid, name: ME.name, branch: ME.branch || "", day: workDay(), period: periodOf(), type: "dep", start: lastPhoto, dur: mins2, orders: wait.length }, true));
        modal(`<div style="text-align:center"><div style="font-size:54px">⏰</div><h3 style="color:var(--bad)">اتأخرت ${mins2} دقيقة بين تصوير الريسيت والخروج!</h3><p style="font-weight:700">المفروض تخرج خلال ${DEP_MAX} دقايق من آخر ريسيت. اتسجّلت مخالفة عند المدير.</p></div>`);
        alarm();
      }
    }
    const t = at || Date.now(), acks = [];
    wait.forEach((o) => {
      {
        const p = B.set("orders", o.id, { tDep: t, ...auto ? { depAuto: true } : {} }, true);
        fire(p);
        acks.push(p);
      }
      if (o.track) fire(B.set("track", o.track, { status: "way", tDep: t }, true));
      o.tDep = t;
    });
    depSend(wait.map((o) => ({ id: o.id, track: o.track })), t, auto, acks);
    exStart(t, auto);
    pushTrack(lastPos);
    {
      const run = outs.filter((o) => o.tDep && !o.tRet && !o.voided);
      setQ("out", t, { dep: Math.min(...run.map((o) => o.tDep)), exp: Math.round(tripExpected(run, Math.min(...run.map((o) => o.tDep)))), n: run.length, zones: run.map((o) => o.zone).join("، ") });
    }
    fire(B.add("messages", { uid: ME.uid, riderName: ME.name, branch: ME.branch || "", day: workDay(), ts: t, from: "rider", by: ME.name, action: "departed", orderIds: wait.map((o) => o.id), text: `🛵 خرجت بـ ${wait.length} أوردر: ${wait.map((o) => o.zone).join("، ")}`, orderId: "", orderZone: "", readStaff: false, readRider: true }));
    toast(`${auto ? "📍 اتسجّل خروجك لوحده — " : ""}بالتوفيق 🛵 — ${wait.length} أوردر`);
    pushLive();
  }
  const OUT_AUTO = 300, IN_K = "depIn_" + ME.uid;
  let exAt = 0, inAt = 0;
  try {
    inAt = +localStorage.getItem(IN_K) || 0;
  } catch (e) {
  }
  const waitOut = () => outs.filter((o) => !o.tDep && !o.voided);
  const depHook = (pos) => {
    const b = bLoc();
    if (!b || !openShift || !pos || (pos.acc || 0) > 100) return;
    const d = dist(b, pos), now = Date.now();
    if (d <= GEOFENCE) {
      exAt = 0;
      if (now - inAt > 15e3) {
        inAt = now;
        try {
          localStorage.setItem(IN_K, String(now));
        } catch (e) {
        }
      }
      return;
    }
    const w = waitOut();
    if (!w.length || d < OUT_AUTO + (pos.acc || 0)) {
      exAt = 0;
      return;
    }
    if (!exAt) {
      exAt = now;
      return;
    }
    if (now - exAt < 2e4) return;
    const lp = Math.max(...w.map((o) => o.tOut)), t = Math.min(exAt, Math.max(lp, inAt) + 3e4), known = exAt - inAt < 3 * 6e4;
    exAt = 0;
    departNow(true, known ? 0 : 99, t);
  };
  posHooks.push(depHook);
  sub(() => {
    posHooks = posHooks.filter((h) => h !== depHook);
  });
  let depAsk = 0, depM = null, healAt = 0;
  const depTick = () => {
    var _a2;
    const w = waitOut();
    if (!openShift || !w.length) {
      depAsk = 0;
      depM == null ? void 0 : depM.remove();
      depM = null;
      return;
    }
    if (((_a2 = queue.find((q) => q.uid === ME.uid)) == null ? void 0 : _a2.state) === "ready" && Date.now() - healAt > 6e4) {
      healAt = Date.now();
      setQ("loading");
    }
    const lp = Math.max(...w.map((o) => o.tOut));
    if (Date.now() - Math.max(lp, depAsk) < DEP_MAX * 6e4) return;
    depAsk = Date.now();
    depM == null ? void 0 : depM.remove();
    depM = modal(`<div style="text-align:center"><div style="font-size:50px">🛵</div><h3>خرجت بالـ ${w.length} ${w.length > 10 || w.length < 3 ? "أوردر" : "أوردرات"}؟</h3></div><button class="big" id="daGo" style="background:#d64545;color:#fff">🛵 أيوه، خرجت</button><button class="big navy" id="daNo" style="margin-top:8px">🏪 لسه في الصيدلية</button>`);
    const m = depM;
    alarm("دوس خرجت لو خرجت من الصيدلية");
    $("#daGo", m).onclick = () => {
      m.remove();
      depM = null;
      departNow(false);
    };
    $("#daNo", m).onclick = () => {
      m.remove();
      depM = null;
    };
  };
  const depIv = setInterval(() => {
    try {
      depTick();
    } catch (e) {
    }
  }, 15e3);
  sub(() => clearInterval(depIv));
  let lastTrackTs = 0;
  const brPos = () => {
    const bl = BRANCH_LOC[ME.branch];
    return bl ? { lat: bl[0], lng: bl[1] } : null;
  };
  const pushTrack = (pos, extra = {}) => {
    const l = outs.filter((o) => o.tDep && !o.tDel && !o.voided);
    if (!l.length) return;
    const now = Date.now();
    routeSeq(l, pos || brPos()).forEach((x) => {
      if (x.o.track) fire(B.set("track", x.o.track, { ...pos ? { lat: pos.lat, lng: pos.lng } : {}, eta: x.eta, ahead: x.ahead, updated: now, ...extra }, true));
    });
  };
  const trackHook = (pos) => {
    if (Date.now() - lastTrackTs < 6e4) return;
    if (!outs.some((o) => o.tDep && o.track && !o.voided)) return;
    lastTrackTs = Date.now();
    pushTrack(pos);
  };
  posHooks.push(trackHook);
  sub(() => {
    posHooks = posHooks.filter((h) => h !== trackHook);
  });
  const autoBack = (t, why) => {
    const l = dels.filter((o) => o.status === "delivered" && !o.tRet);
    if (!l.length) return false;
    l.forEach((o) => {
      o.status = "returned";
      o.tRet = t;
      fire(B.set("orders", o.id, { status: "returned", tRet: t, retLoc: lastPos || null, retNoLoc: why !== "gps" }, true));
    });
    if (why !== "shift" && !outs.some((o) => !o.voided && o.tDep)) setQ("ready", t);
    pushLive({ atPharmacy: t });
    toast("🏠 اتسجّل رجوعك للصيدلية");
    return true;
  };
  let outsOk = false;
  const drawBack = () => {
    const b = $("#back");
    if (!b) return;
    const me = queue.find((q) => (q.uid || q.id) === ME.uid);
    b.style.display = dels.length || outsOk && !outs.length && (me == null ? void 0 : me.state) === "out" ? "" : "none";
  };
  const BACK_AUTO = 3 * 6e4;
  let arrAt = 0;
  const backHook = (pos) => {
    try {
      if (!openShift || !dels.length || outs.some((o) => !o.voided && o.tDep)) {
        arrAt = 0;
        return;
      }
      const b = bLoc();
      if (!b || !pos || (pos.acc || 0) > 120) return;
      if (dist(b, pos) > 100) {
        arrAt = 0;
        return;
      }
      arrAt || (arrAt = Date.now());
      backTick();
    } catch (e) {
    }
  };
  const backTick = () => {
    if (!arrAt || Date.now() - arrAt < BACK_AUTO || !dels.length) return;
    if (outs.some((o) => !o.voided && o.tDep)) {
      arrAt = 0;
      return;
    }
    const t = Math.max(arrAt, ...dels.map((o) => +o.tDel || 0));
    arrAt = 0;
    autoBack(t, "gps");
  };
  const backIv = setInterval(() => {
    try {
      backTick();
    } catch (e) {
    }
  }, 2e4);
  posHooks.push(backHook);
  sub(() => {
    clearInterval(backIv);
    posHooks = posHooks.filter((h) => h !== backHook);
  });
  sub(B.listenDoc("config", "geo", (g) => {
    if (g == null ? void 0 : g.zones) GEO = g.zones;
  }));
  let phMsg = 0;
  const drawOrders = () => {
    const wait = outs.filter((o) => !o.tDep && !o.voided);
    $("#newOrder").textContent = wait.length ? `📷 ضيف ريسيت تاني للطلعة (معاك ${wait.length})` : "📷 صوّر ريسيت أوردر جديد";
    $("#depBtn").style.display = wait.length ? "" : "none";
    $("#depBtn").textContent = `🛵 خرجت بـ ${wait.length} أوردر`;
    $("#depBox").innerHTML = wait.length ? `<div class="depn">📦 معاك <b>${wait.length}</b> — صوّر الباقي ودوس <b>🛵 خرجت</b> خلال ${DEP_MAX} د</div>` : "";
    const seq = routeSeq(outs.filter((o) => !o.voided), lastPos || brPos()), seqN = Object.fromEntries(seq.map((x, i) => [x.o.id, i + 1]));
    const route = seq.filter((x) => x.at);
    const gm = route.length ? `https://www.google.com/maps/dir/?api=1${lastPos ? `&origin=${lastPos.lat},${lastPos.lng}` : ""}&destination=${route[route.length - 1].at.lat},${route[route.length - 1].at.lng}${route.length > 1 ? "&waypoints=" + route.slice(0, -1).map((x) => `${x.at.lat},${x.at.lng}`).join("%7C") : ""}&travelmode=driving` : "";
    $("#outBox").innerHTML = outs.length ? `<div class="card"><h3 class="och">🛵 معايا دلوقتي (${outs.length})${outs.length > 1 && gm ? `<a class="ocmap" target="_blank" href="${gm}">🗺️ الطريق كله بالترتيب</a>` : ""}</h3>${seq.map((x) => x.o).map((o) => orderCard(o, `<button class="ok ocdel" data-del="${o.id}">سلّمت ✅</button>${retBtn(o)}`, outs.length > 1 ? seqN[o.id] : 0, `<button class="sm bad" data-can="${o.id}">✖ إلغاء</button><button class="sm" data-zreq="${o.id}">📍 تغيير المنطقة</button><button class="sm" data-preq="${o.id}">💳 تغيير الدفع</button>`)).join("")}</div>` : "";
    $("#retBox").innerHTML = dels.length ? `<div class="card"><h3>اتسلّمت — مستني ترجع (${dels.length})</h3>${dels.sort((a, b) => a.tDel - b.tDel).map((o) => orderCard(o, o.payReq ? `<span class="pill o">⏳ ${esc(o.payReq)}</span>${retBtn(o)}` : retBtn(o), 0, `${o.payReq ? "" : `<button class="sm" data-preq="${o.id}">💳 تغيير الدفع</button>`}${Date.now() - (o.tDel || 0) < 30 * 6e4 ? `<button class="sm" data-undel="${o.id}" style="background:#fff;border:1px solid var(--orange);color:#b54708">↶ دوست سلّمت بالغلط</button>` : ""}`)).join("")}</div>` : "";
    drawBack();
    $$("[data-del]").forEach((b) => b.onclick = () => {
      var _a2;
      const id = b.dataset.del;
      b.disabled = true;
      const nd = outs.filter((o) => !o.tDep);
      if (nd.length) {
        const t = Math.max(...nd.map((o) => o.tOut));
        nd.forEach((o) => fire(B.set("orders", o.id, { tDep: t }, true)));
      }
      const oldS = lastPos && lastPosTs ? Math.round((Date.now() - lastPosTs) / 1e3) : 0;
      fire(B.set("orders", id, { status: "delivered", tDel: Date.now(), locDel: lastPos ? { ...lastPos, ...oldS > 120 ? { old: oldS } : {} } : null }, true));
      {
        const od = outs.find((o) => o.id === id);
        if (od == null ? void 0 : od.track) fire(B.set("track", od.track, { status: "done", tDel: Date.now(), lat: null, lng: null, ahead: 0, updated: Date.now() }, true));
        if (od) od.tDel = Date.now();
        pushTrack(lastPos);
      }
      const odp = outs.find((o) => o.id === id);
      if (odp && lastPos) saveDelSpot(odp.phone, lastPos, id);
      (_a2 = navigator.geolocation) == null ? void 0 : _a2.getCurrentPosition((p) => {
        var _a3;
        lastPos = { lat: r6(p.coords.latitude), lng: r6(p.coords.longitude), acc: Math.round(p.coords.accuracy) };
        const atPh = !!odp && (ME.branch || "") === "الحدايق" && HAD_Z(odp.zone) && !HAD_NEAR.includes(odp.zone) && lastPos.acc <= 150 && phDist(lastPos) <= PH_R;
        fire(B.set("orders", id, { locDel: (ME.branch || "") === "الحدايق" ? { ...lastPos, old: 0, ph: atPh ? 1 : 0 } : lastPos }, true));
        if (atPh && Date.now() - phMsg > 6e4) {
          phMsg = Date.now();
          const pm = modal(`<div style="text-align:center"><div style="font-size:50px">📍</div><h3>دوس «سلّمت» وانت عند العميل</h3><p class="muted">مش لما ترجع الصيدلية</p></div><button class="big navy" id="phOk">تمام</button>`);
          $("#phOk", pm).onclick = () => pm.remove();
        }
        if (odp && !atPh) {
          saveDelSpot(odp.phone, lastPos, id, true);
          if (((_a3 = odp.custLoc) == null ? void 0 : _a3.lat) && (lastPos.acc || 0) <= 150) {
            const dm = Math.round(dist(odp.custLoc, lastPos));
            if (dm > FAR_DEL) {
              fire(B.set("orders", id, { farDel: dm }, true));
              fire(B.add("alerts", { type: "far", uid: ME.uid, name: ME.name, branch: ME.branch || "", orderId: id, zone: odp.zone || "", amount: +odp.amount || 0, dist: dm, lat: lastPos.lat, lng: lastPos.lng, ts: Date.now() }));
            }
          }
        }
        pushLive();
      }, () => {
      }, { enableHighAccuracy: true, timeout: 1e4, maximumAge: 2e4 });
      toast(lastPos ? "تم التسليم ✅" : "تم التسليم ✅ — بس اللوكيشن مش شغال!", "دوست بالغلط", () => undoDel(id));
      if (lastPos) pushLive();
    });
    function undoDel(id) {
      const od = [...outs, ...dels].find((o) => o.id === id);
      fire(B.set("orders", id, { status: "out", tDel: null, locDel: null }, true));
      if (od == null ? void 0 : od.track) fire(B.set("track", od.track, { status: "way", tDel: null, updated: Date.now() }, true));
      toast("رجع للأوردرات اللي معاك ✓");
    }
    $$("[data-undel]").forEach((b) => b.onclick = () => {
      const o = dels.find((x) => x.id === b.dataset.undel);
      if (!o) return;
      if (confirm(`أوردر ${o.zone} (${money(o.amount)} ج) لسه ما اتسلّمش؟
هيرجع للأوردرات اللي معاك.`)) undoDel(o.id);
    });
    const reqMsg = (o, text, action, extra = {}) => {
      fire(B.add("messages", { uid: ME.uid, riderName: ME.name, branch: ME.branch || "", day: workDay(), ts: Date.now(), from: "rider", by: ME.name, action, text, orderId: o.id, orderZone: o.zone, orderAmount: +o.amount || 0, orderTime: o.tOut, orderPhone: o.phone || "", readStaff: false, readRider: true, ...extra }));
      notifyStaff(ME.branch || "", `💬 ${ME.name} — ${o.zone}`, text);
    };
    $$("[data-can]").forEach((b) => b.onclick = () => {
      const o = outs.find((x) => x.id === b.dataset.can);
      if (!o) return;
      const m = modal(`<h3>✖ العميل لغى أوردر ${esc(o.zone)} (${money(o.amount)} ج)</h3><p class="muted">الأوردر هيتشال من عندك، وسلّمه للدكتور علشان يأكّد إنه استلمه.</p>
        <textarea id="crT" rows="3" maxlength="200" dir="auto" placeholder="اكتب السبب…" style="width:100%;font-size:17px;height:92px;min-height:0"></textarea>
        <button class="big" id="crOk" style="margin-top:8px;background:#d64545;color:#fff">إلغاء الأوردر</button><button class="ghost" style="width:100%;margin-top:6px" data-x>رجوع</button>`);
      const tx = $("#crT", m), ok = $("#crOk", m);
      tx.focus();
      $("[data-x]", m).onclick = () => m.remove();
      let armed = false;
      tx.oninput = () => {
        armed = false;
        ok.textContent = "إلغاء الأوردر";
      };
      ok.onclick = () => {
        const r = tx.value.trim();
        if (r.length < 3) {
          toast("اكتب السبب الأول");
          tx.focus();
          return;
        }
        if (!armed) {
          armed = true;
          ok.textContent = "دوس تاني للتأكيد";
          return;
        }
        ok.disabled = true;
        m.remove();
        doCancel(o, r);
      };
    });
    function doCancel(o, reason) {
      const rl = CAN_REASONS[reason] || reason;
      const t = Date.now();
      fire(B.set("orders", o.id, { status: "canceled", tCan: t, canReason: reason }, true));
      canL.push({ ...o, status: "canceled", tCan: t });
      if (!CAN_SKIP.includes(canKind(reason))) qcCase("rcancel", o.id, { branch: o.branch || ME.branch, phone: o.phone, cust: o.cust, what: "العميل لغى الأوردر: " + rl, note: `${o.zone} · ${money(o.amount)} ج · 🛵 ${ME.name || ""}`, ref: o.id, at: t });
      if (o.track) fire(B.set("track", o.track, { status: "canceled", lat: null, lng: null, ahead: 0, updated: t }, true));
      reqMsg(o, `✖ العميل لغى أوردر ${o.zone} (${money(o.amount)} ج) — السبب: ${rl}. هسلّمه للدكتور، أكّدوا الاستلام`, "cancel");
      outs = outs.filter((x) => x.id !== o.id);
      pushTrack(lastPos);
      if (!outs.length && !dels.length) setQ("ready", t);
      drawOrders();
      toast("اتلغى — سلّم الأوردر للدكتور علشان يأكّد");
    }
    $$("[data-zreq]").forEach((b) => b.onclick = () => {
      const o = outs.find((x) => x.id === b.dataset.zreq);
      if (!o) return;
      let zsel = null;
      const m = modal(`<h3>📍 تغيير منطقة أوردر ${esc(o.zone)}</h3><p class="muted">الطلب بيروح للدكتور يوافق عليه</p><input id="zs2" placeholder="🔍 دوّر على المنطقة الصح…"><div id="zl2"></div><button class="big navy" id="zgo" style="margin-top:8px">ابعت الطلب</button>`);
      const dr = () => {
        $("#zl2", m).innerHTML = zoneListHTML($("#zs2", m).value, zsel);
        $$(".chip", m).forEach((c) => c.onclick = () => {
          zsel = c.dataset.z;
          dr();
        });
      };
      $("#zs2", m).oninput = dr;
      dr();
      $("#zgo", m).onclick = () => {
        if (!zsel) return toast("اختار المنطقة");
        if (zsel === o.zone) return toast("دي نفس المنطقة");
        fire(B.set("orders", o.id, { zoneReq: zsel }, true));
        reqMsg(o, `📍 طلب تغيير المنطقة: ${o.zone} ← ${zsel}`, "zone", { zoneReq: zsel });
        notifyStaff("__admin__", `📍 طلب تغيير منطقة — ${ME.name}`, `${o.zone} ← ${zsel}${o.phone ? " · " + o.phone : ""}`);
        m.remove();
        toast("اتبعت لد. خالد ✅");
      };
    });
    $$("[data-preq]").forEach((b) => b.onclick = () => {
      const o = [...outs, ...dels].find((x) => x.id === b.dataset.preq);
      if (o) payChangeModal(o, (meth, cust) => {
        fire(B.set("orders", o.id, { payReq: meth, payReqCust: cust || "" }, true));
        reqMsg(o, meth === "كاش" ? `💵 العميل هيدفع كاش بدل ${o.payMethod || "التحويل"} — ${o.zone}` : meth === "خالص" ? `✅ الأوردر خالص (${cust}) — ${o.zone}. أكّدوا` : meth === PAIDK ? `✅ الأوردر خالص، العميل دافع قبل كده — ${o.zone} (${money(o.amount - (o.ret || 0))} ج). أكّدوا` : `💳 العميل هيدفع ${meth} — ${o.zone} (${money(o.amount - (o.ret || 0))} ج). أكّدوا لما التحويل يوصل`, "transfer");
        toast("اتبعت للدكتور ✅");
      });
    });
    $("#depBtn").onclick = () => departNow(false);
    $$("[data-ret]").forEach((b) => b.onclick = () => {
      const o = [...outs, ...dels].find((x) => x.id === b.dataset.ret);
      if (!o) return;
      const m = modal(`<h3>↩︎ مرتجع — ${esc(o.zone)}</h3><p class="muted" style="margin:0 0 6px">الفاتورة ${money(o.amount)} ج</p><label>قيمة اللي العميل رجّعه</label><input id="rtV" type="number" inputmode="decimal" dir="ltr" min="0" value="${+o.ret > 0 ? o.ret : ""}"><div id="rtN" style="font-weight:800;margin:8px 0;min-height:22px"></div><button class="big primary" id="rtOk">✅ سجّل المرتجع</button>${+o.ret > 0 ? '<button class="big" id="rtNo" style="margin-top:8px;background:#fff;border:2px solid var(--line);color:var(--navy);box-shadow:none">مفيش مرتجع</button>' : ""}`);
      const val = () => parseFloat(toEn($("#rtV", m).value)) || 0, A = +o.amount || 0;
      let big = false;
      const show = () => {
        big = false;
        $("#rtOk", m).textContent = "✅ سجّل المرتجع";
        const n = val();
        $("#rtN", m).innerHTML = !n ? "" : n > A ? `<span style="color:var(--bad)">⚠️ المرتجع أكبر من الفاتورة</span>` : o.pay === "cash" ? `هتحصّل من العميل ${money(netAmt({ ...o, ret: n }))} ج` : "";
      };
      $("#rtV", m).oninput = show;
      show();
      setTimeout(() => {
        var _a2;
        return (_a2 = $("#rtV", m)) == null ? void 0 : _a2.focus();
      }, 100);
      const save = (n) => {
        fire(B.set("orders", o.id, { ret: n }, true));
        o.ret = n;
        m.remove();
        toast(n ? `اتسجّل مرتجع ${money(n)} ج` : "اتلغى المرتجع");
        if (n > 0) qcRet(o, n, ME.name);
        drawOrders();
      };
      $("#rtOk", m).onclick = () => {
        const n = val();
        if (!(n > 0)) return toast("اكتب قيمة المرتجع");
        if (n > A && !big) {
          big = true;
          $("#rtOk", m).textContent = `متأكد؟ مرتجع ${money(n)} على فاتورة ${money(A)}`;
          return;
        }
        if (n === (+o.ret || 0)) return m.remove();
        save(n);
      };
      if ($("#rtNo", m)) $("#rtNo", m).onclick = () => save(0);
    });
    const back = $("#back");
    if (back) back.onclick = async () => {
      if (!dels.length && outs.length) return;
      if (outs.length && !confirm(`لسه في ${outs.length} أوردر مش متسلّم. تسجّل الرجوع للمتسلّم بس؟`)) return;
      back.disabled = true;
      const c = await atBranch();
      back.disabled = false;
      if (!c.ok) {
        alert(c.net ? "📶 مفيش نت — شغّل النت واللوكيشن وجرّب تاني." : c.noLoc ? "📍 اللوكيشن مقفول أو مش شغال — شغّل اللوكيشن (GPS) وجرّب تاني وانت في الصيدلية." : `📍 لسه بعيد عن الصيدلية بحوالي ${km(c.d)} كم.
دوس «رجعت الصيدلية» لما توصل الفرع.`);
        return;
      }
      const t = Date.now();
      dels.forEach((o) => fire(B.set("orders", o.id, { status: "returned", tRet: t, retLoc: lastPos || null, retNoLoc: !!c.noLoc }, true)));
      setQ("ready", t);
      toast("اتسجّل الرجوع للصيدلية 🏠");
      pushLive({ atPharmacy: t });
    };
    loadThumbs();
  };
  var ftTr = ftTr || [];
  const ftArr = () => {
    const b = Math.max(0, ...pOrders.filter((o) => o.tRet && !o.voided).map((o) => o.tRet)), s = +(openShift == null ? void 0 : openShift.start) || 0;
    return Math.max(b, s);
  };
  const ftTick = () => {
    const b = $("#ftBox");
    if (!b) return;
    const hd = ME.branch === "الحدايق" && pay2On(P, "الحدايق");
    if (!hd && !ftOn(P, ME.branch)) return;
    const l = [...outs, ...dels];
    b.innerHTML = l.length ? hd ? hdGo(ftDue(l, ftArr()), l) : ftGo(ftDue(l, ftArr())) : "";
  };
  if (ftOn(P, ME.branch) || ME.branch === "الحدايق" && pay2On(P, "الحدايق")) {
    ftTick();
    const fi = setInterval(ftTick, 15e3);
    sub(() => clearInterval(fi));
  }
  const drawSum = () => {
    var _a2;
    const row = (_a2 = board == null ? void 0 : board.rows) == null ? void 0 : _a2.find((r) => r.uid === ME.uid);
    const done0 = pOrders.filter((o) => !o.voided && o.status !== "out" && o.status !== "canceled");
    const done = row ? { length: row.orders || 0 } : done0;
    const pts = row ? row.pts || 0 : done0.reduce((s, o) => s + (+o.pts || 0), 0);
    const hrs = row ? +row.hours || 0 : Math.max(0, hoursOf(pShifts) + pAdj.reduce((s, a) => s + (+a.hours || 0), 0));
    const voided = pOrders.filter((o) => o.voided && !o.canceled).length;
    $("#sumBox").innerHTML = `<div class="stats"><div><b>${done.length}</b><span>أوردر</span></div><div><b>${pts}</b><span>نقطة</span></div><div><b>${r1(hrs)}</b><span>ساعة</span></div><div><b>${hrs >= 0.25 ? r2(pts / hrs) : "—"}</b><span>نقطة/ساعة</span></div></div>
    ${voided ? `<p class="muted" style="color:var(--bad)">⚠️ ${voided} أوردر اتلغى (مخالفة) — مش محسوب</p>` : ""}${pAdj.filter((a) => a.hours < 0).length ? `<p class="muted">خصومات ساعات: ${r1(pAdj.filter((a) => a.hours < 0).reduce((s, a) => s + a.hours, 0))} س</p>` : ""}`;
  };
  const drawBoard = () => {
    var _a2, _b2, _c;
    if (ftOn(P, ME.branch) && ((_a2 = board == null ? void 0 : board.rows) == null ? void 0 : _a2.some((r) => r.ft))) {
      $("#boardBox").innerHTML = true ? `${ftBoard(board.rows.filter((r) => r.ft).map((r) => ({ ...r.ft, uid: r.uid, name: r.name, pts: r.pts })), ME.uid, ftTr)}<p class="muted">${board.live ? "مباشر وتقريبي، والنهائي بالبصمة. " : ""}آخر تحديث ${fmtT(board.ts)}</p>` : '<p class="muted">البونص بيتحسب، هيظهر خلال دقايق</p>';
      const dt = $("#boardBox .p2d");
      if (dt) dt.ontoggle = () => {
        ftBoard.o = dt.open;
      };
      return;
    }
    if (pay2On(P, ME.branch || "فيصل")) {
      const v = ((_b2 = board == null ? void 0 : board.rows) == null ? void 0 : _b2.length) && board.rows[0].v2;
      $("#boardBox").innerHTML = v ? `${board2(board.rows, ME.uid, ftTr)}<p class="muted">${board.live ? "مباشر وتقريبي، والنهائي بالبصمة. " : ""}آخر تحديث ${fmtT(board.ts)}</p>` : '<p class="muted">الترتيب الجديد بيتحسب، هيظهر خلال دقايق</p>';
      const bl2 = $("#boardLive");
      if (bl2) bl2.innerHTML = (board == null ? void 0 : board.live) && v ? '<span style="color:#d64545;font-weight:800">🔴 مباشر</span>' : "";
      drawMyT();
      {
        const dt = $("#boardBox .p2d");
        if (dt && v === "h") dt.ontoggle = () => {
          ftBoard.o = dt.open;
        };
      }
      return;
    }
    const RT = ratesFor(ME.branch || "فيصل"), rateOf = (k) => {
      var _a3;
      return k ? (_a3 = RT[Math.min(k, RT.length) - 1]) != null ? _a3 : 0 : 0;
    };
    $("#boardBox").innerHTML = ((_c = board == null ? void 0 : board.rows) == null ? void 0 : _c.length) ? `<p style="margin:0 0 6px;font-size:13px">💰 سعر الساعة حسب المركز: ${RT.map((v, i) => `<b>${i + 1 === RT.length ? `${i + 1}+` : i + 1}</b>: ${v} ج`).join(" · ")}${(ME.branch || "فيصل") === "فيصل" ? '<br><span class="muted" style="font-size:12px">💡 شامل حافز الـ 6 شهور</span>' : ""}</p><table><tr><th>المركز</th><th>الاسم</th><th>نقطة</th><th>ساعة</th><th>نقطة/س</th><th>سعر الساعة</th></tr>${board.rows.map((r) => {
      var _a3;
      return `<tr class="${r.uid === ME.uid ? "me" : ""}"><td>${(_a3 = r.rank) != null ? _a3 : "—"}</td><td>${esc(r.name)}</td><td>${r.pts}${r.spPlus || r.spMinus ? `<div class="muted" style="font-size:11px;white-space:nowrap">⚡${r.spPlus ? " +" + r.spPlus : ""}${r.spMinus ? " −" + r.spMinus : ""}</div>` : ""}</td><td>${r1(r.hours)}</td><td>${r2(r.score)}</td><td><b>${r.rank ? rateOf(r.rank) + " ج" : r.low ? r.rate + " ج" : "—"}</b></td></tr>`;
    }).join("")}</table><p class="muted">آخر تحديث: ${fmtD(board.ts)} ${fmtT(board.ts)}${board.live ? " · ده ترتيب مباشر تقريبي، والنهائي بيتنشر من الإدارة" : ""}</p>${arrBoard(board)}` : '<p class="muted">الترتيب لسه ما اتنشرش للفترة دي</p>';
    const bl = $("#boardLive");
    if (bl) bl.innerHTML = (board == null ? void 0 : board.live) ? '<span style="color:#d64545;font-weight:800">🔴 مباشر</span>' : "";
  };
  const drawZones = () => {
    $("#zonesTbl").innerHTML = `<table class="zt">${zoneGroups(ME.branch).map(([p, ns]) => `<tr><td>${p}</td><td>${ns.map(esc).join(" · ")}</td></tr>`).join("")}</table>`;
  };
  onCfg = drawZones;
  sub(B.listen("shifts", [["uid", "==", ME.uid], ["open", "==", true]], (l) => {
    openAll = l;
    openShift = l.sort((a, b) => b.start - a.start)[0] || null;
    if (openShift) startTracking();
    else stopTracking();
    drawShift();
  }));
  sub(B.listen("issues", [["uid", "==", ME.uid], ["done", "==", false]], (l) => {
    myIss = l;
    drawOrders();
    drawCash();
  }));
  const trk = {}, trkSub = {};
  const syncTrk = () => {
    const want = new Set(outs.filter((o) => o.track).map((o) => o.track));
    want.forEach((t) => {
      if (!trkSub[t]) trkSub[t] = B.listenDoc("track", t, (d) => {
        var _a2;
        const had = (_a2 = trk[t]) == null ? void 0 : _a2.custLat;
        trk[t] = d || {};
        outs.forEach((o) => {
          var _a3;
          if (o.track === t && (d == null ? void 0 : d.custLat)) o.custLoc = { lat: d.custLat, lng: d.custLng, ...d.custSaved && ((_a3 = o.custLoc) == null ? void 0 : _a3.fromDel) ? { fromDel: true } : {} };
        });
        if ((d == null ? void 0 : d.custLat) && !had && !d.custSaved && d.phone) fire(B.set("customers", d.phone, { loc: { lat: d.custLat, lng: d.custLng, acc: d.custAcc || 0, at: Date.now() } }, true));
        if ((d == null ? void 0 : d.custLat) && !had && !d.custSaved) {
          toast('📍 العميل بعت مكانه بالظبط — دوس "افتح الطريق"');
          beep();
        }
        drawOrders();
      });
    });
    Object.keys(trkSub).forEach((t) => {
      if (!want.has(t)) {
        try {
          trkSub[t]();
        } catch (e) {
        }
        delete trkSub[t];
      }
    });
  };
  sub(() => Object.values(trkSub).forEach((u) => {
    try {
      u();
    } catch (e) {
    }
  }));
  sub(B.listen("orders", [["uid", "==", ME.uid], ["status", "==", "out"]], (l) => {
    l.forEach((o) => {
      var _a2;
      const d = trk[o.track];
      if (d == null ? void 0 : d.custLat) o.custLoc = { lat: d.custLat, lng: d.custLng, ...d.custSaved && ((_a2 = o.custLoc) == null ? void 0 : _a2.fromDel) ? { fromDel: true } : {} };
    });
    outs = l;
    outsOk = true;
    syncTrk();
    drawOrders();
  }));
  sub(B.listen("orders", [["uid", "==", ME.uid], ["status", "==", "delivered"]], (l) => {
    dels = l;
    drawOrders();
  }));
  const syncP = () => {
    pOrders = [...new Map([...mine, ...outs, ...dels].map((o) => [o.id, o])).values()];
    drawSum();
  };
  sub(B.listen("shifts", [["uid", "==", ME.uid], ["period", "==", P]], (l) => {
    pShifts = l;
    drawSum();
  }));
  sub(B.listen("adj", [["uid", "==", ME.uid], ["period", "==", P]], (l) => {
    pAdj = l;
    drawSum();
    drawRVio();
  }));
  var rVo, rAp;
  rVo = rVo || [];
  rAp = rAp || [];
  let rVoA = [], rVoB = [];
  sub(B.listen("orders", [["uid", "==", ME.uid], ["period", "==", P], ["voided", "==", true]], (l) => {
    rVoA = l.filter((o) => o.voidReason && !o.canOk);
    rVo = [...rVoA, ...rVoB];
    drawRVio();
  }));
  sub(B.listen("orders", [["uid", "==", ME.uid], ["period", "==", P], ["vio", "==", true]], (l) => {
    rVoB = l.filter((o) => o.voidReason && !o.voided);
    rVo = [...rVoA, ...rVoB];
    drawRVio();
  }));
  sub(B.listen("appeals", [["uid", "==", ME.uid], ["period", "==", P]], (l) => {
    rAp = l;
    drawRVio();
    if (typeof drawMyT === "function") drawMyT();
  }));
  const vPP = (() => {
    const [y, m, h] = P.split("-").map(Number);
    return h === 2 ? `${y}-${String(m).padStart(2, "0")}-1` : m === 1 ? `${y - 1}-12-2` : `${y}-${String(m - 1).padStart(2, "0")}-2`;
  })();
  var vPrev = false, vL = null;
  const vLoad = () => {
    if (vL) return;
    vL = { adj: [], a: [], b: [], ap: [] };
    const q = (c, f, k, w) => sub(B.listen(c, [["uid", "==", ME.uid], ["period", "==", vPP], ...w], (l) => {
      vL[k] = f(l);
      drawRVio();
    }));
    q("adj", (l) => l, "adj", []);
    q("appeals", (l) => l, "ap", []);
    q("orders", (l) => l.filter((o) => o.voidReason && !o.canOk), "a", [["voided", "==", true]]);
    q("orders", (l) => l.filter((o) => o.voidReason && !o.voided), "b", [["vio", "==", true]]);
  };
  var vRdy = true;
  function drawRVio() {
    const box = $("#rVioB2");
    if (!vRdy || !box || !rVo || !rAp) return;
    vLoad();
    const P0 = P;
    return vioBox(box, vPrev ? vPP : P0, vPrev ? vL.adj : pAdj, vPrev ? [...vL.a, ...vL.b] : rVo, vPrev ? vL.ap : rAp);
  }
  const vCut = (a) => +a.hours < 0 || a.warn && !(HIDE_W7 && a.kind === "wait7");
  function vioBox(box, P2, pAdj2, rVo2, rAp2) {
    const vN = (A, O) => O.length + A.filter((a) => vCut(a) && (!a.orderId || !O.some((o) => o.id === a.orderId))).length;
    const cuts = pAdj2.filter((a) => +a.hours < 0 || a.warn && !(HIDE_W7 && a.kind === "wait7")), items = [...rVo2.map((o) => ({ k: "o", id: o.id, o, ts: o.voidAt || o.tOut, cut: cuts.filter((a) => a.orderId === o.id) })), ...cuts.filter((a) => !a.orderId || !rVo2.some((o) => o.id === a.orderId)).map((a) => ({ k: "a", id: a.id, a, ts: a.ts || 0, cut: [a] }))].sort((x, y) => y.ts - x.ts);
    const apOf = (it) => rAp2.filter((p) => p.ref === it.k + ":" + it.id).sort((a, b) => b.ts - a.ts)[0];
    const pend = items.filter((it) => !apOf(it)).length, bd = vPrev ? null : $("#rVioB");
    if (bd) {
      bd.textContent = items.length;
      bd.style.display = items.length ? "" : "none";
    }
    box.innerHTML = `<h2 style="margin:4px 0 8px">⛔ مخالفاتي <small class="muted" style="font-size:13px">${periodLabel(P2)}</small></h2><div class="row" style="gap:6px;margin-bottom:10px"><button class="sm ${vPrev ? "" : "navy"}" data-vp="0" style="flex:1">الفترة دي</button><button class="sm ${vPrev ? "navy" : ""}" data-vp="1" style="flex:1">الفترة اللي فاتت${vL && vN(vL.adj, [...vL.a, ...vL.b]) ? ` (${vN(vL.adj, [...vL.a, ...vL.b])})` : ""}</button></div>` + (items.length ? items.map((it) => {
      var _a2, _b2, _c, _d, _e, _f;
      const ap = apOf(it), mn = Math.round(-it.cut.reduce((x, a) => x + +a.hours, 0) * 60), o = it.o;
      return `<div class="card" style="border-inline-start:5px solid var(--bad);padding:10px 12px;margin-bottom:8px">
        <div class="row" style="justify-content:space-between"><b>${o ? `${esc(o.zone || "")} · ${money(o.amount)} ج` : ((_a2 = it.a) == null ? void 0 : _a2.warn) ? "⚠️ تحذير" : ((_b2 = it.a) == null ? void 0 : _b2.kind) === "late" ? "⏰ تأخير عن الشيفت" : "⏱️ خصم وقت"}</b><small class="muted">${fmtD(it.ts)}${((_c = it.a) == null ? void 0 : _c.kind) === "late" ? "" : " " + fmtT(it.ts)}</small></div>
        <div style="color:var(--bad);font-weight:700;margin:4px 0">${((_d = it.a) == null ? void 0 : _d.warn) ? "" : "⛔ "}${esc(o ? o.voidReason : it.a.kind === "wait7" && it.a.warn ? w7Txt(it.a) : (it.a.reason || "").replace(/^(مخالفة|تحذير): /, ""))}</div>
        <div class="muted">${o ? `اتشالت ${vioPts(o)} نقطة` : ""}${o && mn ? " + " : ""}${mn ? `خصم ${fmtMin(mn)}` : ""}</div>
        ${it.a && pAdj2.some((x) => x.kind === "prize" && x.cancels === it.a.id) ? `<div class="vdet" style="background:#e6f6ec;color:#14663a;font-weight:800">🏆 الخصم ده اتلغى — جايزة المسابقة</div>` : ""}
        ${((_e = it.a) == null ? void 0 : _e.prT) && !it.a.warn ? `<div class="vdet">🖨️ اتطبع ${fmtT(it.a.prT)}${it.a.takenAt ? ` · 📸 اتصوّر ${fmtT(it.a.takenAt)}` : ""}${it.a.waitMin ? ` · استنى ${it.a.waitMin} د (المسموح ${W_PT} د)` : ""}</div>` : ""}
        ${(o == null ? void 0 : o.id) || ((_f = it.a) == null ? void 0 : _f.orderId) ? `<button class="sm" data-vph="${(o == null ? void 0 : o.id) || it.a.orderId}" style="margin-top:6px">🧾 صورة الريسيت</button>` : ""}
        ${ap ? `<div style="margin-top:6px;padding:8px;border-radius:10px;background:${ap.status === "ok" ? "#e6f6ec" : ap.status === "no" ? "#fdeaea" : "#fff7e0"}"><b>${ap.status === "ok" ? "✅ د. خالد وافق على المراجعة" : ap.status === "no" ? "❌ د. خالد رفض المراجعة" : "⏳ طلب المراجعة مستني د. خالد"}</b><div class="muted">سببك: ${esc(ap.text)}</div>${ap.reply ? `<div>💬 ${esc(ap.reply)}</div>` : ""}${ap.status === "no" ? `<button class="sm" data-rap="${it.k}:${it.id}" style="margin-top:6px">📝 اطلب مراجعة تاني</button>` : ""}</div>` : `<button class="sm navy" data-rap="${it.k}:${it.id}" style="margin-top:6px">📝 طلب مراجعة من د. خالد</button>`}</div>`;
    }).join("") : '<p class="muted" style="text-align:center;margin-top:30px">مفيش مخالفات في الفترة دي 👌</p>');
    $$("[data-vp]", box).forEach((b) => b.onclick = () => {
      vPrev = b.dataset.vp === "1";
      drawRVio();
    });
    $$("[data-vph]", box).forEach((b) => b.onclick = async () => {
      const d = await loadPhoto(b.dataset.vph);
      modal(d ? `<img class="fullimg" src="${d}">` : "<p>الصورة مش موجودة (ممكن اتمسحت)</p>");
    });
    $$("[data-rap]", box).forEach((b) => b.onclick = () => {
      const ref = b.dataset.rap, it = items.find((x) => x.k + ":" + x.id === ref);
      if (!it) return;
      const m = modal(`<h3>📝 طلب مراجعة من د. خالد</h3><p class="muted">${esc(it.o ? it.o.zone + " · " + it.o.voidReason : it.a.kind === "wait7" && it.a.warn ? w7Txt(it.a) : it.a.reason || "")}</p><label>اكتب السبب</label><textarea id="apT" rows="4" placeholder="ليه شايف إن المخالفة دي غلط؟"></textarea><button class="primary" style="width:100%;margin-top:8px" id="apGo">ابعت</button>`);
      $("#apGo", m).onclick = () => {
        var _a2, _b2;
        const t = $("#apT", m).value.trim();
        if (t.length < 5) return toast("اكتب السبب");
        m.remove();
        fire(B.add("appeals", { uid: ME.uid, name: ME.name, branch: ME.branch || "", period: P2, ref, orderId: ((_a2 = it.o) == null ? void 0 : _a2.id) || ((_b2 = it.a) == null ? void 0 : _b2.orderId) || "", what: it.o ? `${it.o.zone} · ${money(it.o.amount)} ج — ${it.o.voidReason}` : it.a.reason || "خصم وقت", text: t, status: "pending", ts: Date.now() }));
        toast("📝 اتبعت لد. خالد");
      };
    });
  }
  var myTr = myTr || [];
  function drawMyT() {
    var _a2;
    const bx = $("#boardBox");
    if (!bx || !(myTr == null ? void 0 : myTr.length) || (ME.branch || "فيصل") === "الحدايق") return;
    const op = drawMyT.o;
    (_a2 = bx.querySelector(".p2d")) == null ? void 0 : _a2.remove();
    bx.insertAdjacentHTML("beforeend", `<details class="p2d" ${op ? "open" : ""}><summary>🛵 طلعاتي (${myTr.length})</summary>${myTr.map((t) => tripRow(t, (rAp || []).filter((a) => a.ref === "t:" + t.id).sort((a, b) => b.ts - a.ts)[0], true)).join("")}</details>`);
    const d = bx.querySelector(".p2d");
    d.ontoggle = () => {
      drawMyT.o = d.open;
    };
    $$("[data-trap]", bx).forEach((b) => b.onclick = () => {
      const t = myTr.find((x) => x.id === b.dataset.trap);
      if (!t) return;
      const m = modal(`<h3>طلب إعادة نظر</h3><p class="muted">${esc(t.z)} · ${fmtT(t.st)} لـ ${fmtT(t.ret)}</p><label>اكتب السبب</label><textarea id="trT" rows="4"></textarea><button class="primary" style="width:100%;margin-top:8px" id="trGo">ابعت لد. خالد</button>`);
      $("#trGo", m).onclick = () => {
        const x = $("#trT", m).value.trim();
        if (x.length < 5) return toast("اكتب السبب");
        m.remove();
        fire(B.add("appeals", { uid: ME.uid, name: ME.name, branch: ME.branch || "", period: P, ref: "t:" + t.id, orderId: "", what: `طلعة ${t.z} (${fmtD(t.st)} ${fmtT(t.st)} لـ ${fmtT(t.ret)}، ${t.act} د والمفروض ${t.exp} د)`, text: x, status: "pending", ts: Date.now() }));
        toast("اتبعت لد. خالد");
      };
    });
  }
  if (pay2On(P, "فيصل") && (ME.branch || "فيصل") !== "الحدايق") sub(B.listenDoc("board", P + "|" + ME.uid + "|trips|live", (d) => {
    try {
      myTr = JSON.parse((d == null ? void 0 : d.trips) || "[]");
    } catch (e) {
      myTr = [];
    }
    drawMyT();
  }));
  if (ftOn(P, ME.branch) || ME.branch === "الحدايق" && pay2On(P, "الحدايق")) sub(B.listenDoc("board", P + "|" + ME.uid + "|trips|live", (d) => {
    try {
      ftTr = JSON.parse((d == null ? void 0 : d.trips) || "[]");
    } catch (e) {
      ftTr = [];
    }
    drawBoard();
  }));
  let boardPub = null, boardLive = null;
  const pickB = () => {
    var _a2;
    board = ((_a2 = boardLive == null ? void 0 : boardLive.rows) == null ? void 0 : _a2.length) && Date.now() - (boardLive.ts || 0) < 3 * 36e5 ? boardLive : boardPub;
    drawBoard();
    drawSum();
  };
  sub(B.listenDoc("board", P + "|" + (ME.branch || "فيصل"), (b) => {
    boardPub = b;
    pickB();
  }));
  sub(B.listenDoc("board", P + "|" + (ME.branch || "فيصل") + LIVE_K, (b) => {
    boardLive = b;
    pickB();
  }));
  sub(B.listen("orders", [["uid", "==", ME.uid], ["settled", "==", false]], (l) => {
    mine = l;
    drawCash();
    syncP();
    payWatch(l);
    drawRTr();
  }));
  sub(B.listen("handovers", [["uid", "==", ME.uid], ["settled", "==", false]], (l) => {
    hands = l;
    drawCash();
  }));
  const openRiderChat = (presetOrder) => openChat({ riderUid: ME.uid, riderName: ME.name, branch: ME.branch, side: "rider", orders: [...outs, ...dels, ...pOrders.filter((o) => o.tOut > Date.now() - 18 * 36e5)].filter((o, i, a) => a.findIndex((x) => x.id === o.id) === i).sort((a, b) => b.tOut - a.tOut), presetOrder });
  $("#chatBtn").onclick = () => openRiderChat(null);
  let knownM = null;
  sub(B.listen("messages", [["uid", "==", ME.uid], ["day", "==", workDay()]], (l) => {
    var _a2;
    const unread = l.filter((x) => x.from !== "rider" && !x.readRider);
    const bd = $("#chatBadge");
    if (bd) {
      bd.textContent = unread.length;
      bd.style.display = unread.length ? "" : "none";
    }
    if (knownM) {
      const fr = l.filter((x) => !knownM.has(x.id) && x.from !== "rider");
      if (fr.length) {
        beep();
        try {
          (_a2 = navigator.vibrate) == null ? void 0 : _a2.call(navigator, [200, 100, 200]);
        } catch (e) {
        }
        toast(`💬 ${fr[0].by}: ${fr[0].text || "📷 صورة"}`, "افتح", () => openRiderChat(null));
      }
    }
    knownM = new Set(l.map((x) => x.id));
  }));
  let pendP = [], pendA = [], knownP = null;
  const canL = [];
  const naSync = () => {
    naQ = queue || [];
    pendP = naLive(pendA);
  };
  sub(B.listen("prints", [["branch", "==", ME.branch || ""], ["day", "==", workDay()], ["taken", "==", false]], (l) => {
    pendA = l.filter((p) => p.day === workDay());
    const pf = pendA;
    if (pf.some((p) => p.heldFrom && !p.ck)) heldFill(pf).then(() => {
      if (pf === pendA && pf.some((p) => p.heldFrom && p.ck)) drawQ();
    });
    naSync();
    if (knownP && openShift) {
      const nw = pendP.filter((p) => !knownP.has(p.id));
      if (nw.length) {
        let mt = false;
        try {
          mt = myTurn();
        } catch (e) {
        }
        if (mt) loudStart(pendP.length, pendP.map((p) => ackK(p.id)));
        else alarm();
        toast(`🖨️ اتطبع أوردر — في الصيدلية ${pendP.length}`);
      }
    }
    if (!pendP.length && loudT) loudStop();
    knownP = new Set(pendA.map((p) => p.id));
    drawQ();
  }));
  let snoozeTill = 0;
  const naMine = () => {
    const m = naParse((queue || []).find((q) => q.uid === ME.uid) || {});
    Object.keys(m).forEach((k) => {
      if (!(Date.now() - m[k].at < 12 * 36e5)) delete m[k];
    });
    return m;
  };
  const naSave = (m) => {
    const v = JSON.stringify(m), q = (queue || []).find((x) => x.uid === ME.uid);
    if (q) q.na = v;
    naSync();
    drawQ();
    return B.set("queue", ME.uid, { uid: ME.uid, name: ME.name, branch: ME.branch || "", na: v }, true).catch((e) => {
      console.error(e);
      toast("مفيش نت — جرّب تاني");
    });
  };
  const NA_K = "naCall_" + ME.uid;
  let naM = null;
  const naModal = () => {
    if (naM && document.body.contains(naM)) return;
    let S = null;
    try {
      S = JSON.parse(localStorage.getItem(NA_K) || "null");
    } catch (e) {
    }
    if (!S || Date.now() - S.t0 > 20 * 6e4 || !pendP.some((p) => p.id === S.pid)) S = null;
    const keep = () => {
      try {
        S ? localStorage.setItem(NA_K, JSON.stringify(S)) : localStorage.removeItem(NA_K);
      } catch (e) {
      }
    };
    const m = naM = modal('<div id="naB"></div>');
    let iv = null;
    const box = () => $("#naB", m), stop = () => {
      clearInterval(iv);
      document.removeEventListener("visibilitychange", vis);
      if (naM === m) naM = null;
    };
    const good = () => S ? S.calls.filter((c) => c.d >= NA_SEC) : [], nNow = () => {
      var _a2;
      return (((_a2 = naOf(S.pid)) == null ? void 0 : _a2.n) || 0) + 1;
    }, needWa = () => nNow() === 1 || nNow() >= NA_MAX;
    const vis = () => {
      if (!S) return;
      const c = S.calls[S.calls.length - 1], w = S.wa && S.wa.d == null ? S.wa : null, o = w || (c && c.d == null ? c : null);
      if (!o) return;
      if (document.hidden) {
        o.h || (o.h = Date.now());
        keep();
        return;
      }
      if (!o.h) return;
      o.d = Math.round((Date.now() - o.h) / 1e3);
      if (w) {
        if (w.d < 3) {
          S.wa = null;
          toast("الرسالة لسه ما اتبعتتش — دوس تاني وابعتها");
        }
      } else if (c.d < NA_SEC) toast("المكالمة قفلت بسرعة ومتحسبتش — اتصل تاني");
      keep();
      draw();
    };
    const step1 = () => {
      box().innerHTML = `<h3>📞 اتصل بالعميل</h3><p class="muted" style="margin:0 0 8px">اكتب رقم الموبايل.</p><input id="naP" type="tel" inputmode="tel" dir="ltr" maxlength="16" placeholder="01xxxxxxxxx" style="font-size:22px;text-align:center;font-weight:800"><div id="naR" style="margin-top:8px"></div>`;
      const inp = $("#naP", m);
      inp.focus();
      inp.oninput = () => {
        const ph = cleanPhone(inp.value), R = $("#naR", m);
        if (!/^01\d{9}$/.test(ph)) {
          R.innerHTML = "";
          return;
        }
        const go = (p, nk2) => {
          S = { pid: p.id, inv: p.inv || "", ph, nk: nk2 ? 1 : 0, t0: Date.now(), calls: [] };
          keep();
          draw();
        };
        const hit = pendP.filter((p) => p.ck && p.ck === custKey(ph)).pop();
        if (hit) return go(hit, false);
        const nk = pendP.filter((p) => !p.ck);
        R.innerHTML = `<a class="big ok nacall" id="naAny" href="tel:${ph}">📞 اتصل</a>` + (nk.length ? `<p class="muted" style="margin:10px 0 4px">لو أوردره لسه في الصيدلية، اختار فاتورته:</p>${nk.map((p) => `<button class="big navy" style="margin:4px 0" data-nap="${p.id}">🧾 ${p.inv ? "فاتورة " + esc(p.inv) : "اتطبع " + fmtT(p.ts)}</button>`).join("")}` : "");
        $$("[data-nap]", m).forEach((b) => b.onclick = () => {
          const p = pendP.find((x) => x.id === b.dataset.nap);
          if (p) go(p, true);
        });
      };
    };
    const draw = () => {
      var _a2;
      if (!document.body.contains(m)) return stop();
      if (!S) return step1();
      if (!pendP.some((p) => p.id === S.pid)) {
        S = null;
        keep();
        m.remove();
        stop();
        return;
      }
      const g = good(), wait = g.length === 1 ? Math.max(0, NA_GAP - Math.floor((Date.now() - g[0].t) / 1e3)) : 0, n = nNow(), nw = needWa(), wd = ((_a2 = S.wa) == null ? void 0 : _a2.d) != null, called = S.calls.some((c2) => c2.d != null);
      const st = [[g[0], "📞 مكالمة"], ...nw ? [[wd && S.wa, "💬 واتساب"]] : [], [g[1], "📞 تاني"]];
      const act = !g.length ? `<a class="big ok nacall" id="naC" href="tel:${S.ph}">📞 اتصل</a>` : nw && !wd ? `<a class="big nacall nawa" id="naW" target="_blank" rel="noopener" href="https://api.whatsapp.com/send?phone=${waNum(S.ph)}&text=${encodeURIComponent(naWaText(n))}">💬 مردش — ابعتله واتساب</a>` : g.length < 2 ? wait ? `<button class="big" disabled style="opacity:.6">📞 اتصل تاني بعد ${wait} ث</button>` : `<a class="big ok nacall" id="naC" href="tel:${S.ph}">📞 اتصل تاني</a>` : `<button class="big" id="naOk" style="background:#6a3fb5;color:#fff">📵 مبيردش — ${n >= NA_MAX ? "يروح للدكتور يقرر" : "يرجع بعد ربع ساعة"}</button>`;
      box().innerHTML = `<h3>📞 ${S.inv ? "فاتورة " + esc(S.inv) : "العميل"} · <span dir="ltr">${S.ph}</span></h3><div class="nast">${st.map(([x, l]) => `<span class="${x ? "on" : ""}">${x ? `✓ ${l} ${fmtT(x.t)}` : l}</span>`).join("")}</div>${act}
        ${called ? '<button class="big nayes" id="naY">✅ رد — صوّر الريسيت</button>' : ""}<button class="ghost" style="width:100%;margin-top:2px" id="naX">إلغاء</button>`;
      const c = $("#naC", m);
      if (c) c.onclick = () => {
        S.calls = S.calls.filter((x) => x.d != null);
        S.calls.push({ t: Date.now(), d: null });
        keep();
      };
      const w = $("#naW", m);
      if (w) w.onclick = () => {
        S.wa = { t: Date.now(), d: null };
        keep();
      };
      const bye = () => {
        S = null;
        keep();
        m.remove();
        stop();
      };
      const y = $("#naY", m);
      if (y) y.onclick = () => {
        naPre = { ph: S.ph, t: Date.now() };
        bye();
        $("#cam").value = "";
        $("#cam").click();
      };
      $("#naX", m).onclick = bye;
      const ok = $("#naOk", m);
      if (ok) ok.onclick = () => {
        var _a3, _b2;
        const cur = pendA.find((p) => p.id === S.pid);
        if (!cur || naOn(cur)) {
          S = null;
          keep();
          m.remove();
          stop();
          return toast("الأوردر ده اتحرك خلاص");
        }
        const now = Date.now(), mm = naMine();
        mm[S.pid] = { n, at: now, ph: S.ph, pm: naPaused(cur, now), ...S.nk ? { nk: 1 } : {}, ...((_a3 = S.wa) == null ? void 0 : _a3.d) != null ? { wa: 1 } : {} };
        naSave(mm);
        const txt = `📵 ${S.ph} مبيردش — ${S.inv ? "فاتورة " + S.inv + " · " : ""}مرة ${n} من ${NA_MAX} · اتصل ${g.map((x) => `${fmtT(x.t)} (${x.d} ث)`).join(" و ")}${((_b2 = S.wa) == null ? void 0 : _b2.d) != null ? ` · 💬 فتح له رسالة واتساب ${fmtT(S.wa.t)}` : ""}${S.nk ? " · ⚠️ الرقم مش مقروء على الريسيت" : ""}${n >= NA_MAX ? " · الدكتور يقرر: يتلغي ولا يتأجل" : ""}`;
        fire(B.add("messages", { uid: ME.uid, riderName: ME.name, branch: ME.branch || "", day: workDay(), ts: now, from: "rider", by: ME.name, action: "noans", text: txt, orderPhone: S.ph, readStaff: false, readRider: true }));
        if (n >= NA_MAX) notifyStaff(ME.branch || "", `📵 ${ME.name} — عميل مبيردش ${n} مرات`, txt);
        S = null;
        keep();
        m.remove();
        stop();
        toast(n >= NA_MAX ? "📵 راح للدكتور يقرر" : "📵 هيرجع بعد ربع ساعة");
      };
    };
    document.addEventListener("visibilitychange", vis);
    iv = setInterval(() => {
      if (!document.body.contains(m)) return stop();
      if (S && good().length === 1 && !document.hidden) draw();
    }, 1e3);
    vis();
    draw();
  };
  const myTurn = () => {
    var _a2;
    return ((_a2 = queueView(queue || []).ready[0]) == null ? void 0 : _a2.uid) === ME.uid;
  };
  const pStart = (p) => {
    const me = myTurn() && (queue || []).find((q) => q.uid === ME.uid);
    return me ? Math.max(+p.ts, +me.since || 0, +me.backAt || 0) : +p.ts;
  };
  const lateP = () => {
    const thr = myTurn() ? W_WARN : PRINT_LATE;
    return pendP.filter((p) => Date.now() - pStart(p) > thr * 6e4 && Date.now() - p.ts < PRINT_MAX * 6e4);
  };
  let lastAlarm = 0;
  let ntfLast = "";
  const ntfSync = () => {
    var _a2;
    if (!openShift) return;
    const v = (NATIVE ? "app" : ((_a2 = window.Notification) == null ? void 0 : _a2.permission) || "none") + "|" + (audioOK ? 1 : 0);
    if (v === ntfLast) return;
    ntfLast = v;
    const [ntf, sd] = v.split("|");
    fire(B.set("queue", ME.uid, { ntf, snd: sd === "1" }, true));
  };
  const ackK = (id) => {
    var _a2;
    const me = (queue || []).find((q) => q.uid === ME.uid);
    return id + ":" + (+(me == null ? void 0 : me.since) || 0) + ":" + (+(me == null ? void 0 : me.backAt) || 0) + ":" + (((_a2 = naOf(id)) == null ? void 0 : _a2.n) || 0);
  };
  const turnCheck = () => {
    try {
      if (!openShift || loudT || !myTurn()) return;
      const un = pendP.filter((p) => !loudAck.has(ackK(p.id)));
      if (un.length) loudStart(pendP.length, pendP.map((p) => ackK(p.id)));
    } catch (e) {
    }
  };
  const ringT = setInterval(() => {
    var _a2;
    naSync();
    if (!pendP.length && loudT) loudStop();
    ntfSync();
    turnCheck();
    const lt = lateP();
    if (!lt.length) {
      drawQ();
      return;
    }
    const m = (Date.now() - Math.min(...lt.map(pStart))) / 6e4, msg = m < PRINT_LATE ? `الأوردر مستني من ${minT(Math.round(m))} — الدور عليك` : `فيه ${lt.length} أوردر مستني من ${Math.round(m)} دقيقة — ارجع بسرعة!`;
    if (m >= PRINT_LATE) ringServer(ME.branch || "", (queue || []).filter((q) => q.state === "ready" && q.uid !== ME.uid).map((q) => q.uid), msg);
    const meSt = (_a2 = (queue || []).find((q) => q.uid === ME.uid)) == null ? void 0 : _a2.state, away = meSt === "out" || meSt === "loading";
    if (openShift && Date.now() > snoozeTill && Date.now() - lastAlarm >= (away ? 18e4 : ringEvery(m))) {
      lastAlarm = Date.now();
      alarm(away ? null : msg);
      if (away) toast(msg);
    }
    drawQ();
  }, 5e3);
  registerPush(ME.branch);
  document.addEventListener("audiook", () => drawQ());
  sub(() => clearInterval(ringT));
  document.addEventListener("click", (e) => {
    if (e.target.id === "sndOn") {
      unlockAudio();
      setTimeout(() => {
        if (audioOK) {
          alarm();
          toast("🔊 الجرس شغّال — خلّي صوت الميديا عالي");
        } else toast("المتصفح لسه مانع الصوت — دوس تاني");
        drawQ();
      }, 400);
      try {
        if (window.Notification && Notification.permission === "default") Notification.requestPermission().then((p) => p === "granted" && registerPush(ME.branch));
      } catch (e2) {
      }
    }
    if (e.target.id === "snz") {
      snoozeTill = Date.now() + 2 * 6e4;
      toast("🔕 هيرن تاني بعد دقيقتين لو لسه محدش أخده");
      drawQ();
    }
  });
  function drawQ() {
    const l = queue || [];
    const me = l.find((x) => x.uid === ME.uid);
    const { ready } = queueView(l);
    const i = ready.findIndex((x) => x.uid === ME.uid);
    const lt = pendP.filter((p) => Date.now() - p.ts > PRINT_LATE * 6e4), lm = lt.length ? Math.round((Date.now() - Math.min(...lt.map((p) => p.ts))) / 6e4) : 0;
    const pm = pendP.length ? Math.round((Date.now() - Math.min(...pendP.map((p) => p.ts))) / 6e4) : 0;
    $("#topAlert").innerHTML = (openShift && !audioOK ? `<button class="big" style="background:#d64545;color:#fff;margin:0 0 6px;box-shadow:none" id="sndOn">🔊 دوس هنا علشان جرس الأوردرات يشتغل</button>` : "") + (openShift || pendP.length ? `<div class="phalf">` : "") + (lt.length ? `<div class="pbar late pbig"><div class="pnum">${pendP.length}</div><div><div class="ptxt">${pendP.length === 1 ? "أوردر" : "أوردرات"} في الصيدلية 🚨</div><div class="psub">أقدم من <b>${lm} د</b> — ارجع بسرعة!${Date.now() < snoozeTill || lm >= 15 ? "" : ' <button class="sm" id="snz" style="background:#fff;color:#d64545;margin-inline-start:6px">🔕 دقيقتين</button>'}</div></div></div>` : pendP.length ? `<div class="pbar pbig"><div class="pnum">${pendP.length}</div><div><div class="ptxt">${pendP.length === 1 ? "أوردر" : "أوردرات"} في الصيدلية 📦</div>${pm >= 1 ? `<div class="psub">أقدم من <b>${pm} د</b></div>` : ""}</div></div>` : openShift ? `<div class="pbar pbig pzero"><div class="pnum">0</div><div class="ptxt">مفيش أوردرات في الصيدلية</div></div>` : "") + (openShift || pendP.length ? `<div class="pturn ${i === 0 ? "pme" : ""}"><div class="pt-l">🚦 الدور على</div><div class="pt-n">${i === 0 ? "إنت 👈" : ready.length ? esc(ready[0].name) : "—"}</div><div class="pt-s">${i > 0 ? `دورك رقم ${i + 1}` : i === 0 ? ready.length > 1 ? `بعدك: ${esc(ready[1].name)}` : "مفيش حد بعدك" : ready.length ? "" : "مفيش مندوب في الصيدلية"}</div></div></div>` : "");
    const brkBtn = openShift && (me == null ? void 0 : me.state) === "ready" ? `<button class="brks" id="brkGo">🍽️ باكل — عدّي الدور</button>` : openShift && (me == null ? void 0 : me.state) === "break" ? `<div class="brkon"><div>🍽️ بريك أكل من <b>${Math.max(0, Math.round((Date.now() - (+me.since || Date.now())) / 6e4))} د</b> — بترجع الدور لوحدك بعد ١٠ د</div><button class="brkb back" id="brkBack">✅ خلصت — رجّعني مكاني في الدور</button></div>` : "";
    {
      const pt = $("#topAlert .pturn");
      if (pt && (me == null ? void 0 : me.state) === "ready") pt.insertAdjacentHTML("beforeend", brkBtn);
      else $("#topAlert").insertAdjacentHTML("beforeend", brkBtn);
    }
    $("#qBox").innerHTML = queueCardHTML(l, ME.uid, pendP) + (i >= 0 ? `<p style="margin:8px 0 0;font-weight:800;color:var(--orink)">${i === 0 ? "👈 الدور عليك" : `دورك: رقم ${i + 1}`}</p>` : "");
    if (openShift) {
      const L2 = naList(pendA);
      $("#topAlert").insertAdjacentHTML("beforeend", `<div class="nabox"><button class="nabtn" id="naGo">📞 اتصل بالعميل</button>${L2.map(({ p, e }) => `<div class="nar"><span>📵 ${p.inv ? "فاتورة " + esc(p.inv) : fmtT(p.ts)} · …${esc(String(e.ph || "").slice(-4))} · ${e.n >= NA_MAX ? "عند الدكتور يقرر" : "يرجع " + fmtT(naEnd(e))}</span>${e.uid === ME.uid ? `<button class="sm ok" data-naoff="${p.id}">✅ رد</button>` : `<small>${esc(e.by)}</small>`}</div>`).join("")}</div>`);
    }
    {
      const ng = $("#naGo");
      if (ng) ng.onclick = () => naModal();
      $$("[data-naoff]").forEach((b) => b.onclick = () => {
        const m = naMine(), e = m[b.dataset.naoff];
        if (!e) return;
        e.off = Date.now();
        naSave(m);
        toast("✅ رجع للمستني");
      });
    }
    const bg = $("#brkGo");
    if (bg) bg.onclick = () => {
      if (!confirm("هتاكل؟ الدور هيروح للي بعدك لحد ما ترجع، وده بيتسجّل عند د. خالد.")) return;
      fire(B.set("queue", ME.uid, { state: "break", since: Date.now(), brkFrom: me.since || 0 }, true));
      loudStop();
      toast("🍽️ بالهنا — الدور راح للي بعدك");
    };
    const bb = $("#brkBack");
    if (bb) bb.onclick = () => {
      fire(B.set("queue", ME.uid, { state: "ready", since: +me.brkFrom || Date.now(), backAt: Date.now() }, true));
      toast("✅ رجعت للدور في نفس مكانك");
    };
    $("#qBox").style.display = "none";
  }
  sub(B.listen("queue", [["branch", "==", ME.branch || ""]], (l) => {
    queue = l;
    naSync();
    drawQ();
    drawBack();
  }));
  sub(compListen(ME.branch || "", compShow));
  const GPS_OFF_MIN = 5, STOP_MIN = 8, STOP_M = 60;
  let gpsOffSince = null, gpsVid = null, gpsModal = null, lastGpsAlarm = 0;
  let anchor = null, stopAsked = null;
  const vio = (id, data) => fire(B.set("violations", id, { uid: ME.uid, name: ME.name, branch: ME.branch || "", day: workDay(), period: periodOf(), ...data }, true));
  const nearBranch = (pos) => {
    const bl = BRANCH_LOC[ME.branch];
    return bl && (pos == null ? void 0 : pos.lat) ? dist(pos, { lat: bl[0], lng: bl[1] }) < 250 : false;
  };
  const onTrip = () => outs.some((o) => o.tDep && !o.voided) || dels.length > 0;
  function gpsCheck() {
    if (!openShift) {
      gpsOffSince = null;
      return;
    }
    const off = gpsState !== "on" || !lastPosTs || Date.now() - lastPosTs > GPS_OFF_MIN * 6e4;
    if (!off) {
      if (gpsVid) {
        vio(gpsVid, { end: Date.now(), dur: Math.round((Date.now() - gpsOffSince) / 6e4) });
        gpsVid = null;
      }
      gpsOffSince = null;
      gpsModal == null ? void 0 : gpsModal.remove();
      gpsModal = null;
      return;
    }
    gpsOffSince || (gpsOffSince = lastPosTs && Date.now() - lastPosTs > GPS_OFF_MIN * 6e4 ? lastPosTs : Date.now());
    const mins2 = Math.round((Date.now() - gpsOffSince) / 6e4);
    if (mins2 < GPS_OFF_MIN) return;
    gpsVid || (gpsVid = `gps_${ME.uid}_${gpsOffSince}`);
    vio(gpsVid, { type: "gps", start: gpsOffSince, dur: mins2, src: "app" });
    if (GPS_ALERT && (!gpsModal || !document.body.contains(gpsModal))) gpsModal = modal(`<div style="text-align:center"><div style="font-size:54px">📍🚫</div><h3 style="color:var(--bad)">اللوكيشن عندك مقفول من ${mins2} دقيقة!</h3><p style="font-weight:700">ده مخالف لنظام الشغل، والمدة دي بتتسجّل عند المدير وممكن يتخصم منك.</p><p class="muted">افتح اللوكيشن من إعدادات الموبايل وخلّي التطبيق مفتوح.</p><button class="big primary" id="gpsFix">✅ فتحته</button></div>`);
    gpsModal && $("#gpsFix", gpsModal) && ($("#gpsFix", gpsModal).onclick = () => {
      stopTracking();
      startTracking();
      toast("بنشغّل اللوكيشن…");
      gpsModal.remove();
      gpsModal = null;
    });
    if (GPS_ALERT && Date.now() - lastGpsAlarm > 6e4) {
      lastGpsAlarm = Date.now();
      alarm(`اللوكيشن مقفول من ${mins2} دقيقة — افتحه حالًا`);
    }
  }
  const stopHook = (pos) => {
    if (!openShift || !onTrip() || nearBranch(pos)) {
      anchor = null;
      return;
    }
    if (!anchor || dist(anchor, pos) > STOP_M) anchor = { lat: pos.lat, lng: pos.lng, since: Date.now() };
  };
  posHooks.push(stopHook);
  sub(() => {
    posHooks = posHooks.filter((h) => h !== stopHook);
  });
  function stopCheck() {
    if (!anchor && openShift && onTrip() && lastPos && !nearBranch(lastPos)) anchor = { lat: lastPos.lat, lng: lastPos.lng, since: lastPosTs };
    if (!anchor || !openShift || !onTrip()) return;
    const mins2 = Math.round((Date.now() - anchor.since) / 6e4);
    if (mins2 < STOP_MIN || stopAsked === anchor.since) return;
    stopAsked = anchor.since;
    const vid = `stop_${ME.uid}_${anchor.since}`, ph = outs.some((o) => o.tDep && !o.tDel) ? "رايح" : "راجع";
    vio(vid, { type: "stop", start: anchor.since, dur: mins2, lat: anchor.lat, lng: anchor.lng, phase: ph, reply: "", noReply: false });
    alarm(`إنت واقف من ${mins2} دقيقة — إيه اللي موقفك؟`);
    const R = ["🏠 عند العميل ومستنيه", "🚦 زحمة", "🏍️ مشكلة في الموتوسيكل", "⛽ بموّن بنزين", "📞 بكلّم العميل/الصيدلية", "✏️ حاجة تانية"];
    const m = modal(`<div style="text-align:center"><div style="font-size:54px">🛑</div><h3 style="color:var(--bad)">إنت واقف بقالك ${mins2} دقيقة وإنت ${ph}!</h3><p style="font-weight:700">اتحرك لو مفيش حاجة — وقولّنا إيه اللي موقفك:</p></div>${R.map((r, i) => `<button class="big" style="margin:6px 0;background:#fff;border:2px solid var(--line);color:var(--navy);box-shadow:none" data-sr="${i}">${r}</button>`).join("")}<textarea id="srt" placeholder="اكتب السبب (لو اخترت حاجة تانية)" style="display:none;min-height:60px"></textarea><button class="big navy" id="srs" style="display:none">ابعت</button>`);
    const t0 = Date.now(), noRep = setTimeout(() => {
      vio(vid, { noReply: true });
    }, 3 * 6e4);
    const send = (txt) => {
      clearTimeout(noRep);
      vio(vid, { reply: txt, replyTs: Date.now(), replyMin: Math.round((Date.now() - t0) / 6e4), noReply: false });
      m.remove();
      toast("اتبعت ✅ — خلّي بالك من الوقت");
    };
    $$("[data-sr]", m).forEach((b) => b.onclick = () => {
      const i = +b.dataset.sr;
      if (i === R.length - 1) {
        $("#srt", m).style.display = "";
        $("#srs", m).style.display = "";
        $("#srt", m).focus();
      } else send(R[i]);
    });
    $("#srs", m).onclick = () => {
      const t = $("#srt", m).value.trim();
      if (!t) return toast("اكتب السبب");
      send("✏️ " + t);
    };
  }
  const discT = setInterval(() => {
    gpsCheck();
    stopCheck();
  }, 2e4);
  sub(() => clearInterval(discT));
  drawZones();
  ticker = setInterval(() => {
    drawShift();
    drawOrders();
    drawSum();
    drawCash();
  }, 6e4);
  $("#newOrder").onclick = async () => {
    if (!openShift) {
      if (!confirm("الشيفت مقفول. أبدأ الشيفت دلوقتي؟")) return;
      if (!await startShift()) return;
    }
    $("#cam").value = "";
    $("#cam").click();
  };
  $("#cam").onchange = async (e) => {
    var _a2;
    try {
      if ((_a2 = e.target.files) == null ? void 0 : _a2.length) autoBack(Date.now(), "photo");
    } catch (e2) {
    }
    const f = e.target.files[0];
    if (!f) return;
    let data;
    try {
      data = await compress(f);
    } catch (err) {
      return toast(err.message);
    }
    newOrderSheet(data, pOrders, async ({ z, amount, ret, pay, payReq, cust, phone, dep, depBy }) => {
      var _a3, _b2;
      const cur = [...outs, ...dels].filter((o) => !o.voided), nd = dirOf(z.n), other = [...new Set(cur.map((o) => dirOf(o.zone)).filter((d) => d && d !== nd))];
      if (nd && other.length && !confirm(`⚠️ الأوردر ده اتجاه "${nd}" وانت معاك اتجاه "${other.join(" + ")}".
القاعدة: اتجاه واحد في الطلعة. تسجله برضه؟ (هيوصل تنبيه للمدير)`)) return;
      const now = Date.now();
      const id = B.newId();
      thumbs[id] = data;
      fire(B.set("photos", id, { uid: ME.uid, branch: ME.branch || "", data, period: periodOf(now), ts: now, pub: true }));
      if (!outs.some((o) => !o.tDep) || ((_a3 = queue.find((q) => q.uid === ME.uid)) == null ? void 0 : _a3.state) === "ready") setQ("loading");
      const again = rePrint([...canL, ...pOrders], phone, pendA) || await heldHit(phone, amount, ME.branch || "", pendA), pr = again || pickPrint(pendP.length ? [...pendA.filter((p) => naOn(p) && p.ck && p.ck === custKey(phone)), ...pendP.map((p) => pendA.find((x) => x.id === p.id) || p)] : pendA, phone, amount);
      const zpk = z.n;
      let zrN = "";
      const prZ = (ME.branch || "") === "الحدايق" && (pr == null ? void 0 : pr.ck) && pr.ck === custKey(phone) ? pr.zr || pr._zr || "" : "";
      if (prZ) {
        const n = prZ.length > 2 ? prZ : "منطقة " + prZ, q = (CFG.zones || []).find((x) => x.n === n && zBr(x) === "الحدايق");
        if (q) zrN = q.n;
        if (q && q.n !== z.n) {
          const pk = z.n, sh = (x) => esc(x.replace("منطقة ", ""));
          setTimeout(() => {
            const wm = modal(`<div style="text-align:center"><div style="font-size:46px">🧾</div><h3>المنطقة غير اللي على الريسيت</h3><div class="zc3" style="grid-template-columns:1fr 1fr"><div><small>الريسيت</small><b>${sh(q.n)}</b><i>${zoneCash(q.n)} ج</i></div><div class="df"><small>اختيارك</small><b>${sh(pk)}</b><i>${zoneCash(pk)} ج</i></div></div><p style="font-weight:800;margin:6px 0">اتحسبت ${sh(q.n)}، ووصلت لد. خالد</p><p class="muted">لو العميل غيّر عنوانه اطلب تغيير المنطقة</p></div><button class="big navy" id="wzOk">تمام</button>`);
            $("#wzOk", wm).onclick = () => wm.remove();
          }, 500);
          notifyStaff("__admin__", `🧾 ${ME.name} اختار منطقة غير الريسيت`, `الريسيت ${q.n} (${zoneCash(q.n)} ج)، واختار ${pk} (${zoneCash(pk)} ج) · اتحسبت على الريسيت`);
          z = q;
        }
      }
      if (pr && !again) {
        pr._claimed = true;
        fire(B.set("prints", pr.id, { taken: true, takenAt: now, takenBy: ME.name, takenUid: ME.uid, orderId: id, zone: z.n }, true));
      }
      const track = newTrack();
      let custLoc = null, zConf = null;
      if (phone) {
        const c = await B.get("customers", phone).catch(() => null);
        custLoc = (c == null ? void 0 : c.loc) || ((c == null ? void 0 : c.dloc) ? { ...c.dloc, fromDel: true } : null);
        if ((c == null ? void 0 : c.zone) && c.zone !== z.n) zConf = { prev: c.zone, prevBy: c.zoneBy || "", prevAt: c.last || 0 };
        fire(B.set("customers", phone, { phone, zone: z.n, zoneBy: ME.name, branch: ME.branch || "", count: ((c == null ? void 0 : c.count) || 0) + 1, last: now, ...cust ? { name: cust } : {} }, true));
      }
      fire(B.set("track", track, { uid: ME.uid, branch: ME.branch || "", zone: z.n, rider: (ME.name || "").split(" ")[0], status: "prep", ph: id, tOut: now, day: workDay(), phone: phone || "", eta: etaMin({ zone: z.n, branch: ME.branch, custLoc }), updated: now, ...custLoc ? { custLat: custLoc.lat, custLng: custLoc.lng, custSaved: true } : {} }));
      if (phone) rcptFor(phone, amount, ME.branch || "").then((rp) => {
        if (rp) fire(B.set("track", track, { rp }, true));
      }).catch(() => {
      });
      if (zConf) notifyStaff("__admin__", `⚠️ اختلاف منطقة — ${phone}`, `${ME.name} سجّله ${z.n} · قبل كده ${zConf.prev}${zConf.prevBy ? " (" + zConf.prevBy + ")" : ""}`);
      fire(B.set("orders", id, { track, rcp: true, ...(ME.branch || "") === "الحدايق" ? { zr: zrN, zpk } : {}, ...zConf ? { zoneConflict: zConf } : {}, ...custLoc ? { custLoc } : {}, uid: ME.uid, name: ME.name, branch: ME.branch || "", zone: z.n, pts: z.p, amount, pay, ...payReq ? { payReq } : {}, ...dep > 0 ? { dep, depBy, depOk: null } : {}, cust: cust || "", phone, ret, settled: false, status: "out", tOut: now, tDel: null, tRet: null, period: periodOf(now), day: workDayOf(now), voided: false, locOut: lastPos || null, printId: (pr == null ? void 0 : pr.id) || "", printWait: pr && !again ? Math.max(0, Math.round((now - pr.ts - (FAISAL === "new" && pr.ck && custKey(((_b2 = naOf(pr.id)) == null ? void 0 : _b2.ph) || "") !== pr.ck ? 0 : naPaused(pr, now))) / 6e4)) : null, noPrint: !pr }));
      if (pay === "paid") qcPaid({ id, branch: ME.branch, phone, cust, zone: z.n, amount, name: ME.name, tOut: now }, ME.name);
      if (payReq) fire(B.add("messages", { uid: ME.uid, riderName: ME.name, branch: ME.branch || "", day: workDay(), ts: now, from: "rider", by: ME.name, action: "transfer", text: payReq === PAIDK ? `✅ الأوردر خالص، العميل دافع قبل كده — ${z.n} (${money(amount - ret)} ج). أكّدوا` : `💳 العميل هيدفع ${payReq} — ${z.n} (${money(amount - ret)} ج). أكّدوا لما التحويل يوصل`, orderId: id, orderZone: z.n, orderAmount: amount, orderTime: now, orderPhone: phone, readStaff: false, readRider: true }));
      toast(`اتسجّل: ${z.n} · ${money(amount)} ج`, "➕ ريسيت تاني", () => {
        $("#cam").value = "";
        $("#cam").click();
      });
      drawOrders();
    }, (ME.branch || "") === "الحدايق" && pay2On(periodOf(), "الحدايق") ? async (ph) => {
      const ck = custKey(ph);
      if (!ck) return "";
      const p = [...pendA].filter((x) => x.ck === ck).sort((a, b) => b.ts - a.ts)[0];
      return hzName(await hzRead(p));
    } : null);
  };
}
const RIDER_QUICK = ["📞 العميل مش بيرد", "⏳ مستني العميل", "📍 العنوان مش واضح — ابعتولي اللوكيشن", "☎️ ابعتولي رقم العميل", "↩️ العميل رافض / هيرجّع حاجة", "🛵 الطريق زحمة — هتأخر شوية"];
const STAFF_QUICK = ["✓ تمام", "📞 هنكلم العميل دلوقتي", "⏳ استنى 5 دقايق", "🏠 ارجع الصيدلية", "📍 العنوان: ", "☎️ رقم العميل: "];
const linkify = (t) => esc(t).replace(/(https?:\/\/[^\s<]+)|(\+?\d[\d\s-]{8,}\d)/g, (m, u) => {
  if (u) return `<a href="${u}" target="_blank">${u}</a>`;
  const n = m.replace(/[\s-]/g, ""), p = n.replace(/^\+?20(?=1\d{9}$)/, "0");
  return waSide() && /^01[0125]\d{8}$/.test(p) ? waTel(p) : `<a href="tel:${n}">${m}</a>`;
});
function chatHTML(msgs, meSide, orders = []) {
  return msgs.sort((a, b) => a.ts - b.ts).map((m) => {
    const mine = m.from === meSide || meSide === "staff" && m.from === "admin";
    return `<div style="display:flex;justify-content:${mine ? "flex-start" : "flex-end"};margin:3px 0"><div class="wab ${mine ? "me" : ""}">
      <div class="wam">${esc(m.by || "")} · ${fmtT(m.ts)}</div>
      ${m.orderId ? `<div data-ord="${m.orderId}" style="display:flex;gap:6px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:8px;padding:4px;margin:3px 0;cursor:pointer"><img data-ph-id="${m.orderId}" style="width:34px;height:44px;object-fit:cover;border-radius:4px;background:#eee" alt=""><div style="font-size:13px"><b>🧾 ${esc(m.orderZone)}</b>${m.orderAmount != null ? ` · ${money(m.orderAmount)} ج` : ""}${m.orderTime ? `<br><span class="muted">صوّره ${fmtT(m.orderTime)}</span>` : ""}</div></div>${(() => {
      var _a2;
      const ph = m.orderPhone || ((_a2 = orders.find((o) => o.id === m.orderId)) == null ? void 0 : _a2.phone);
      return ph ? `<div style="display:flex;gap:6px;align-items:center;margin:2px 0 4px">${telLink(ph)}${meSide === "rider" ? `<a href="https://api.whatsapp.com/send?phone=${waNum(ph)}" target="_blank" class="pill" style="background:#25D366;color:#fff;text-decoration:none">📲 واتساب</a>` : ""}</div>` : "";
    })()}` : ""}
      ${m.text ? `<div>${linkify(m.text)}</div>` : ""}${m.photo ? `<img src="${m.photo}" style="max-width:100%;border-radius:8px;margin-top:4px" data-zoom>` : ""}
      ${["transfer", "cancel", "zone"].includes(m.action) && meSide === "staff" && m.orderId ? `<div data-req="${m.orderId}" style="margin-top:4px"></div>` : ""}
      ${mine && m.action !== "departed" ? (() => {
      const rd = m.from === "rider" ? m.readStaff : m.readRider;
      return `<div style="font-size:10.5px;color:${rd ? "#34b7f1" : "#9aa3b2"};font-weight:400;margin-top:1px;text-align:left">${rd ? "✓✓ اتقرأت" : "✓ لم تُقرأ بعد"}</div>`;
    })() : ""}</div></div>`;
  }).join("") || '<p class="muted" style="text-align:center">مفيش رسايل النهارده</p>';
}
function openChat({ riderUid, riderName, branch, side, orders = [], presetOrder = null, onTransferOk }) {
  const day = workDay();
  const curRun = orders.filter((o) => !o.voided && o.status !== "returned");
  const chipOrders = (curRun.length ? curRun : orders.filter((o) => !o.voided)).slice(0, 6);
  let selOrd = presetOrder || (chipOrders.length === 1 && curRun.length === 1 ? chipOrders[0].id : "");
  const m = modal(`<h3>💬 ${side === "rider" ? "الصيدلية" : esc(riderName)}</h3><div id="cBody" class="wabody"></div>
    <div class="chips chips1" style="margin:6px 0" id="cQuick">${(side === "rider" ? RIDER_QUICK : STAFF_QUICK).map((q, i) => `<button class="chip" data-q="${i}">${esc(q)}</button>`).join("")}${side === "rider" ? '<button class="chip" data-q="trf" style="border-color:var(--orange)">💳 تغيير الدفع (انستاباي / فيزا / خالص)</button>' : ""}</div>
    ${chipOrders.length ? `<div class="muted" style="font-size:13px;margin-bottom:4px">عن أوردر؟ دوس عليه (لو مش عن أوردر سيبه)</div><div class="chips chips1" id="cOrds" style="margin-bottom:6px">${chipOrders.map((o) => `<button class="chip" data-o="${o.id}">🧾 ${esc(o.zone)} · ${money(o.amount)}</button>${side !== "rider" && o.phone ? `<span style="font-size:13px;align-self:center;margin-inline-end:8px">${waTel(o.phone)}</span>` : ""}`).join("")}</div>` : ""}
    <form class="row" id="cForm" autocomplete="off"><input id="cTxt" placeholder="اكتب رسالة… (Enter = إرسال)" enterkeyhint="send" style="flex:4"><button type="button" class="sm" id="cPic" style="flex:0 0 auto">📷</button><button type="submit" class="primary" id="cSend" style="flex:0 0 auto">إرسال</button></form><input type="file" accept="image/*" id="cFile" hidden>`);
  let msgs = [];
  const f = side === "rider" ? [["uid", "==", riderUid], ["day", "==", day]] : [["uid", "==", riderUid], ["day", "==", day]];
  const un = B.listen("messages", f, (l) => {
    msgs = l;
    const body = $("#cBody", m);
    if (!body) return;
    body.innerHTML = chatHTML(side === "staff" ? msgs.filter((m2) => !(m2.from === "rider" && m2.action)) : msgs, side, orders);
    fillThumbs(body);
    const toEnd = () => {
      body.scrollTop = body.scrollHeight;
    };
    toEnd();
    requestAnimationFrame(toEnd);
    setTimeout(toEnd, 300);
    setTimeout(toEnd, 1e3);
    $$("img", body).forEach((i) => i.addEventListener("load", toEnd, { once: true }));
    $$("[data-ord]", body).forEach((d) => d.onclick = () => {
      const o = orders.find((x) => x.id === d.dataset.ord);
      if (o) receiptModal(o, side === "staff");
    });
    $$("[data-zoom]", body).forEach((i) => i.onclick = () => modal(`<img class="fullimg" src="${i.src}">`));
    {
      const seen = /* @__PURE__ */ new Set();
      [...$$("[data-req]", body)].reverse().forEach((d) => {
        const id = d.dataset.req;
        if (seen.has(id)) return;
        seen.add(id);
        const o = orders.find((x) => x.id === id);
        if (o) d.innerHTML = reqHTML(o);
        else B.get("orders", id).then((x) => {
          if (!x) return;
          const oo = { id, ...x };
          orders.push(oo);
          d.innerHTML = reqHTML(oo);
          bindReq(d, (i) => orders.find((y) => y.id === i), (o2) => send(o2.voided ? `✓ استلمت الأوردر الملغي — ${o2.zone}` : `✓ تمام — ${o2.zone}`, o2.id));
        }).catch(() => {
        });
      });
      bindReq(body, (id) => orders.find((x) => x.id === id), (o) => send(o.voided ? `✓ استلمت الأوردر الملغي — ${o.zone}` : `✓ تمام — ${o.zone}`, o.id));
    }
    l.filter((x) => side === "rider" ? x.from !== "rider" && !x.readRider : x.from === "rider" && !x.readStaff).forEach((x) => fire(B.set("messages", x.id, side === "rider" ? { readRider: true } : { readStaff: true }, true)));
  });
  const close = () => {
    un();
  };
  const obs = new MutationObserver(() => {
    if (!document.body.contains(m)) {
      close();
      obs.disconnect();
    }
  });
  obs.observe(document.body, { childList: true });
  const send = (text, orderId, extra = {}) => {
    const o = orders.find((x) => x.id === (orderId != null ? orderId : selOrd));
    if (side === "rider") notifyStaff(branch || "", `💬 ${riderName}${o ? " — " + o.zone : ""}`, text || (extra.photo ? "📷 صورة" : ""));
    fire(B.add("messages", { uid: riderUid, riderName, branch: branch || "", day, ts: Date.now(), from: side, by: ME.name, text: text || "", orderId: (o == null ? void 0 : o.id) || "", orderZone: (o == null ? void 0 : o.zone) || "", orderAmount: o ? +o.amount || 0 : null, orderTime: (o == null ? void 0 : o.tOut) || null, orderPhone: (o == null ? void 0 : o.phone) || "", readStaff: side !== "rider", readRider: side === "rider", ...extra }));
  };
  const paintSel = () => $$("[data-o]", m).forEach((b) => b.classList.toggle("sel", b.dataset.o === selOrd));
  $$("[data-o]", m).forEach((b) => b.onclick = () => {
    selOrd = selOrd === b.dataset.o ? "" : b.dataset.o;
    paintSel();
  });
  paintSel();
  $("#cForm", m).onsubmit = (e) => {
    e.preventDefault();
    const t = $("#cTxt", m).value.trim();
    if (!t) return;
    send(t);
    $("#cTxt", m).value = "";
    $("#cTxt", m).focus();
  };
  $$("[data-q]", m).forEach((b) => b.onclick = () => {
    if (b.dataset.q === "trf") {
      const o = orders.find((x) => x.id === selOrd);
      if (!o) return toast("دوس على الأوردر الأول (فوق خانة الكتابة)");
      payChangeModal(o, (meth, cust) => {
        fire(B.set("orders", o.id, { payReq: meth, payReqCust: cust || "" }, true));
        o.payReq = meth;
        send(meth === "كاش" ? `💵 العميل هيدفع كاش — ${o.zone}` : meth === "خالص" ? `✅ الأوردر خالص (${cust}) — ${o.zone}. أكّدوا` : meth === PAIDK ? `✅ الأوردر خالص، العميل دافع قبل كده — ${o.zone} (${money(o.amount - (o.ret || 0))} ج). أكّدوا` : `💳 العميل هيدفع ${meth} — ${o.zone} (${money(o.amount - (o.ret || 0))} ج). أكّدوا لما التحويل يوصل`, o.id, { action: "transfer" });
      });
      return;
    }
    const q = (side === "rider" ? RIDER_QUICK : STAFF_QUICK)[+b.dataset.q];
    if (q.endsWith(": ")) {
      $("#cTxt", m).value = q;
      $("#cTxt", m).focus();
      return;
    }
    send(q);
  });
  $("#cPic", m).onclick = () => {
    $("#cFile", m).value = "";
    $("#cFile", m).click();
  };
  $("#cFile", m).onchange = async (e) => {
    const fl = e.target.files[0];
    if (!fl) return;
    try {
      const d = await compress(fl);
      send($("#cTxt", m).value.trim(), void 0, { photo: d });
      $("#cTxt", m).value = "";
    } catch (er) {
      toast(er.message);
    }
  };
}
const photoP = {};
const loadPhoto = (id) => photoP[id] || (photoP[id] = B.get("photos", id).then((p) => (p == null ? void 0 : p.data) || "").catch(() => ""));
const fillThumbs = (root) => $$("[data-ph-id]", root).forEach(async (im) => {
  const d = await loadPhoto(im.dataset.phId);
  if (d) im.src = d;
});
const payPill = (o) => (o.pay === "paid" ? `<span class="pill o">⚠️ خالص نتيجة خطأ · ${esc(o.cust || "")}</span>` : o.pay === "transfer" ? `<span class="pill g">${String(o.transferBy || "").includes("🏦") ? "🏦 وصل البنك" : "💳 " + esc(o.payMethod || "تحويل")} ✓</span>` : o.payReq ? `<span class="pill o">💳 ${esc(o.payReq)} — مستني تأكيد</span>` : '<span class="pill">كاش</span>') + (o.ret ? ` <span class="pill r">مرتجع ${money(o.ret)}</span>` : "");
const reviewLine = (o) => o.reviewed === "ok" ? `<div class="okt">✓ راجعها ${esc(o.reviewedBy || "")}</div>` : o.reviewed === "issue" ? `<div class="late">⚠️ ${esc(o.reviewedBy || "")}: ${esc(o.reviewNote || "")}</div>` : "";
const tbClass = (o) => o.voided ? "void" : o.reviewed === "ok" ? "ok" : o.reviewed === "issue" ? "iss" : "pend";
const STATUS = { out: "مع المندوب", delivered: "اتسلّم", returned: "رجع الصيدلية", canceled: "العميل لغاه" };
const setReview = (o, v, note) => fire(B.set("orders", o.id, v ? { reviewed: v, reviewedBy: ME.name, reviewedAt: Date.now(), reviewNote: note || "" } : { reviewed: null, reviewedBy: "", reviewedAt: null, reviewNote: "" }, true));
function dupModal(o) {
  const m = modal(`<h3>📸 متصوّر مرتين</h3><p class="muted">${esc(o.zone)} · ${money(o.amount)} ج · ${esc(o.name)} · صوّر ${fmtT(o.tOut)}</p><div id="dpL"><p class="muted">بيدوّر على الأصلي…</p></div>`);
  B.query("orders", [["period", "==", o.period], ["amount", "==", o.amount]]).then((l) => {
    const box = $("#dpL", m);
    if (!box) return;
    l = l.filter((x) => x.id !== o.id && !x.voided && x.status !== "canceled" && Math.abs(x.tOut - o.tOut) < 864e5).sort((a, b) => (b.uid === o.uid) - (a.uid === o.uid) || Math.abs(a.tOut - o.tOut) - Math.abs(b.tOut - o.tOut));
    if (!l.length) {
      box.innerHTML = `<p class="late">مفيش أوردر تاني بقيمة ${money(o.amount)} ج في نفس اليوم — يبقى مش متصوّر مرتين.</p>`;
      return;
    }
    box.innerHTML = `<p style="margin:0 0 6px"><b>اختار الأوردر الأصلي اللي هيفضل:</b></p>` + l.map((x) => `<button data-dp="${x.id}" style="width:100%;display:flex;gap:10px;align-items:center;text-align:start;margin-top:6px"><img data-ph-id="${x.id}" class="acth" style="width:44px;height:58px" alt=""><span><b>${esc(x.name)}</b> · ${esc(x.zone)} · ${money(x.amount)} ج<br><small>صوّر ${fmtT(x.tOut)}${x.phone ? ` · <span dir="ltr">${esc(x.phone)}</span>` : ""}</small></span></button>`).join("");
    fillThumbs(box);
    $$("[data-dp]", box).forEach((b) => b.onclick = async () => {
      const x = l.find((y) => y.id === b.dataset.dp);
      if (!x || !confirm(`الأوردر ده (${o.zone} · ${money(o.amount)} ج · صوّر ${fmtT(o.tOut)}) هيتشال من حساب ${o.name}، والأصلي بتاع ${x.name} (صوّر ${fmtT(x.tOut)}) هيفضل. تمام؟`)) return;
      const d = { voided: true, dupOf: x.id, dupBy: ME.name, dupAt: Date.now() };
      $$("button", box).forEach((q) => q.disabled = true);
      try {
        await B.set("orders", o.id, d, true);
      } catch (e) {
        $$("button", box).forEach((q) => q.disabled = false);
        return toast("ما اتشالش — حدّث الصفحة وجرّب تاني");
      }
      Object.assign(o, d);
      m.remove();
      msgRider(o, `📸 ${ME.name}: أوردر ${o.zone} (${money(o.amount)} ج) متصوّر مرتين — النسخة المكررة اتشالت من حسابك`);
      toast("النسخة المكررة اتشالت ✓ — تقدر ترجّعها من «رجوع في تأكيد»");
    });
  }).catch(() => {
    const box = $("#dpL", m);
    if (box) box.innerHTML = '<p class="late">النت ضعيف — جرّب تاني</p>';
  });
}
function receiptModal(o, canReview) {
  const m = modal(`<img class="fullimg" id="rmImg" alt="" style="min-height:120px;background:#f2f2f2">
    <div style="margin-top:8px"><div class="zn">${esc(o.zone)} · <span class="amt">${money(o.amount)} ج</span> ${payPill(o)}</div>
    ${o.phone ? `<div style="margin:4px 0">${telLink(o.phone)} <a href="${waLink(o)}" target="_blank" class="pill" style="background:#25D366;color:#fff;text-decoration:none">📲 واتساب</a></div>` : ""}
    <div class="muted">🛵 ${esc(o.name)} · صوّر ${fmtT(o.tOut)}${o.tDel ? ` · سلّم ${fmtT(o.tDel)}` : ""}${o.tRet ? ` · رجع ${fmtT(o.tRet)}` : ""} · <b>${STATUS[o.status] || ""}</b></div>${reviewLine(o)}</div>
    ${canReview ? `<div class="row" style="margin-top:10px">${o.reviewed !== "ok" ? '<button class="ok" id="rmOk">✓ اتراجع</button>' : ""}<button class="bad" id="rmIss">⚠️ فيه مشكلة</button>${o.reviewed ? '<button id="rmUn">تراجع</button>' : ""}</div>` : ""}`);
  loadPhoto(o.id).then((d) => {
    const i = $("#rmImg", m);
    if (!i) return;
    if (d) i.src = d;
    else i.outerHTML = '<p class="muted">الصورة مش موجودة</p>';
  });
  if (!canReview) return m;
  if (!o.settled && !o.voided && o.status !== "canceled") {
    const box = document.createElement("div");
    box.style.marginTop = "8px";
    box.innerHTML = '<button class="navy" style="width:100%">💳 تغيير طريقة الدفع</button>';
    $(".sheet", m).appendChild(box);
    const db = document.createElement("button");
    db.style.cssText = "width:100%;margin-top:6px";
    db.textContent = "📸 متصوّر مرتين";
    db.onclick = () => {
      m.remove();
      dupModal(o);
    };
    const rb = document.createElement("button");
    rb.style.cssText = "width:100%;margin-top:6px";
    rb.textContent = o.ret ? `↩︎ تعديل المرتجع (دلوقتي ${money(o.ret)} ج)` : "↩︎ فيه مرتجع";
    box.appendChild(rb);
    box.appendChild(db);
    rb.onclick = () => {
      const v = prompt(`قيمة المرتجع من ${o.zone} (فاتورة ${money(o.amount)} ج)؟ اكتب 0 لو مفيش`, o.ret || "");
      if (v === null) return;
      const n = parseFloat(toEn(v));
      if (!(n >= 0)) return toast("اكتب رقم صح");
      const old = +o.ret || 0;
      if (n === old) return;
      fire(B.set("orders", o.id, { ret: n }, true));
      o.ret = n;
      m.remove();
      if (n > 0) qcRet(o, n, ME.name);
      fire(B.add("messages", { uid: o.uid, riderName: o.name || "", branch: o.branch || "", day: workDay(), ts: Date.now(), from: "staff", by: ME.name, text: `↩︎ ${ME.name} سجّل مرتجع ${money(n)} ج${old ? ` (كان ${money(old)})` : ""} — ${o.zone}`, orderId: o.id, orderZone: o.zone, orderAmount: +o.amount || 0, orderTime: o.tOut, orderPhone: o.phone || "", readStaff: true, readRider: false }));
      toast(n ? `اتسجّل مرتجع ${money(n)} ج ✓` : "اتشال المرتجع ✓");
    };
    box.querySelector("button").onclick = () => {
      m.remove();
      payChangeModal(o, (meth, cust) => {
        const old = o.pay === "paid" ? "خالص" : o.pay === "transfer" ? o.payMethod || "تحويل" : "كاش";
        const d = meth === "كاش" ? { pay: "cash", payMethod: "", payReq: null, transferBy: ME.name } : meth === "خالص" ? { pay: "paid", cust: cust || "", payReq: null, transferBy: ME.name } : TR_METHODS.includes(meth) ? { pay: "cash", payMethod: "", payReq: meth, payReqCust: "", transferBy: ME.name } : { pay: "transfer", payMethod: meth, payReq: null, transferBy: ME.name };
        fire(B.set("orders", o.id, d, true));
        Object.assign(o, d);
        if (meth === "خالص") qcPaid(o, ME.name);
        fire(B.add("messages", { uid: o.uid, riderName: o.name || "", branch: o.branch || "", day: workDay(), ts: Date.now(), from: "staff", by: ME.name, text: `💳 ${ME.name} غيّر طريقة الدفع: ${old} ← ${meth}${cust ? " (" + cust + ")" : ""}${TR_METHODS.includes(meth) ? " — مستني صورة التحويل" : ""}`, orderId: o.id, orderZone: o.zone, orderAmount: +o.amount || 0, orderTime: o.tOut, orderPhone: o.phone || "", readStaff: true, readRider: false }));
        toast(TR_METHODS.includes(meth) ? `اتغيّرت لـ ${meth} — هتتأكد بصورة التحويل من تاب التحويلات` : `اتغيّرت لـ ${meth} ✓`);
      }, true);
    };
  }
  const ok = $("#rmOk", m), un = $("#rmUn", m);
  if (ok) ok.onclick = () => {
    setReview(o, "ok");
    m.remove();
  };
  if (un) un.onclick = () => {
    setReview(o, null);
    m.remove();
  };
  $("#rmIss", m).onclick = () => {
    const n = prompt("إيه المشكلة؟ (مثلاً: القيمة غلط، صنف ناقص، الريسيت مش واضح)");
    if (!n) return;
    setReview(o, "issue", n.trim());
    m.remove();
  };
}
function boardHTML(groups, canReview, canConfirm, msgs = []) {
  return `<div class="board" style="margin-top:8px">` + groups.map((g) => {
    var _a2;
    const today = g.today.slice().sort((a, b) => b.tOut - a.tOut), un = g.unsettled.filter((o) => !o.voided);
    const done = un.filter((o) => o.status !== "out"), outs = [...new Map([...un, ...today].filter((o) => o.status === "out" && !o.voided).map((o) => [o.id, o])).values()];
    const hand = g.hand || [], handed = sumOf(hand.filter((h) => h.confirmed !== "no"), "amount"), pendH = hand.filter((h) => !h.confirmed);
    const held = sumDue(done.filter(isCash)) - sumOf(done.filter(isCash), "ret") - handed;
    const live = today.filter((o) => !o.voided), pend = live.filter((o) => !o.reviewed).length, iss = live.filter((o) => o.reviewed === "issue").length;
    const pts = sumOf(live.filter((o) => o.status !== "out" && o.status !== "canceled"), "pts"), N = 8;
    const unread = msgs.filter((x) => x.uid === g.uid && x.from === "rider" && !x.readStaff && !x.action).length, last = msgs.filter((x) => x.uid === g.uid && !(x.from === "rider" && x.action)).sort((a, b) => b.ts - a.ts)[0];
    const allO = [...new Map([...today, ...g.unsettled].map((o) => [o.id, o])).values()];
    const waL = waLast(allO), waP = allO.filter((o) => !o.notified && waOut(o, waL));
    const rq = allO.filter((o) => o.status === "canceled" && !o.voided), dq = [];
    const outCash = outs.filter(isCash).reduce((x, o) => x + netAmt(o), 0), undo = canConfirm ? undoHTML(allO, hand) : "";
    const runDep = allO.filter((o) => o.tDep && !o.tRet && !o.voided && o.status !== "returned").map((o) => o.tDep);
    const lastRet = runDep.length ? 0 : Math.max(0, ...allO.filter((o) => o.tRet && !o.voided && workDayOf(o.tRet) === workDay()).map((o) => o.tRet));
    const wt = allO.some((o) => o.status === "out" && !o.tDep && !o.voided && workDayOf(o.tOut) === workDay()), st = runDep.length ? "out" : wt ? "load" : g.status && !g.status.cls ? "off" : "in", dm = runDep.length ? Math.max(0, Math.floor((Date.now() - Math.min(...runDep)) / 6e4)) : 0;
    const stx = { out: `بره من <b>${dm > 599 ? "+600" : dm}</b> دقيقة`, load: "بياخد أوردرات", in: lastRet ? `في الصيدلية من ${tkT(lastRet)}` : "في الصيدلية", off: "مش في الشيفت" }[st];
    return `<div class="rcard rk rk-${st}"><div class="rk-1"><b>${esc(g.name)}</b>${((_a2 = g.status) == null ? void 0 : _a2.cls) === "away" ? g.status.html : ""}<span class="rk-w">${stx}</span></div><div class="rk-b">
      <div class="rk-f"><span class="m"><small>معاه</small><b>${money(held)}</b></span><span><small>هيحصّل</small><b>${outCash ? money(outCash) : "–"}</b></span><span><small>أوردرات</small><b>${outs.length || "–"}</b></span></div>
      ${handed ? `<div class="rk-2">سلّم <b>${money(handed)}</b> ج</div>` : ""}
      ${waP.length ? `<button class="sm wabtn" data-wa="${g.uid}">ابعت للعملاء (${waP.length})</button>` : ""}
      ${pendH.length || rq.length || dq.length ? `<div class="rc-sec rc-act"><div class="rc-t">⚠️ محتاج منكم</div>
        ${dq.map((o) => `<div class="rc-row"><span>💰 ديبوزيت <b>${money(o.dep)} ج</b> ${esc(o.depBy || "")} · ${esc(o.zone)}</span><span><button class="sm ok" data-depok="${o.id}">✓ اتدفع</button> <button class="sm bad" data-depno="${o.id}">✗</button></span></div>`).join("")}
        ${pendH.map((h) => `<div class="rc-row"><span>💵 بيقول سلّم <b>${money(h.amount)} ج</b> <small class="muted">${fmtT(h.ts)}</small></span>${canConfirm ? `<span><button class="sm ok" data-hok="${h.id}">✓ استلمت</button> <button class="sm bad" data-hno="${h.id}">✗</button></span>` : '<small class="muted">مستني تأكيد</small>'}</div>`).join("")}
        ${rq.map((o) => `<div class="rc-row" style="display:block"><b>${o.status === "canceled" ? "✖ ملغي" : o.zoneReq ? "📍 تغيير منطقة" : "💳 تغيير دفع"}</b> · ${esc(o.zone)} · ${money(o.amount)} ج<div>${reqHTML(o).replace(/استلمت الأوردر الملغي \([^<]*\)<\/button>/, "استلمت الملغي</button>")}</div></div>`).join("")}</div>` : ""}
      ${undo ? `<div class="rc-sec" style="padding:4px 0">${undo}</div>` : ""}
      <div class="rc-sec rc-trips">
      ${(() => {
      const tile = (o) => `<div class="tb ${tbClass(o)}" data-rc="${o.id}"><img data-ph-id="${o.id}" alt=""><span>${esc(o.zone)} · ${money(o.amount)}</span></div>`;
      const cur = today.filter((o) => o.status !== "returned" && !o.voided).sort((a, b) => a.tOut - b.tOut), fin = today.filter((o) => o.status === "returned" || o.voided);
      const atPh = cur.length && cur.every((o) => o.status === "out" && !o.tDep);
      const finShow = fin.slice(0, Math.max(0, N - cur.length));
      const wM = atPh ? Math.floor((Date.now() - Math.max(...cur.map((o) => o.tOut))) / 6e4) : 0, dSt = !atPh && cur.some((o) => o.depStaff) && !cur.some((o) => o.tDel);
      return cur.length ? `<div class="runlbl depl">${atPh ? "🏪 لسه في الصيدلية" : "🛵 الطلعة الحالية"} (${cur.length})${atPh && wM >= DEP_MAX && canConfirm ? `<span class="late">من ${wM} د</span><button class="sm" data-depst="${g.uid}" style="background:#d64545;color:#fff">🛵 خرج فعلاً</button>` : dSt && canConfirm ? `<button class="sm" data-depun="${g.uid}">↶ ما خرجش</button>` : ""}</div><div class="strip">${cur.map(tile).join("")}</div>` : "";
    })()}</div>
</div></div>`;
  }).join("") + `</div>` + (groups.length ? "" : '<p class="muted">مفيش مناديب شغالين النهارده لسه</p>');
}
async function staffDepart(g) {
  const w = g.today.filter((o) => o.status === "out" && !o.tDep && !o.voided);
  if (!w.length) return;
  const lp = Math.max(...w.map((o) => o.tOut)), l = await Promise.race([B.get("live", g.uid).catch(() => null), new Promise((r) => setTimeout(r, 4e3))]), seen = +(l == null ? void 0 : l.ts) || 0, quiet = seen && Date.now() - seen > 4 * 6e4;
  const df = Math.min(Date.now(), Math.max(lp, quiet ? seen : lp + 12e4)), hh = (t) => {
    const d = new Date(t);
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  };
  const m = modal(`<h3>🛵 ${esc(g.name)} خرج بـ ${w.length} أوردر</h3>${quiet ? `<p style="font-weight:700;color:#a35200">📵 موبايله ساكت من ${fmtT(seen)}</p>` : ""}<label>خرج الساعة</label><input id="sdT" type="time" value="${hh(df)}"><button class="big" id="sdGo" style="background:#d64545;color:#fff;margin-top:8px">🛵 سجّل خروجه</button>`);
  $("#sdGo", m).onclick = () => {
    const [h, mi] = ($("#sdT", m).value || "").split(":").map(Number);
    if (isNaN(h)) return toast("اكتب الوقت");
    const d = new Date(lp);
    d.setHours(h, mi, 59, 0);
    let t = +d;
    if (t < lp - 12 * 36e5) t += 864e5;
    if (t > Date.now()) t = Date.now() - t < -6e4 ? 0 : Date.now();
    if (!t || t < lp) return toast(`لازم الوقت بعد آخر صورة (${fmtT(lp)}) ومش بعد دلوقتي`);
    w.forEach((o) => {
      fire(B.set("orders", o.id, { tDep: t, depStaff: ME.name, depStaffAt: Date.now() }, true));
    });
    fire(B.set("queue", g.uid, { state: "out", since: t, dep: t, exp: Math.round(tripExpected(w, t)), n: w.length, zones: w.map((o) => o.zone).join("، ") }, true));
    m.remove();
    toast("اتسجّل خروجه ✅");
  };
}
function staffUndepart(g) {
  const w = g.today.filter((o) => o.status === "out" && o.depStaff && !o.tDel && !o.voided);
  if (!w.length || !confirm(`${g.name} لسه في الصيدلية وما خرجش؟`)) return;
  w.forEach((o) => fire(B.set("orders", o.id, { tDep: null, depStaff: "", depStaffAt: Date.now() }, true)));
  fire(B.set("queue", g.uid, { state: "loading", since: Date.now(), dep: 0, exp: 0 }, true));
  toast("رجع «لسه في الصيدلية» ✓");
}
function bindBoard(root, groups, canReview, onMore) {
  const all = groups.flatMap((g) => g.today);
  $$("[data-depst]", root).forEach((b) => b.onclick = () => {
    const g = groups.find((x) => x.uid === b.dataset.depst);
    g && staffDepart(g);
  });
  $$("[data-depun]", root).forEach((b) => b.onclick = () => {
    const g = groups.find((x) => x.uid === b.dataset.depun);
    g && staffUndepart(g);
  });
  $$("[data-wa]", root).forEach((b) => b.onclick = () => {
    const g = groups.find((x) => x.uid === b.dataset.wa);
    if (!g) return;
    const gl = [...new Map([...g.today, ...g.unsettled].map((o) => [o.id, o])).values()], gL = waLast(gl), list = gl.filter((o) => waOut(o, gL)).sort((a, b2) => a.tOut - b2.tOut);
    const m = modal(`<h3>📲 رسالة "الأوردر في الطريق" — ${esc(g.name)}</h3><p class="muted">دوس واتساب قصاد كل عميل — الرسالة هتفتح جاهزة، دوس إرسال.</p>
      ${list.map((o) => `<div class="order"><div class="info"><div class="zn">🧾 ${esc(o.zone)} · ${money(o.amount)} ج</div><div>${telLink(o.phone)}</div>${o.notified ? `<div class="okt">✓ اتبعت (${esc(o.notifiedBy || "")})</div>` : ""}</div><button class="sm" data-wao="${o.id}" style="background:#25D366;color:#fff">📲 واتساب</button></div>`).join("")}${leftHTML(LEFT)}`);
    leftBind(m);
    $$("[data-wao]", m).forEach((x) => x.onclick = () => {
      const o = list.find((y) => y.id === x.dataset.wao);
      window.open(waLink(o), "_blank");
      fire(B.set("orders", o.id, { notified: true, notifiedBy: ME.name }, true));
      x.textContent = "✓ اتفتح";
    });
  });
  $$("[data-chat]", root).forEach((b) => b.onclick = () => {
    const g = groups.find((x) => x.uid === b.dataset.chat);
    if (!g) return;
    openChat({
      riderUid: g.uid,
      riderName: g.name,
      branch: (g.today[0] || g.unsettled[0] || {}).branch || "",
      side: "staff",
      orders: [...g.today, ...g.unsettled.filter((o) => !g.today.find((t) => t.id === o.id))].sort((a, b2) => b2.tOut - a.tOut),
      onTransferOk: (o) => fire(B.set("orders", o.id, { pay: "transfer", payMethod: o.payReq, payReq: null, transferBy: ME.name }, true))
    });
  });
  $$("[data-hok]", root).forEach((b) => b.onclick = () => fire(B.set("handovers", b.dataset.hok, { confirmed: "ok", confirmedBy: ME.name, confirmedAt: Date.now() }, true)));
  $$("[data-hno]", root).forEach((b) => b.onclick = () => {
    const n = prompt("إيه اللي مش مظبوط؟ (مثلاً: استلمت 400 بس)");
    if (!n) return;
    fire(B.set("handovers", b.dataset.hno, { confirmed: "no", confirmedBy: ME.name, confirmedAt: Date.now(), note: n.trim() }, true));
  });
  $$("[data-rc]", root).forEach((t) => t.onclick = () => {
    const o = all.find((x) => x.id === t.dataset.rc);
    o && receiptModal(o, canReview);
  });
  bindReq(root, (id) => groups.flatMap((g) => [...g.today, ...g.unsettled]).find((o) => o.id === id));
  $$("[data-more]", root).forEach((t) => t.onclick = () => onMore(t.dataset.more));
  $$("[data-revall]", root).forEach((b) => b.onclick = () => {
    const g = groups.find((x) => x.uid === b.dataset.revall).today.filter((o) => !o.voided && !o.reviewed);
    if (confirm(`تعليم ${g.length} ريسيت لـ ${groups.find((x) => x.uid === b.dataset.revall).name} إنهم اتراجعوا؟`)) g.forEach((o) => setReview(o, "ok"));
  });
  fillThumbs(root);
}
function galleryHTML(list) {
  return `<div class="gallery">${list.sort((a, b) => b.tOut - a.tOut).map((o) => `<div class="tb ${tbClass(o)}" data-rc="${o.id}" style="aspect-ratio:3/4"><img data-ph-id="${o.id}" alt=""><span>🛵 ${esc(o.name)}<br>${esc(o.zone)} · ${money(o.amount)} ج · ${fmtT(o.tOut)}</span></div>`).join("")}</div>` + (list.length ? "" : '<p class="muted" style="text-align:center">مفيش ريسيتات</p>');
}
function chatGridHTML(riders, msgs) {
  const rows = riders.map((r) => {
    const ms = msgs.filter((m) => m.uid === r.id && !(m.from === "rider" && m.action)).sort((a, b) => a.ts - b.ts);
    const last = ms[ms.length - 1];
    return { r, last, un: ms.filter((m) => m.from === "rider" && !m.readStaff && !m.action).length };
  }).sort((a, b) => {
    var _a2, _b2;
    return b.un - a.un || (((_a2 = b.last) == null ? void 0 : _a2.ts) || 0) - (((_b2 = a.last) == null ? void 0 : _b2.ts) || 0) || a.r.name.localeCompare(b.r.name, "ar");
  });
  if (!rows.length) return '<p class="muted" style="text-align:center">مفيش مناديب</p>';
  return `<div class="board">${rows.map(({ r, last, un }) => `<div class="card rcard" data-cr="${r.id}" style="cursor:pointer;${un ? "border:2px solid var(--orange)" : ""}">
    <div style="display:flex;justify-content:space-between;align-items:center"><b>🛵 ${esc(r.name)}</b>${un ? `<span class="pill o">${un} جديد</span>` : ""}</div>
    <div class="muted" style="font-size:12px">فرع ${esc(r.branch || "")}</div>
    <div style="margin:6px 0;min-height:36px;font-size:13px">${last ? `${last.from === "rider" ? "" : "↩︎ "}${esc((last.text || (last.photo ? "📷 صورة" : "")).slice(0, 70))}<div class="muted" style="font-size:11px">${fmtT(last.ts)}</div>` : '<span class="muted">مفيش رسايل النهارده</span>'}</div>
    <button class="sm navy" style="width:100%">💬 ابعت</button></div>`).join("")}</div>`;
}
function bindChatGrid(root, riders, ordersOf) {
  $$("[data-cr]", root).forEach((c) => c.onclick = () => {
    const r = riders.find((x) => x.id === c.dataset.cr);
    if (!r) return;
    openChat({
      riderUid: r.id,
      riderName: r.name,
      branch: r.branch || "",
      side: "staff",
      orders: ordersOf(r.id).sort((a, b) => b.tOut - a.tOut),
      onTransferOk: (o) => fire(B.set("orders", o.id, { pay: "transfer", payMethod: o.payReq, payReq: null, transferBy: ME.name }, true))
    });
  });
}
let errSeg = "iss";
const zCmpCard = (o, q) => {
  const opt = [...new Set([o.zone, q.rc, q.pk, q.pl].filter(Boolean))], cell = (t, n, e) => `<div class="${n && n !== o.zone ? "df" : ""}"><small>${t}</small><b>${n ? esc(n.replace("منطقة ", "")) : e}</b>${n ? `<i>${zoneCash(n)} ج</i>` : ""}</div>`;
  return `<div class="card zcc" style="${o.zcSeen ? "opacity:.6" : "border:2px solid var(--orange)"}"><div class="zch"><img data-ph-id="${o.id}" data-acrc="${o.id}" class="acth" alt="الريسيت"><div><b>${esc(o.name)}</b> · ${money(o.amount)} ج<small>${fmtD(o.tOut)} ${fmtT(o.tOut)}</small><span>${q.why.map(esc).join(" · ")}${hzWait(o) ? ` · <b class="late">محسوبة ${PAY2.zones[0][0]} ج لحد ما توافق</b>` : ""}</span></div></div>
    <div class="zc3">${cell("الريسيت", q.rc, "ماتقراش")}${cell("المندوب", q.pk, "—")}${cell("مكان التسليم", q.pl || (zoneCheck(o) && !zoneCheck(o).weak ? o.zone : ""), "مش معروف")}</div>
    ${o.zcSeen ? `<small class="muted">✓ اتراجع (${esc(o.zcSeen)})، محسوبة ${esc(o.zone)}</small>` : ME.role === "admin" ? `<div class="zcb">${opt.map((n) => `<button class="sm ${n === o.zone ? "ok" : ""}" data-zset="${esc(n)}" data-zo="${o.id}">${n === o.zone ? "✓ سيبها" : "احسبها"} ${esc(n.replace("منطقة ", ""))} · ${zoneCash(n)} ج</button>`).join("")}</div>` : `<small class="muted">محسوبة ${esc(o.zone)}</small>`}</div>`;
};
function errorsView(root, issues, bf, findOrder) {
  var _a2;
  const seg = `<div class="seg" style="margin-bottom:10px"><button data-es="iss" class="${errSeg === "iss" ? "on" : ""}">⚠️ بلاغات المناديب (${issues.length})</button><button data-es="paid" class="${errSeg === "paid" ? "on" : ""}">⚠️ خالص نتيجة خطأ</button>${ME.lim ? "" : `<button data-es="zone" class="${errSeg === "zone" ? "on" : ""}">📍 اختلاف المنطقة</button>`}${ME.role === "admin" ? `<button data-es="aud" class="${errSeg === "aud" ? "on" : ""}">🔒 سجل التعديلات</button>` : ""}</div>`;
  const bindSeg = () => $$("[data-es]", root).forEach((b) => b.onclick = () => {
    errSeg = b.dataset.es;
    errorsView(root, issues, bf, findOrder);
  });
  if (errSeg === "can") errSeg = "iss";
  if (errSeg === "iss") {
    qcSyncIssues(issues);
    root.innerHTML = seg + `<div class="card" style="border:2px solid var(--or,#f39a22)"><b>🔍 قرار البلاغات والإلغاءات بقى من برنامج الجودة</b><p class="muted" style="margin:6px 0 0">كل بلاغ من مندوب وكل إلغاء بيوصل لـ د. نورهان في برنامج الجودة (تاب «المناديب»). هي اللي بتقرر: خطأ وتحوّله لـ د. فاطمة، أو خطأ بس، أو مش خطأ.</p></div>` + issuesHTML(issues);
    bindSeg();
    bindIssues(root, findOrder);
    return;
  }
  if (errSeg === "aud" && ME.role === "admin") {
    const D = root._audD || workDay(), onlyR = (_a2 = root._audR) != null ? _a2 : true;
    root.innerHTML = seg + `<div class="card"><p class="muted" style="margin:0 0 6px">كل تعديل حساس عمله دكتور أو أدمن بيتسجّل هنا ومحدش يقدر يمسحه. اللي بالأحمر هو الخطير (بيقلّل فلوس مطلوبة من المندوب أو بيرجع في تأكيد) وبيوصلك على التليجرام.</p>
      <div class="filters">${dayPickHTML("audD", D)}<label style="display:flex;align-items:center;gap:6px;flex:0 0 auto"><input type="checkbox" id="audR" style="width:auto" ${onlyR ? "checked" : ""}> الخطير بس</label></div></div><div id="audL"><p class="muted">بيحمّل…</p></div>`;
    bindSeg();
    $("#audD", root).onchange = (e) => {
      root._audD = e.target.value;
      errorsView(root, issues, bf, findOrder);
    };
    $("#audR", root).onchange = (e) => {
      root._audR = e.target.checked;
      errorsView(root, issues, bf, findOrder);
    };
    B.query("audit", [["day", "==", D]]).then((l) => {
      var _a3;
      const br = (_a3 = bf[0]) == null ? void 0 : _a3[2];
      l = l.filter((x) => !br || (x.branch || "") === br).sort((a, b) => b.ts - a.ts);
      const box = $("#audL", root);
      if (!box) return;
      const by = {};
      l.forEach((x) => {
        var _a4;
        const r = by[_a4 = x.by || "—"] || (by[_a4] = { n: 0, r: 0 });
        r.n++;
        if (x.risky) r.r++;
      });
      const v = onlyR ? l.filter((x) => x.risky) : l;
      box.innerHTML = `<div class="card"><h3>👤 حسب الدكتور</h3><div class="tblwrap"><table><tr><th>مين</th><th>كل التعديلات</th><th>الخطيرة</th></tr>${Object.entries(by).sort((a, b) => b[1].r - a[1].r).map(([n, r]) => `<tr><td>${esc(n)}</td><td>${r.n}</td><td style="${r.r ? "color:var(--bad);font-weight:800" : ""}">${r.r}</td></tr>`).join("") || '<tr><td colspan="3" class="muted">مفيش</td></tr>'}</table></div></div>
        <div class="card"><h3>📜 التعديلات (${v.length})</h3><div class="tblwrap"><table><tr><th>الوقت</th><th>مين</th><th>عمل إيه</th><th>المندوب</th><th>الأوردر</th></tr>${v.map((x) => `<tr style="${x.risky ? "background:#fde8e8" : ""}"><td>${fmtT(x.ts)}</td><td><b>${esc(x.by || "")}</b></td><td>${esc(x.text || "")}</td><td>${esc(x.riderName || "")}</td><td>${x.orderId ? `<a href="#" data-audo="${x.orderId}">${esc(x.tag || "افتح")}</a>` : ""}</td></tr>`).join("") || '<tr><td colspan="5" class="muted" style="text-align:center">مفيش تعديلات 👌</td></tr>'}</table></div></div>`;
      $$("[data-audo]", box).forEach((a) => a.onclick = async (e) => {
        e.preventDefault();
        const id = a.dataset.audo;
        const o = findOrder(id) || await B.get("orders", id).then((x) => x && { id, ...x });
        if (o) receiptModal(o, true);
      });
    }).catch(() => {
      const box = $("#audL", root);
      if (box) box.innerHTML = '<p class="muted">ما قدرتش أحمّل السجل</p>';
    });
    return;
  }
  if (errSeg === "zone") {
    const P2 = root._paidP || periodOf();
    root.innerHTML = seg + `<div class="filters"><select id="epP">${periodsBack(8).map((p) => `<option value="${p}" ${p === P2 ? "selected" : ""}>${periodLabel(p)}</option>`).join("")}</select></div><div id="ezL"><p class="muted">بيحمّل…</p></div>`;
    bindSeg();
    $("#epP", root).onchange = (e) => {
      root._paidP = e.target.value;
      errorsView(root, issues, bf, findOrder);
    };
    cachedQ("zc|" + P2 + "|" + JSON.stringify(bf), () => B.query("orders", [["period", "==", P2], ...bf])).then((l) => {
      const lt = {};
      l.filter(delLate).forEach((o) => lt[o.name] = (lt[o.name] || 0) + 1);
      l = l.filter((o) => !o.voided && (o.zoneConflict || zCmp(o))).sort((a, b) => !!a.zcSeen - !!b.zcSeen || b.tOut - a.tOut);
      const el = $("#ezL", root);
      if (!el) return;
      l.forEach((o) => ACC_O.set(o.id, o));
      el.innerHTML = (Object.keys(lt).length ? `<div class="card zlt"><b>📍 داسوا «سلّمت» بعد ما رجعوا الصيدلية</b><div>${Object.entries(lt).sort((a, b) => b[1] - a[1]).map(([n, k]) => `<span>${esc(n)} <b>${k}</b></span>`).join("")}</div></div>` : "") + (l.length ? l.map((o) => {
        const q = zCmp(o);
        if (q) return zCmpCard(o, q);
        const z = o.zoneConflict, p1 = zPts(z.prev), p2 = o.pts;
        return `<div class="card" style="${o.zcSeen ? "opacity:.6" : "border:2px solid #d64545"}">
        <div style="display:flex;gap:10px;align-items:flex-start"><img data-ph-id="${o.id}" data-acrc="${o.id}" class="acth" style="width:44px;height:58px" alt=""><div style="flex:1">
        <b>📞 <a href="https://api.whatsapp.com/send?phone=${waNum(o.phone)}" target="_blank" rel="noopener" dir="ltr" style="color:#128c4a">${o.phone}</a></b> · ${money(o.amount)} ج
        <div>🆕 <b>${esc(o.name)}</b> سجّله <b style="color:#d64545">${esc(o.zone)}</b> (${p2} نقطة) — ${fmtD(o.tOut)} ${fmtT(o.tOut)}</div>
        <div>⏮️ قبل كده: <b>${esc(z.prev)}</b> (${p1 != null ? p1 : "?"} نقطة)${z.prevBy ? ` — سجّله <b>${esc(z.prevBy)}</b>` : ""}${z.prevAt ? ` · ${fmtD(z.prevAt)}` : ""}</div>
        ${p1 != null && p2 !== p1 ? `<div class="late">فرق ${Math.abs(p2 - p1)} نقطة ${p2 > p1 ? "(المندوب الجديد خد نقط أكتر)" : "(أقل)"}</div>` : ""}</div></div>
        <div class="row" style="gap:6px;margin-top:6px">${o.zcSeen ? `<small class="muted">✓ اتشاف (${esc(o.zcSeen)})</small>` : `<button class="sm ok" data-zcok="${o.id}">✓ شوفته</button>`}${ME.role === "admin" ? `<button class="sm bad" data-zv="${o.id}">⛔ مخالفة</button>` : ""}</div></div>`;
      }).join("") : '<p class="muted" style="text-align:center">مفيش اختلافات في المنطقة 👌</p>');
      $$("[data-zset]", el).forEach((b) => b.onclick = () => {
        const o = l.find((x) => x.id === b.dataset.zo), n = b.dataset.zset, zz = (CFG.zones || []).find((x) => x.n === n && zBr(x) === "الحدايق");
        if (!o || !zz) return;
        if (n !== o.zone && !confirm(`المنطقة تبقى ${n} (${zoneCash(n)} ج) بدل ${o.zone} (${zoneCash(o.zone)} ج)؟`)) return;
        fire(B.set("orders", o.id, { zcSeen: ME.name, ...n !== o.zone ? { zone: n, pts: zz.p, zoneOld: o.zone, zoneBy: ME.name } : {} }, true));
        if (o.phone && n !== o.zone) fire(B.set("customers", o.phone, { zone: n, zoneBy: ME.name }, true));
        o.zcSeen = ME.name;
        if (n !== o.zone) {
          o.zone = n;
          o.pts = zz.p;
        }
        b.closest(".card").innerHTML = `<b class="okt">✓ اتحسبت ${esc(n)} (${zoneCash(n)} ج)</b>`;
      });
      fillThumbs(el);
      $$("[data-zcok]", el).forEach((b) => b.onclick = () => {
        const oo = l.find((x) => x.id === b.dataset.zcok);
        if (oo) oo.zcSeen = ME.name;
        fire(B.set("orders", b.dataset.zcok, { zcSeen: ME.name }, true));
        b.outerHTML = '<small class="okt">✓ اتشاف</small>';
      });
      $$("[data-zv]", el).forEach((b) => b.onclick = () => {
        const o = l.find((x) => x.id === b.dataset.zv);
        if (!o) return;
        const z = o.zoneConflict;
        vioModal(o, () => {
          o.zcSeen = ME.name;
          fire(B.set("orders", o.id, { zcSeen: ME.name }, true));
          if (o.phone && (z == null ? void 0 : z.prev)) fire(B.set("customers", o.phone, { zone: z.prev, zoneBy: z.prevBy || "" }, true));
          errorsView(root, issues, bf, findOrder);
        }, `اختلاف منطقة: سجّل ${o.zone} والعميل قبل كده ${(z == null ? void 0 : z.prev) || ""}`);
      });
    });
    return;
  }
  let P = root._paidP || periodOf();
  root.innerHTML = seg + `<div class="filters"><select id="epP">${periodsBack(8).map((p) => `<option value="${p}" ${p === P ? "selected" : ""}>${periodLabel(p)}</option>`).join("")}</select></div><div id="epL"><p class="muted">بيحمّل…</p></div>`;
  bindSeg();
  $("#epP", root).onchange = (e) => {
    root._paidP = e.target.value;
    errorsView(root, issues, bf, findOrder);
  };
  B.query("orders", [["pay", "==", "paid"], ["period", "==", P], ...bf]).catch(() => []).then((l) => {
    l = l.filter((o) => !o.voided).sort((a, b) => b.tOut - a.tOut);
    const el = $("#epL", root);
    if (!el) return;
    l.forEach((o) => ACC_O.set(o.id, o));
    const byC = Object.entries(l.reduce((g, o) => {
      const k = (o.cust || "من غير اسم").trim();
      (g[k] || (g[k] = [])).push(o);
      return g;
    }, {})).sort((a, b) => sumOf(b[1], "amount") - sumOf(a[1], "amount"));
    el.innerHTML = l.length ? `<div class="card"><div class="stats"><div><b style="color:var(--bad)">${l.length}</b><span>أوردر خالص نتيجة خطأ</span></div><div><b style="color:var(--bad)">${money(sumOf(l, "amount"))} ج</b><span>القيمة</span></div></div>
      <div class="mini" style="margin-top:8px">${byC.map(([k, g]) => `<span class="pill">${esc(k)}: ${g.length} · ${money(sumOf(g, "amount"))} ج</span>`).join("")}</div></div>
      <div class="acct"><table><thead><tr><th>الريسيت</th><th>المبلغ</th><th>الاسم</th><th>المندوب</th><th>الوقت</th><th>الموبايل</th></tr></thead><tbody>${l.map((o) => `<tr><td><img data-ph-id="${o.id}" data-acrc="${o.id}" class="acth" alt=""></td><td><b>${money(o.amount)}</b></td><td>${esc(o.cust || "")}</td><td>${esc(o.name || "")}</td><td>${fmtD(o.tOut)} ${fmtT(o.tOut)}</td><td>${o.phone ? `<a href="https://api.whatsapp.com/send?phone=${waNum(o.phone)}" target="_blank" rel="noopener" dir="ltr" style="color:#128c4a">🟢${o.phone}</a>` : ""}</td></tr>`).join("")}</tbody>
      <tfoot><tr><td>${l.length}</td><td>${money(sumOf(l, "amount"))}</td><td colspan="4"></td></tr></tfoot></table></div>` : '<p class="muted" style="text-align:center">مفيش أوردرات خالص نتيجة خطأ في الفترة دي 👌</p>';
    fillThumbs(el);
  });
}
const SB_URL = "https://sgpyrnourznydqrccndp.supabase.co", SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNncHlybm91cnpueWRxcmNjbmRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4Nzk4NTQsImV4cCI6MjExMTQ1NTg1NH0.l_w8yqUPLP-u-LE6RSAG1C5YkENGDbQ4WMjoInJBlFA";
const QC_PTS = 10, QC_TNAME = "خطأ تحضير أوردر";
let _sb = null, QCS = null;
const qcBr = (b) => /حدا/.test(b || "") ? "hadayek" : "faisal";
const QCQ_K = "qcQ";
const qcqGet = () => {
  try {
    const l = JSON.parse(localStorage.getItem(QCQ_K) || "[]");
    return Array.isArray(l) ? l : [];
  } catch (e) {
    return [];
  }
};
const qcqSet = (l) => {
  try {
    localStorage.setItem(QCQ_K, JSON.stringify(l.slice(-80)));
  } catch (e) {
  }
};
const qcqMine = /* @__PURE__ */ new Map();
const qcLim = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);
async function qcSend(e) {
  const d = e.d, k = e.s + "|" + e.i;
  let photo = "";
  if (d.ref) photo = await qcLim(loadPhoto(d.ref), 8e3).catch(() => "");
  if (d.ref && !photo) {
    delete photoP[d.ref];
    if ((e.n || 0) < 3) {
      qcqSet(qcqGet().map((x) => x.s + "|" + x.i === k && x.q === e.q ? { ...x, n: (x.n || 0) + 1 } : x));
    }
  }
  const sb = await qcLim(sbc(), 15e3);
  const { error } = await qcLim(sb.rpc("qc_case_add", {
    p_id: String(e.i),
    p_src: e.s,
    p_branch: qcBr(d.branch),
    p_phone: d.phone ? cleanPhone(d.phone) : "",
    p_cust: d.cust || "",
    p_what: d.what || "",
    p_note: d.note || "",
    p_ref: d.ref || "",
    p_photo: photo && photo.length < 45e4 ? photo : null,
    p_at: Math.round(d.at || Date.now())
  }), 25e3);
  if (error) throw error;
  if (photo || !d.ref || (e.n || 0) >= 2) qcqSet(qcqGet().filter((x) => !(x.s + "|" + x.i === k && x.q === e.q)));
  return true;
}
function qcTry(e) {
  const k = e.s + "|" + e.i + "|" + e.q;
  if (qcqMine.has(k)) return qcqMine.get(k);
  const p = qcSend(e).catch((x) => {
    console.warn("qc case", x);
    return false;
  }).finally(() => qcqMine.delete(k));
  qcqMine.set(k, p);
  return p;
}
async function qcCase(src, id, d) {
  const e = { s: src, i: String(id), d: { branch: d.branch || "", phone: d.phone || "", cust: d.cust || "", what: d.what || "", note: d.note || "", ref: d.ref || "", at: Math.round(d.at || Date.now()) }, t: Date.now(), q: Math.random().toString(36).slice(2, 9), n: 0 };
  qcqSet([...qcqGet().filter((x) => !(x.s === e.s && x.i === e.i)), e]);
  return qcTry(e);
}
let qcqBusy = false, qcqAt = 0;
async function qcPump() {
  if (qcqBusy || navigator.onLine === false) return;
  const l = qcqGet();
  if (!l.length) return;
  qcqBusy = true;
  qcqAt = Date.now();
  try {
    for (const e of l) {
      if (Date.now() - (e.t || 0) > 7 * 864e5) {
        qcqSet(qcqGet().filter((x) => x.q !== e.q));
        continue;
      }
      const c = qcqGet().find((x) => x.q === e.q);
      if (c && !await qcTry(c)) break;
    }
  } finally {
    qcqBusy = false;
  }
}
IDLE_HOOKS.add(() => {
  qcPump();
});
addEventListener("online", () => qcPump());
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && Date.now() - qcqAt > 5e3) qcPump();
});
setTimeout(() => qcPump(), 6e3);
async function rankPic({ title, sub: sub2, groups }) {
  const W = 1080, P = 48, RH = 104, F = 'Tahoma, "Segoe UI", "Noto Sans Arabic", Arial, sans-serif';
  const H = 250 + groups.reduce((h, g) => h + 96 + g.rows.length * (RH + 14) + (g.note ? 50 : 0) + 30, 0) + 70;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d");
  x.direction = "rtl";
  if (!x.roundRect) x.roundRect = function(X, Y, w, h) {
    this.rect(X, Y, w, h);
  };
  x.textBaseline = "middle";
  const rr = (X, Y, w, h, r, fill) => {
    x.beginPath();
    x.roundRect(X, Y, w, h, r);
    x.fillStyle = fill;
    x.fill();
  };
  const t = (s, X, Y, size, color, wt = "bold", al = "right") => {
    x.font = `${wt} ${size}px ${F}`;
    x.fillStyle = color;
    x.textAlign = al;
    x.fillText(s, X, Y);
  };
  x.fillStyle = "#F3F5FA";
  x.fillRect(0, 0, W, H);
  const g0 = x.createLinearGradient(0, 0, W, 220);
  g0.addColorStop(0, "#041131");
  g0.addColorStop(1, "#0B2A6B");
  x.fillStyle = g0;
  x.fillRect(0, 0, W, 220);
  x.fillStyle = "#F28C28";
  x.fillRect(0, 214, W, 8);
  t("🏆 " + title, W - P, 84, 54, "#FFFFFF");
  t(sub2, W - P, 150, 30, "#C9D6F2", "normal");
  rr(P, 62, 92, 92, 22, "#F28C28");
  t("B", P + 46, 110, 62, "#041131", "bold", "center");
  let y = 250;
  const medal = ["#F5B700", "#A9B4C2", "#CD7F32"];
  for (const g of groups) {
    t(g.br, W - P, y + 34, 40, "#041131");
    x.font = `bold 40px ${F}`;
    const bw = x.measureText(g.br).width;
    rr(W - P - bw - 24 - 130, y + 14, 130, 42, 21, "#E7ECF7");
    t(g.rows.length + " مناديب", W - P - bw - 24 - 65, y + 36, 22, "#3A4A6B", "bold", "center");
    t("النقط/الساعة", 300, y + 76, 20, "#7A869E", "normal", "center");
    t("سعر الساعة", P + 100, y + 76, 20, "#7A869E", "normal", "center");
    y += 96;
    g.rows.forEach((r, i) => {
      var _a2;
      const top = r.rank && r.rank <= 3;
      rr(P, y, W - 2 * P, RH, 22, "#FFFFFF");
      if (top) {
        x.fillStyle = medal[r.rank - 1];
        x.beginPath();
        x.roundRect(W - P - 10, y, 10, RH, [0, 22, 22, 0]);
        x.fill();
      }
      x.beginPath();
      x.arc(W - P - 62, y + RH / 2, 34, 0, 7);
      x.fillStyle = top ? medal[r.rank - 1] : "#E7ECF7";
      x.fill();
      t(String((_a2 = r.rank) != null ? _a2 : "—"), W - P - 62, y + RH / 2 + 2, 34, top ? "#FFFFFF" : "#3A4A6B", "bold", "center");
      t(r.name, W - P - 116, y + RH / 2 + 2, 38, "#0E1A33");
      t(r.score != null ? r.score.toFixed(2) : "—", 300, y + RH / 2 + 2, 30, "#3A4A6B", "bold", "center");
      rr(P + 14, y + 16, 172, RH - 32, 18, r.rank === 1 ? "#F28C28" : "#041131");
      t(r.rate + " ج", P + 100, y + RH / 2 + 2, 36, "#FFFFFF", "bold", "center");
      y += RH + 14;
    });
    if (g.note) {
      t(g.note, W - P, y + 18, 22, "#6B7794", "normal");
      y += 50;
    }
    y += 30;
  }
  t("صيدليات خالد البدراوي · مناديب", W / 2, H - 38, 22, "#9AA4B8", "normal", "center");
  return new Promise((res) => c.toBlob(res, "image/png"));
}
const AR_MON = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
let _rpT = 0;
async function rankAuto() {
  var _a2;
  try {
    if (!PUSH_URL || !ME || !(ME.role === "staff" || ME.role === "admin") || Date.now() - _rpT < 10 * 6e4) return;
    _rpT = Date.now();
    const [cy, cm, ch] = periodOf().split("-").map(Number), start = new Date(cy, cm - 1, ch === 1 ? 1 : 16, 5, 0, 0).getTime(), age = Date.now() - start;
    if (age < 20 * 6e4 || age > 3 * 864e5) return;
    const prev = periodsBack(2)[1], fk = "rp_sent_" + prev;
    try {
      if (localStorage.getItem(fk)) return;
    } catch (e) {
    }
    const token = await ((_a2 = B.idToken) == null ? void 0 : _a2.call(B));
    if (!token) return;
    const post = (body) => fetch(PUSH_URL + "/rankpic", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, period: prev, ...body }) }).then((r3) => r3.json());
    const ck = await post({ check: true });
    if (ck == null ? void 0 : ck.sent) {
      try {
        localStorage.setItem(fk, "1");
      } catch (e) {
      }
      return;
    }
    if (!(ck == null ? void 0 : ck.ok)) return;
    await new Promise((r3) => setTimeout(r3, Math.random() * 9e4));
    const groups = [];
    for (const br of ["فيصل", "الحدايق"]) {
      const bd = await B.get("board", prev + "|" + br + LIVE_K).catch(() => null) || await B.get("board", prev + "|" + br + "|live").catch(() => null);
      const rt = ratesFor(br);
      const rows = ((bd == null ? void 0 : bd.rows) || []).filter((r3) => r3.rank).sort((a, b) => a.rank - b.rank).map((r3) => {
        var _a3, _b2;
        return { rank: r3.rank, name: r3.name, score: +r3.score || 0, rate: pay2On(prev, br) ? (_a3 = r3.rate) != null ? _a3 : "" : (_b2 = rt[Math.min(r3.rank, rt.length) - 1]) != null ? _b2 : "" };
      });
      if (rows.length) groups.push({ br: "فرع " + br, note: br === "فيصل" ? "سعر الساعة شامل حافز الـ 6 شهور" : pay2On(prev, br) ? "متوسط الساعة: الثابت + فلوس المناطق" : "", rows });
    }
    if (!groups.length) return;
    const [py, pm, ph] = prev.split("-").map(Number), last = new Date(py, pm, 0).getDate(), lbl = ph === 1 ? `من 1 لـ 15 ${AR_MON[pm - 1]} ${py}` : `من 16 لـ ${last} ${AR_MON[pm - 1]} ${py}`;
    const blob = await rankPic({ title: "ترتيب المناديب", sub: lbl + " · المركز وسعر الساعة", groups });
    const png = await new Promise((res) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.readAsDataURL(blob);
    });
    const r = await post({ png, caption: "🏆 ترتيب المناديب — " + lbl });
    if (r == null ? void 0 : r.ok) {
      try {
        localStorage.setItem(fk, "1");
      } catch (e) {
      }
    }
  } catch (e) {
    console.warn("rankAuto", e);
  }
}
IDLE_HOOKS.add(() => {
  rankAuto();
});
let _dph = 0;
async function dinvPhotos() {
  var _a2;
  if (Date.now() - _dph < 10 * 6e4 || !((_a2 = B == null ? void 0 : B.currentUid) == null ? void 0 : _a2.call(B))) return;
  _dph = Date.now();
  try {
    const sb = await sbc();
    const { data } = await sb.rpc("dinv_photo_need");
    for (const r of (data || []).slice(0, 20)) {
      const p = await loadPhoto(r.ord_id).catch(() => "");
      if (p && p.length < 45e4 && /^data:image\//.test(p)) await sb.rpc("dinv_photo_put", { p_id: r.id, p_ord: r.ord_id, p_photo: p });
    }
  } catch (e) {
  }
}
IDLE_HOOKS.add(() => {
  dinvPhotos();
});
const qcRet = (o, n, by) => qcCase("rret", o.id, {
  branch: o.branch,
  phone: o.phone,
  cust: o.cust,
  what: `مرتجع ${money(n)} ج من فاتورة ${money(o.amount)} ج`,
  note: `${o.zone || ""} · 🛵 ${o.name || ""} · سجّله ${by || ""}`,
  ref: o.id,
  at: o.tDel || o.tOut || Date.now()
});
const qcPaid = (o, by) => {
  if (o && !o.voided) qcCase("rider", "pd_" + o.id, {
    branch: o.branch,
    phone: o.phone,
    cust: o.cust,
    what: "خالص نتيجة خطأ" + (o.cust ? " — " + o.cust : ""),
    note: `${o.zone || ""} · ${money(o.amount)} ج · 🛵 ${o.name || ""} · سجّله ${by || ""}`,
    ref: o.id,
    at: o.tOut || Date.now()
  });
};
const qcCaseIssue = (i) => qcCase("rider", i.id, {
  branch: i.branch,
  phone: i.phone,
  cust: i.cust,
  what: i.kind || "بلاغ من المندوب",
  note: [i.note, `${i.zone || ""} · ${money(i.amount)} ج · 🛵 ${i.name || ""}`].filter(Boolean).join(" — "),
  ref: i.orderId,
  at: i.ts
});
const qcSyncing = /* @__PURE__ */ new Set(), qcSynced = /* @__PURE__ */ new Set();
try {
  JSON.parse(localStorage.getItem("qcSynced2") || "[]").forEach((x) => qcSynced.add(x));
} catch (e) {
}
async function qcSyncIssues(list) {
  for (const i of list) {
    if (i.qcDec || qcSynced.has(i.id) || qcSyncing.has(i.id)) continue;
    qcSyncing.add(i.id);
    let ok = false;
    try {
      ok = await qcCaseIssue(i);
    } finally {
      qcSyncing.delete(i.id);
    }
    if (ok) qcSynced.add(i.id);
  }
  try {
    localStorage.setItem("qcSynced2", JSON.stringify([...qcSynced].slice(-500)));
  } catch (e) {
  }
}
async function sbc() {
  if (_sb) return _sb;
  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm");
  _sb = createClient(SB_URL, SB_KEY);
  return _sb;
}
async function qcSetup() {
  var _a2, _b2;
  const sb = await sbc();
  const { data: ss } = await sb.auth.getSession();
  if (!(ss == null ? void 0 : ss.session)) return null;
  if (QCS) return QCS;
  const { data, error } = await sb.from("settings").select("id,data").in("id", [1, 2]);
  if (error) throw error;
  const s1 = ((_a2 = data.find((r) => r.id === 1)) == null ? void 0 : _a2.data) || {}, s2 = ((_b2 = data.find((r) => r.id === 2)) == null ? void 0 : _b2.data) || {};
  const types = s2.types || [], ty = types.find((x) => /تحضير/.test(x.ar || "")) || null;
  return QCS = { docs: s1.doctors || [], branches: s1.branches || [], type: ty };
}
const qcBrId = (br) => {
  const b = ((QCS == null ? void 0 : QCS.branches) || []).find((x) => (x.ar || x.en || x.name || "").includes(br) || br === "الحدايق" && /حدا/.test(x.ar || ""));
  return (b == null ? void 0 : b.id) || br;
};
const qcDocsOf = (br) => {
  const id = qcBrId(br);
  const l = ((QCS == null ? void 0 : QCS.docs) || []).filter((d) => !d.branch || d.branch === "both" || d.branch === id);
  return l.length ? l : (QCS == null ? void 0 : QCS.docs) || [];
};
const qcDocName = (id) => {
  const d = ((QCS == null ? void 0 : QCS.docs) || []).find((x) => x.id === id);
  return d ? d.ar || d.en || d.name || id : id;
};
let qcSeg = "open", qcLists = { yes: null, no: null };
function qcIssuesView(root, seg, bindSeg, issues, findOrder) {
  const sub2 = `<div class="seg" style="margin-bottom:10px"><button data-qs="open" class="${qcSeg === "open" ? "on" : ""}">🆕 بلاغات جديدة (${issues.length})</button><button data-qs="yes" class="${qcSeg === "yes" ? "on" : ""}">✅ أخطاء اتحسبت</button><button data-qs="no" class="${qcSeg === "no" ? "on" : ""}">❎ أخطاء متحسبتش</button></div>`;
  const redraw = () => qcIssuesView(root, seg, bindSeg, issues, findOrder);
  const openO = async (id) => {
    const o = findOrder(id) || await B.get("orders", id).then((x) => x && { id, ...x }).catch(() => null);
    if (o) receiptModal({ id, ...o }, true);
  };
  const row = (i, extra) => `<div class="order"><img class="th" data-ph-id="${i.orderId}" data-io="${i.orderId}" style="cursor:pointer" alt=""><div class="info"><div><b>${esc(i.zone || "")}</b> · ${money(i.amount)} ج <span class="muted">· فرع ${esc(i.branch || "")}</span> <small class="muted">🛵 ${esc(i.name || "")}</small></div>${i.kind ? `<div>${esc(i.kind)}</div>` : ""}${i.note ? `<div>📝 ${esc(i.note)}</div>` : ""}${i.cust ? `<div>👤 ${esc(i.cust)}</div>` : ""}<div class="muted">${fmtD(i.ts)} ${fmtT(i.ts)}</div>${extra}</div></div>`;
  root.innerHTML = seg + sub2 + '<div id="qcBox"><p class="muted">بيحمّل…</p></div>';
  bindSeg();
  $$("[data-qs]", root).forEach((b) => b.onclick = () => {
    qcSeg = b.dataset.qs;
    redraw();
  });
  const box = $("#qcBox", root);
  qcSetup().then(async (S) => {
    if (!S) {
      box.innerHTML = `<div class="card"><h3>🔗 اربط حساب «The Quality control» مرة واحدة</h3><p class="muted">عشان الخطأ يتسجّل على الدكتور في برنامج الجودة و The Doctors. نفس الإيميل والباسورد بتوع برنامج الجودة.</p><input id="qcE" type="email" placeholder="الإيميل" dir="ltr"><input id="qcP" type="password" placeholder="الباسورد" dir="ltr" style="margin-top:6px"><button class="ok" id="qcL" style="width:100%;margin-top:8px">دخول</button></div>`;
      $("#qcL", box).onclick = async () => {
        const sb = await sbc();
        const { error } = await sb.auth.signInWithPassword({ email: $("#qcE", box).value.trim(), password: $("#qcP", box).value });
        if (error) return toast("الإيميل أو الباسورد غلط");
        QCS = null;
        toast("اتربط ✓");
        redraw();
      };
      return;
    }
    if (qcSeg === "open") {
      box.innerHTML = issues.length ? `<div class="card" style="border:2px solid #e5a3a3"><p class="muted" style="margin:0 0 6px">🔒 اسم المندوب مش بيوصل للدكاترة. «خطأ فعلاً» بيسجّل ${QC_TNAME} −${QC_PTS} على الدكتور اللي تختاريه بصورة الريسيت.</p>${[...issues].sort((a, b) => b.ts - a.ts).map((i) => row(i, `<div class="row" style="margin-top:6px;gap:6px"><button class="sm bad" data-qyes="${i.id}">⚠️ خطأ فعلاً</button><button class="sm" data-qno="${i.id}">❎ مش خطأ</button></div>`)).join("")}</div>` : '<p class="muted" style="text-align:center">مفيش بلاغات جديدة 👌</p>';
    } else {
      const k = qcSeg;
      if (!qcLists[k]) qcLists[k] = await B.query("issues", [["qcDec", "==", k]]).catch(() => []);
      const P = root._qcP || periodOf();
      const l = qcLists[k].filter((i) => periodOf(i.ts) === P).sort((a, b) => (b.qcAt || 0) - (a.qcAt || 0));
      box.innerHTML = `<div class="filters"><select id="qcPer">${periodsBack(8).map((p) => `<option value="${p}" ${p === P ? "selected" : ""}>${periodLabel(p)}</option>`).join("")}</select><span class="pill">${l.length}</span></div>` + (l.length ? `<div class="card">${l.map((i) => row(i, `<div style="margin-top:4px">${k === "yes" ? `<b style="color:var(--bad)">−${QC_PTS} على د. ${esc(i.qcDocName || "")}</b>` : '<b class="okt">متحسبش</b>'} <small class="muted">· ${esc(i.qcBy || "")} ${fmtD(i.qcAt)} ${fmtT(i.qcAt)}</small> <button class="sm" data-qund="${i.id}">↩️ رجوع في القرار</button></div>`)).join("")}</div>` : '<p class="muted" style="text-align:center">مفيش</p>');
      const ps = $("#qcPer", box);
      if (ps) ps.onchange = (e) => {
        root._qcP = e.target.value;
        redraw();
      };
    }
    fillThumbs(box);
    $$("[data-io]", box).forEach((im) => im.onclick = () => openO(im.dataset.io));
    const all = () => [...issues, ...qcLists.yes || [], ...qcLists.no || []];
    $$("[data-qno]", box).forEach((b) => b.onclick = async () => {
      const i = issues.find((x) => x.id === b.dataset.qno);
      if (!i) return;
      b.disabled = true;
      await B.set("issues", i.id, { done: true, doneAt: Date.now(), doneBy: ME.name, qcDec: "no", qcBy: ME.name, qcAt: Date.now() }, true);
      qcLists.no = null;
      toast("❎ اتسجّل: مش خطأ", "رجوع", () => qcUndo(i, redraw));
    });
    $$("[data-qyes]", box).forEach((b) => b.onclick = () => {
      const i = issues.find((x) => x.id === b.dataset.qyes);
      if (!i) return;
      const ds = qcDocsOf(i.branch || "فيصل");
      const m = modal(`<h3>⚠️ ${QC_TNAME} −${QC_PTS}</h3><p class="muted">${esc(i.zone || "")} · ${money(i.amount)} ج · فرع ${esc(i.branch || "")}</p><p><b>مين الدكتور المسؤول؟</b></p><div style="display:grid;gap:6px">${ds.map((d) => `<button class="sm" data-qd="${esc(d.id)}" style="padding:10px;font-size:16px">${esc(d.ar || d.en || d.name || d.id)}</button>`).join("") || '<p class="muted">مفيش دكاترة في برنامج الجودة</p>'}</div><button class="ghost" style="width:100%;margin-top:8px" data-x>إلغاء</button>`);
      $("[data-x]", m).onclick = () => m.remove();
      $$("[data-qd]", m).forEach((x) => x.onclick = async () => {
        $$("button", m).forEach((y) => y.disabled = true);
        x.textContent = "⏳ بيتسجّل…";
        try {
          await qcCount(i, x.dataset.qd);
          m.remove();
          qcLists.yes = null;
          toast(`⚠️ اتحسب على د. ${qcDocName(x.dataset.qd)}`, "رجوع", () => qcUndo({ ...i, qcDec: "yes", qcRid: i._rid, qcPhoto: i._ph }, redraw));
        } catch (e) {
          console.warn(e);
          $$("button", m).forEach((y) => y.disabled = false);
          x.textContent = qcDocName(x.dataset.qd);
          toast("ما اتسجّلش — جرّبي تاني");
        }
      });
    });
    $$("[data-qund]", box).forEach((b) => b.onclick = () => {
      const i = all().find((x) => x.id === b.dataset.qund);
      if (!i) return;
      if (!confirm(i.qcDec === "yes" ? `ترجعي في الخطأ؟ هيتشال من على د. ${i.qcDocName || ""} في برنامج الجودة والبلاغ يرجع للجديد` : "ترجعي في القرار؟ البلاغ هيرجع للجديد")) return;
      b.disabled = true;
      qcUndo(i, redraw);
    });
  }).catch((e) => {
    console.warn(e);
    box.innerHTML = `<p class="muted" style="text-align:center">ما قدرتش أوصل لبرنامج الجودة — ${esc((e == null ? void 0 : e.message) || "")}</p><button class="sm" id="qcOut">اربط حساب تاني</button>`;
    const o = $("#qcOut", box);
    if (o) o.onclick = async () => {
      (await sbc()).auth.signOut();
      QCS = null;
      redraw();
    };
  });
}
async function qcCount(i, doc, save) {
  const sb = await sbc(), rid = "rp" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), day = workDayOf(i.ts);
  let photo = null;
  try {
    const d = await loadPhoto(i.orderId);
    if (d) {
      const blob = await (await fetch(d)).blob();
      const path = `${day}/${rid}.jpg`;
      const { error: error2 } = await sb.storage.from("qc-photos").upload(path, blob, { contentType: "image/jpeg" });
      if (!error2) photo = path;
      else console.warn(error2);
    }
  } catch (x) {
    console.warn(x);
  }
  const ty = QCS == null ? void 0 : QCS.type, note = [i.kind, i.note, i.zone, money(i.amount) + " ج"].filter(Boolean).join(" — ");
  const r = { id: rid + "e", doctor: doc, branch: qcBrId(i.branch || "فيصل"), day, shift: "", customer: i.cust || i.phone || i.zone || "—", review_id: rid, by_name: ME.name, created_at: (/* @__PURE__ */ new Date()).toISOString(), type: (ty == null ? void 0 : ty.id) || "rider_prep", tname: (ty == null ? void 0 : ty.ar) || QC_TNAME, qty: 1, pts: QC_PTS, note, photo };
  const { error } = await sb.from("qc_errors").insert([r]);
  if (error) {
    if (photo) sb.storage.from("qc-photos").remove([photo]).catch(() => {
    });
    throw error;
  }
  i._rid = rid;
  i._ph = photo;
  if (save) return save({ rid, photo, doc });
  await B.set("issues", i.id, { done: true, doneAt: Date.now(), doneBy: ME.name, qcDec: "yes", qcDoc: doc, qcDocName: qcDocName(doc), qcRid: rid, qcPhoto: photo || "", qcBy: ME.name, qcAt: Date.now() }, true);
}
async function qcUndo(i, redraw) {
  try {
    if (i.qcDec === "yes" && i.qcRid) {
      const sb = await sbc();
      const { error } = await sb.from("qc_errors").delete().eq("review_id", i.qcRid);
      if (error) throw error;
      if (i.qcPhoto) sb.storage.from("qc-photos").remove([i.qcPhoto]).catch(() => {
      });
    }
    await B.set("issues", i.id, { done: false, qcDec: null, qcDoc: null, qcDocName: null, qcRid: null, qcPhoto: null, qcUndoBy: ME.name, qcUndoAt: Date.now() }, true);
    qcLists = { yes: null, no: null };
    toast("↩️ رجع للبلاغات الجديدة");
    redraw && redraw();
  } catch (e) {
    console.warn(e);
    toast("ما قدرتش أرجّع — جرّبي تاني");
  }
}
const CAN_SKIP = ["change", "absent"];
let cqSeg = "open";
function qcCancelView(root, seg, bindSeg, bf, findOrder) {
  const redraw = () => qcCancelView(root, seg, bindSeg, bf, findOrder), P = root._cqP || periodOf();
  root.innerHTML = seg + `<div class="seg" style="margin-bottom:10px"><button data-cs="open" class="${cqSeg === "open" ? "on" : ""}">🆕 جديدة</button><button data-cs="yes" class="${cqSeg === "yes" ? "on" : ""}">✅ أخطاء اتحسبت</button><button data-cs="no" class="${cqSeg === "no" ? "on" : ""}">❎ أخطاء متحسبتش</button></div>
    <div class="filters"><select id="cqPer">${periodsBack(8).map((p) => `<option value="${p}" ${p === P ? "selected" : ""}>${periodLabel(p)}</option>`).join("")}</select></div><div id="cqBox"><p class="muted">بيحمّل…</p></div>`;
  bindSeg();
  $$("[data-cs]", root).forEach((b) => b.onclick = () => {
    cqSeg = b.dataset.cs;
    redraw();
  });
  $("#cqPer", root).onchange = (e) => {
    root._cqP = e.target.value;
    redraw();
  };
  const box = $("#cqBox", root);
  Promise.all([qcSetup(), B.query("orders", [["status", "==", "canceled"], ["period", "==", P], ...bf]).catch(() => [])]).then(([S, l]) => {
    if (!S) {
      box.innerHTML = '<p class="muted" style="text-align:center">اربطي حساب برنامج الجودة الأول من تاب «بلاغات المناديب»</p>';
      return;
    }
    l = l.filter((o) => !CAN_SKIP.includes(canKind(o.canReason)));
    l.forEach((o) => ACC_O.set(o.id, o));
    const v = l.filter((o) => cqSeg === "open" ? !o.cq : o.cq === cqSeg).sort((a, b) => (b.tCan || b.tOut) - (a.tCan || a.tOut));
    const row = (o) => `<div class="order"><img class="th" data-ph-id="${o.id}" data-acrc="${o.id}" style="cursor:pointer" alt=""><div class="info"><div><b>${esc(o.zone || "")}</b> · ${money(o.amount)} ج <span class="muted">· فرع ${esc(o.branch || "")}</span> <small class="muted">🛵 ${esc(o.name || "")}</small></div>
      <div>✖ ${esc(canReasonTxt(o.canReason))}</div>${o.cust ? `<div>👤 ${esc(o.cust)}</div>` : ""}<div class="muted">طلع ${fmtD(o.tOut)} ${fmtT(o.tOut)}${o.tCan ? ` · اتلغى ${fmtT(o.tCan)}` : ""}</div>
      ${cqSeg === "open" ? `<div class="row" style="margin-top:6px;gap:6px"><button class="sm bad" data-cyes="${o.id}">⚠️ إلغاء بسبب مشكلة</button><button class="sm" data-cno="${o.id}">❎ مش خطأ</button></div>` : `<div style="margin-top:4px">${o.cq === "yes" ? `<b style="color:var(--bad)">−${QC_PTS} على د. ${esc(o.cqDocName || "")}</b>` : '<b class="okt">متحسبش</b>'} <small class="muted">· ${esc(o.cqBy || "")} ${fmtD(o.cqAt)} ${fmtT(o.cqAt)}</small> <button class="sm" data-cund="${o.id}">↩️ رجوع في القرار</button></div>`}</div></div>`;
    box.innerHTML = `<p class="muted" style="margin:0 0 6px">الإلغاءات من المناديب ما عدا «مش موجود» و«هيزوّد أو هيغيّر». «إلغاء بسبب مشكلة» بيسجّل ${QC_TNAME} −${QC_PTS} على الدكتور اللي تختاريه بصورة الريسيت.</p>` + (v.length ? `<div class="card">${v.map(row).join("")}</div>` : '<p class="muted" style="text-align:center">مفيش 👌</p>');
    fillThumbs(box);
    const fs = { cq: null, cqDoc: null, cqDocName: null, cqRid: null, cqPhoto: null };
    const asItem = (o) => ({ id: o.id, orderId: o.id, ts: o.tCan || o.tOut, branch: o.branch, zone: o.zone, amount: o.amount, kind: "إلغاء أوردر: " + canReasonTxt(o.canReason), note: "", cust: o.cust, phone: o.phone });
    $$("[data-cno]", box).forEach((b) => b.onclick = async () => {
      b.disabled = true;
      await B.set("orders", b.dataset.cno, { cq: "no", cqBy: ME.name, cqAt: Date.now() }, true);
      toast("❎ اتسجّل: مش خطأ");
      redraw();
    });
    $$("[data-cyes]", box).forEach((b) => b.onclick = () => {
      const o = l.find((x) => x.id === b.dataset.cyes);
      if (!o) return;
      const ds = qcDocsOf(o.branch || "فيصل");
      const m = modal(`<h3>⚠️ ${QC_TNAME} −${QC_PTS}</h3><p class="muted">${esc(o.zone || "")} · ${money(o.amount)} ج · ${esc(canReasonTxt(o.canReason))}</p><p><b>مين الدكتور المسؤول؟</b></p><div style="display:grid;gap:6px">${ds.map((d) => `<button class="sm" data-qd="${esc(d.id)}" style="padding:10px;font-size:16px">${esc(d.ar || d.en || d.name || d.id)}</button>`).join("") || '<p class="muted">مفيش دكاترة في برنامج الجودة</p>'}</div><button class="ghost" style="width:100%;margin-top:8px" data-x>إلغاء</button>`);
      $("[data-x]", m).onclick = () => m.remove();
      $$("[data-qd]", m).forEach((x) => x.onclick = async () => {
        $$("button", m).forEach((y) => y.disabled = true);
        x.textContent = "⏳ بيتسجّل…";
        try {
          await qcCount(asItem(o), x.dataset.qd, ({ rid, photo, doc }) => B.set("orders", o.id, { cq: "yes", cqDoc: doc, cqDocName: qcDocName(doc), cqRid: rid, cqPhoto: photo || "", cqBy: ME.name, cqAt: Date.now() }, true));
          m.remove();
          toast(`⚠️ اتحسب على د. ${qcDocName(x.dataset.qd)}`);
          redraw();
        } catch (e) {
          console.warn(e);
          $$("button", m).forEach((y) => y.disabled = false);
          x.textContent = qcDocName(x.dataset.qd);
          toast("ما اتسجّلش — جرّبي تاني");
        }
      });
    });
    $$("[data-cund]", box).forEach((b) => b.onclick = async () => {
      const o = l.find((x) => x.id === b.dataset.cund);
      if (!o) return;
      if (!confirm(o.cq === "yes" ? `ترجعي في الخطأ؟ هيتشال من على د. ${o.cqDocName || ""} في برنامج الجودة` : "ترجعي في القرار؟")) return;
      b.disabled = true;
      try {
        if (o.cq === "yes" && o.cqRid) {
          const sb = await sbc();
          const { error } = await sb.from("qc_errors").delete().eq("review_id", o.cqRid);
          if (error) throw error;
          if (o.cqPhoto) sb.storage.from("qc-photos").remove([o.cqPhoto]).catch(() => {
          });
        }
        await B.set("orders", o.id, { ...fs, cqUndoBy: ME.name, cqUndoAt: Date.now() }, true);
        toast("↩️ رجع للجديدة");
        redraw();
      } catch (e) {
        console.warn(e);
        b.disabled = false;
        toast("ما قدرتش أرجّع — جرّبي تاني");
      }
    });
  }).catch((e) => {
    console.warn(e);
    box.innerHTML = `<p class="muted" style="text-align:center">ما قدرتش أوصل لبرنامج الجودة — ${esc((e == null ? void 0 : e.message) || "")}</p>`;
  });
}
function issuesHTML(iss) {
  return iss.length ? `<div class="card" style="border:2px solid #e5a3a3"><h3>⚠️ بلاغات المناديب (${iss.length}) <span class="muted" style="font-size:12px">🔒 مش ظاهرة للدكاترة</span></h3>${iss.sort((a, b) => b.ts - a.ts).map((i) => `<div class="order"><img class="th" data-ph-id="${i.orderId}" data-io="${i.orderId}" style="cursor:pointer" alt=""><div class="info"><div><b>🛵 ${esc(i.name)}</b> — ${esc(i.zone)} · ${money(i.amount)} ج <span class="muted">· فرع ${esc(i.branch || "")}</span></div>${i.kind ? `<div>${esc(i.kind)}</div>` : ""}${i.note ? `<div>📝 ${esc(i.note)}</div>` : ""}${i.phone ? `<div>${telLink(i.phone)}</div>` : ""}<div class="muted">${fmtT(i.ts)} · ${ago(i.ts)}</div></div><button class="sm ok" data-idone="${i.id}">✓ اتحل</button></div>`).join("")}</div>` : "";
}
function bindIssues(root, findOrder) {
  fillThumbs(root);
  $$("[data-idone]", root).forEach((b) => b.onclick = () => fire(B.set("issues", b.dataset.idone, { done: true, doneAt: Date.now(), doneBy: ME.name }, true)));
  $$("[data-io]", root).forEach((im) => im.onclick = async () => {
    const id = im.dataset.io;
    const o = findOrder(id) || await B.get("orders", id).catch(() => null);
    if (o) receiptModal({ id, ...o }, true);
  });
}
let _lk = null, _lkT = 0, _lkP = null;
async function linkKey() {
  if (_lk) return _lk;
  if (_lkP) return _lkP;
  if (Date.now() - _lkT < 6e4) return null;
  _lkT = Date.now();
  _lkP = (async () => {
    var _a2;
    try {
      _lk = ((_a2 = await B.get("adj", "_link")) == null ? void 0 : _a2.k) || null;
    } catch (e) {
    }
    _lkP = null;
    return _lk;
  })();
  return _lkP;
}
const lkRpc = async (fn, a) => {
  const k = await linkKey(), sb = await sbc();
  return sb.rpc(fn, k ? { ...a, p_k: k } : a);
};
const normMob = (v) => {
  const d = String(v || "").replace(/[٠-٩]/g, (x) => "٠١٢٣٤٥٦٧٨٩".indexOf(x)).replace(/\D/g, "").replace(/^0020|^20(?=1\d{9}$)/, "").replace(/^(?=1\d{9}$)/, "0");
  return /^01\d{9}$/.test(d) ? d : "";
};
let _stSig = "";
async function sbStaffPut(us) {
  try {
    if ((ME == null ? void 0 : ME.role) !== "admin") return;
    const b = { "فيصل": "faisal", "الحدايق": "hadayek" };
    const rows = us.filter((u) => u.role === "rider" && b[u.branch]).map((u) => ({ b: b[u.branch], u: u.id, n: u.name || "", p: u.mob || "", a: !!u.active, new: Date.now() - (u.createdAt || 0) < 3 * 864e5 }));
    const sig = JSON.stringify(rows);
    if (!rows.length || sig === _stSig || !await linkKey()) return;
    _stSig = sig;
    const { error } = await lkRpc("acc_rider_put", { p_rows: rows });
    if (error) _stSig = "";
  } catch (e) {
    _stSig = "";
  }
}
function adjRows(P, adjL, ids) {
  const [y, m, h] = P.split("-").map(Number), last = new Date(y, m, 0).getDate(), from = `${y}-${pad(m)}-${h === 1 ? "01" : "16"}`, to = `${y}-${pad(m)}-${h === 1 ? 15 : last}`;
  const rows = adjL.filter((a) => ids.has(a.uid) && a.id && +a.hours).map((a) => ({ id: a.id, uid: a.uid, name: a.name || "", hours: +a.hours, reason: a.reason || "", day: a.day || workDayOf(a.ts || Date.now()), ts: a.ts || 0 })).filter((r) => r.day >= from && r.day <= to);
  return { from, to, rows };
}
let _adjSig = "", _adjT = 0;
function sbRiderAdj(br, P, adjL, rs) {
  try {
    const ids = new Set(rs.map((u) => u.id));
    if (!ids.size) return;
    const { from, to, rows } = adjRows(P, adjL, ids);
    const sig = JSON.stringify(rows);
    if (sig === _adjSig && Date.now() - _adjT < 30 * 6e4) return;
    _adjSig = sig;
    _adjT = Date.now();
    lkRpc("rider_adj_put", { p_branch: br, p_from: from, p_to: to, p_rows: rows }).catch(() => {
    });
  } catch (e) {
  }
}
const _hm = (ms) => new Date(ms).toLocaleTimeString("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit" });
const segsOf = (l) => mergeSegs(l).map(([a, b, op]) => _hm(a) + "-" + (op ? "" : _hm(b))).join(",");
const prevPer = (P) => {
  const [y, m, h] = P.split("-").map(Number);
  return h === 2 ? `${y}-${pad(m)}-1` : `${m === 1 ? y - 1 : y}-${pad(m === 1 ? 12 : m - 1)}-2`;
};
async function paySync(us) {
  if ((ME == null ? void 0 : ME.role) !== "admin" || !await linkKey()) return;
  const P0 = periodOf(), dd = (+caiDay(Date.now()).slice(8) - 1) % 15 + 1, Ps = dd <= 6 ? [P0, prevPer(P0)] : [P0], td = workDay();
  for (const P of Ps) {
    const [S, A] = await Promise.all([B.query("shifts", [["period", "==", P]]), B.query("adj", [["period", "==", P]])]);
    if (!S.length) continue;
    for (const br of ["فيصل", "الحدايق"]) {
      const L2 = S.filter((x) => x.start && (x.branch || "فيصل") === br), G = {};
      L2.forEach((x) => {
        var _a2;
        return (G[_a2 = x.uid + "|" + workDayOf(x.start)] || (G[_a2] = [])).push(x);
      });
      const rows = Object.entries(G).filter(([k, l]) => k.split("|")[1] < td && l.every((x) => x.end)).map(([k, l]) => ({ uid: k.split("|")[0], day: k.split("|")[1], name: l[0].name || "", hours: Math.round(hoursOf(l) * 100) / 100, segs: segsOf(l) }));
      const kk = "paySent|" + P + "|" + br;
      let old = [];
      try {
        old = JSON.parse(localStorage.getItem(kk) || "[]");
      } catch (e) {
      }
      if (old.filter((k) => !G[k]).length > 3) continue;
      old.filter((k) => !G[k]).forEach((k) => rows.push({ uid: k.split("|")[0], day: k.split("|")[1], name: "", hours: 0, segs: "" }));
      if (rows.length) {
        const { data, error } = await lkRpc("rider_days_fix", { p_branch: br, p_rows: rows });
        if (!error && data >= 0) try {
          localStorage.setItem(kk, JSON.stringify(rows.filter((r) => r.hours > 0).map((r) => r.uid + "|" + r.day)));
        } catch (e) {
        }
      }
      const ids = /* @__PURE__ */ new Set([...L2.map((x) => x.uid), ...us().filter((u) => u.role === "rider" && (u.branch || "فيصل") === br).map((u) => u.id)]);
      if (ids.size) {
        const { from, to, rows: R } = adjRows(P, A, ids);
        await lkRpc("rider_adj_put", { p_branch: br, p_from: from, p_to: to, p_rows: [...R, ...[...ids].map((uid) => ({ uid, id: "" }))] });
      }
    }
  }
}
let _psOn = false;
function shSyncWatch(us) {
  if (_psOn || (ME == null ? void 0 : ME.role) !== "admin") return;
  _psOn = true;
  let t = null;
  const go = (ms) => {
    clearTimeout(t);
    t = setTimeout(() => paySync(us).catch((x) => console.warn("paySync", x)), ms);
  };
  go(2e4);
  ["set", "del", "add"].forEach((k) => {
    const o = B[k].bind(B);
    B[k] = (c, ...a) => {
      const r = o(c, ...a);
      if (c === "shifts" || c === "adj") Promise.resolve(r).then(() => go(5e3), () => {
      });
      return r;
    };
  });
}
function sbRiderDay(br, rep, lS, lO) {
  try {
    const day = workDay(), ok = (o) => !o.voided && o.status !== "out" && o.status !== "canceled";
    const rows = rep.filter((r) => r.uid).map((r) => {
      var _a2, _b2;
      return {
        uid: r.uid,
        name: r.name,
        hours: Math.round(hoursOf(lS.filter((x) => x.uid === r.uid && x.start && workDayOf(x.start) === day)) * 100) / 100,
        segs: segsOf(lS.filter((x) => x.uid === r.uid && x.start && workDayOf(x.start) === day)),
        rank: (_a2 = r.rank) != null ? _a2 : "",
        rate: (_b2 = r.rate) != null ? _b2 : "",
        orders: lO.filter((o) => o.uid === r.uid && ok(o) && workDayOf(o.tOut || 0) === day).length,
        amount: Math.round(lO.filter((o) => o.uid === r.uid && ok(o) && workDayOf(o.tOut || 0) === day).reduce((t, o) => t + (+o.amount || 0), 0))
      };
    }).filter((x) => x.hours > 0 || x.orders);
    if (rows.length) lkRpc("rider_day_put", { p_branch: br, p_day: day, p_rows: rows }).catch(() => {
    });
    const od = lO.filter((o) => o.tOut && (o.branch || "فيصل") === br && workDayOf(o.tOut) === day).map((o) => ({ id: o.id, uid: o.uid || "", name: o.name || "", amount: +o.amount || 0, pay: o.pay || "", st: o.voided ? "voided" : o.status || "", t: o.tOut, ph: String(o.phone || "").replace(/\D/g, "").slice(-11), ret: +o.ret || 0 }));
    if (od.length) lkRpc("rider_orders_put", { p_branch: br, p_day: day, p_rows: od.slice(0, 400) }).catch(() => {
    });
  } catch (e) {
  }
}
const workDayOf = (ms) => caiDay(ms);
const workDay = () => caiDay(Date.now());
function groupByRider(today, unsettled, uids, hands = [], extra = []) {
  const names = {};
  [...today, ...unsettled].forEach((o) => names[o.uid] = o.name);
  const ids = uids || [...new Set([...today, ...unsettled.filter((o) => !o.voided), ...hands, ...extra].map((o) => o.uid))];
  hands.forEach((h) => {
    var _a2;
    return names[_a2 = h.uid] || (names[_a2] = h.name);
  });
  extra.forEach((x) => {
    var _a2;
    return names[_a2 = x.uid] || (names[_a2] = x.name);
  });
  return ids.map((uid) => ({ uid, name: names[uid] || "", hand: hands.filter((h) => h.uid === uid), today: today.filter((o) => o.uid === uid), unsettled: unsettled.filter((o) => o.uid === uid) }));
}
function showStaff() {
  var _a2;
  (_a2 = ME.homeBranch) != null ? _a2 : ME.homeBranch = ME.branch;
  {
    let sb = "";
    try {
      sb = localStorage.getItem("staffBr") || "";
    } catch (e) {
    }
    if (BRANCHES.includes(sb)) ME.branch = sb;
    else if (!BRANCHES.includes(ME.homeBranch)) ME.branch = BRANCHES[0];
  }
  const LIM = !!ME.lim;
  let ds = workDay(), view = LIM ? "issues" : "board", gR = "", gF = "all", today = [], unsettled = [], known = null, knownRet = null, unT = null;
  let trQ = "", trMsg = "", trShowDone = false, trShowFree = false, accDay = "", accR = "", gQ = "", trDay = "", trs = [], trUn = null, bks = [], bkUn = null, trO = { day: "", at: 0, l: [] };
  const listenBk = () => {
    bkUn && bkUn();
    bkUn = null;
    bks = [];
    if (!bkOn()) return;
    bkUn = B.listen("banktr", [["day", "==", trDay || workDay()], ...bf], (l) => {
      bks = l;
      autoBk();
      if (view === "trf") draw();
    });
  };
  sub(() => bkUn && bkUn());
  const listenTr = () => {
    trUn && trUn();
    trs = [];
    listenBk();
    if (trDay) {
      trUn = B.listen("transfers", [["day", "==", trDay], ...bf], (l) => {
        trs = l.filter((t) => !t.hidden);
        if (view === "trf") draw();
      });
      return;
    }
    trUn = B.listen("transfers", [["day", "==", workDay()], ...bf], (l) => {
      trs = l.filter((t) => !t.hidden);
      if (view === "trf") draw();
    });
  };
  sub(() => trUn && trUn());
  let DUPT = {}, trPrev = null, trPrevT = 0, trPrevD = "";
  const hS = (x) => {
    let h = 0;
    for (let i = 0; i < x.length; i += 7) h = h * 31 + x.charCodeAt(i) | 0;
    return x.length + ":" + h;
  };
  const trKeys = (t) => {
    const k = [];
    if (t.img) k.push("i" + hS(t.img));
    const n = String(t.ocr || "").replace(/\s+/g, "");
    if (n.length > 40) k.push("o" + hS(n));
    const tm = [...String(t.ocr || "").matchAll(/\b(\d{1,2}[:.]\d{2})\b/g)].map((m) => m[1].replace(".", ":"));
    if (tm.length && t.amount) k.push("a" + t.amount + "|" + [...new Set(tm)].sort().join(","));
    return k;
  };
  function trDupCalc(T) {
    const wdN = workDay();
    if (!trPrev || trPrevD !== wdN || Date.now() - trPrevT > 2 * 36e5) {
      trPrevT = Date.now();
      trPrevD = wdN;
      const d3 = workDayOf(Date.now() - 3 * 864e5);
      B.query("transfers", [["day", ">=", d3], ["day", "<", wdN]]).then((l) => {
        trPrev = l.filter((t) => !t.hidden);
        if (view === "trf") draw();
      }).catch(() => {
        trPrev = [];
      });
    }
    const all = [...new Map([...trPrev || [], ...T].map((t) => [t.id, t])).values()].filter((t) => !t.hidden).sort((a, b) => a.ts - b.ts), seen = {};
    DUPT = {};
    all.forEach((t) => {
      const k = trKeys(t), first = k.map((x) => seen[x]).find(Boolean);
      if (first) {
        DUPT[t.id] = `نفس تحويل ${first.day !== t.day ? fmtD(first.ts) + " " : ""}الساعة ${fmtT(first.ts)}${first.by ? " (" + first.by + ")" : ""}${first.amount ? " · " + money(first.amount) + " ج" : ""}`;
        if (!DUPT[first.id]) DUPT[first.id] = `اتلزقت تاني الساعة ${fmtT(t.ts)}${t.by ? " (" + t.by + ")" : ""}`;
      }
      k.forEach((x) => seen[x] || (seen[x] = t));
    });
  }
  function matchTransfers(T, O) {
    const cand = O.filter((o) => !o.voided && o.status !== "canceled" && trMethodOf(o)), used = /* @__PURE__ */ new Set(), M = {};
    T.filter((t) => t.orderId && cand.some((o) => o.id === t.orderId)).forEach((t) => {
      M[t.id] = t.orderId;
      used.add(t.orderId);
    });
    T.filter((t) => !M[t.id] && t.orderId !== "__none__" && !String(DUPT[t.id] || "").startsWith("نفس")).sort((a, b) => a.ts - b.ts).forEach((t) => {
      const net = (o) => (+o.amount || 0) - (+o.ret || 0);
      const c = cand.filter((o) => !used.has(o.id) && (Math.abs(net(o) - t.amount) <= 1 || Math.abs((+o.amount || 0) - t.amount) <= 1) && t.ts - o.tOut > -3 * 36e5 && t.ts - o.tOut < 12 * 36e5).sort((a, b) => (trMethodOf(b) === t.method) - (trMethodOf(a) === t.method) || Math.abs(t.ts - a.tOut) - Math.abs(t.ts - b.tOut))[0];
      if (c) {
        M[t.id] = c.id;
        used.add(c.id);
      }
    });
    return { M, cand, used };
  }
  const bkOn = () => (trDay || workDay()) >= BANK_FROM;
  function matchBank(T, O, M) {
    const { cand } = matchTransfers(T, O), used = /* @__PURE__ */ new Set(), BM = {}, shot = {};
    Object.entries(M).forEach(([t, o]) => {
      const x = T.find((z) => z.id === t);
      if (x == null ? void 0 : x.amount) (shot[o] || (shot[o] = [])).push(+x.amount);
    });
    bks.forEach((b) => {
      if (b.orderId && cand.some((o) => o.id === b.orderId) && !BM[b.orderId]) {
        BM[b.orderId] = b;
        used.add(b.id);
      }
    });
    cand.filter((o) => !BM[o.id]).sort((a, b) => !!a.payReq - !!b.payReq || a.tOut - b.tOut).forEach((o) => {
      const am = [netAmt(o), (+o.amount || 0) - (+o.ret || 0), ...shot[o.id] || []];
      const b = bks.filter((b2) => !used.has(b2.id) && !b2.orderId && am.some((a) => a > 0 && Math.abs(a - b2.amt) < 0.5) && b2.ts - o.tOut > -12 * 36e5 && b2.ts - o.tOut < 12 * 36e5).sort((x, y) => Math.abs(x.ts - o.tOut) - Math.abs(y.ts - o.tOut))[0];
      if (b) {
        BM[o.id] = b;
        used.add(b.id);
      }
    });
    return { BM, free: bks.filter((b) => !used.has(b.id)).sort((a, b) => b.ts - a.ts) };
  }
  let abT = 0;
  const abDone = /* @__PURE__ */ new Set();
  function autoBk() {
    clearTimeout(abT);
    abT = setTimeout(() => {
      if (LIM || !bkOn() || trDay || !bks.length) return;
      const O = [...new Map([...unsettled, ...today].map((o) => [o.id, o])).values()], { M } = matchTransfers(trs, O), { BM } = matchBank(trs, O, M);
      const P = O.filter((o) => o.payReq && TR_METHODS.includes(o.payReq) && !o.voided && !o.settled && o.status !== "canceled"), k = (o) => Math.round(netAmt(o) * 100);
      P.forEach((o) => {
        const b = BM[o.id];
        if (!b || b.orderId || abDone.has(o.id) || Math.abs(b.amt - netAmt(o)) >= 0.01 || b.ts - o.tOut < -3 * 36e5 || b.ts - o.tOut > 6 * 36e5) return;
        if (P.some((x) => k(x) === k(o) && !BM[x.id])) return;
        abDone.add(o.id);
        fire(B.set("banktr", b.id, { orderId: o.id, by: AUTOBK, at: Date.now() }, true));
        fire(B.set("orders", o.id, { pay: "transfer", payMethod: o.payReq, payReq: null, transferBy: AUTOBK }, true));
        payOkPush(o);
        trO.at = 0;
        toast(`🏦 وصل ${money(b.amt)} ج — أوردر ${o.zone} (${o.name}) اتأكد لوحده`);
      });
    }, 1500);
  }
  const BKN = { QNB: "QNB", NBE: "محفظة الأهلي", AHLY: "بنك الأهلي" };
  function transfersHTML(day, T, O) {
    trDupCalc(T);
    const { M, cand, used } = matchTransfers(T, O), oById = Object.fromEntries(O.map((o) => [o.id, o])), { BM, free } = matchBank(T, O, M), on = bkOn();
    const bkUndo = (o) => BM[o.id] && !o.settled ? `<button class="sm" data-bkback="${o.id}">↩️ رجوع</button>` : "";
    const bTag = (o) => BM[o.id] ? `<div class="trsub okt">🏦 وصل ${BKN[BM[o.id].acct] || "البنك"} الساعة ${fmtT(BM[o.id].ts)} ✓</div>` : on ? '<div class="trsub late">⏳ البنك لسه</div>' : "";
    const mt = T.filter((t) => M[t.id]).sort((a, b) => {
      var _a3, _b2;
      return (((_a3 = oById[M[a.id]]) == null ? void 0 : _a3.tOut) || a.ts) - (((_b2 = oById[M[b.id]]) == null ? void 0 : _b2.tOut) || b.ts);
    }), ut = T.filter((t) => !M[t.id]).sort((a, b) => a.ts - b.ts), uo0 = cand.filter((o) => !used.has(o.id)).sort((a, b) => a.tOut - b.tOut), byBk = uo0.filter((o) => !o.payReq && BM[o.id]), noShot = (o) => !o.payReq && !BM[o.id] && String(o.transferBy || "").includes(NOSHOT), ns = uo0.filter(noShot), uo = uo0.filter((o) => !noShot(o) && !byBk.includes(o));
    const net = (o) => (+o.amount || 0) - (+o.ret || 0);
    const mPend = mt.filter((t) => oById[M[t.id]].payReq && oById[M[t.id]].status !== "canceled"), mDone = mt.filter((t) => !mPend.includes(t));
    const tTh = (t) => (t == null ? void 0 : t.img) ? `<img class="trth" src="${t.img}" data-trimg="${t.id}" title="صورة التحويل">` : '<span class="trth trno">💸</span>';
    const oTh = (o) => o ? `<img class="trth" data-ph-id="${o.id}" data-trrc="${o.id}" alt="" title="صورة الريسيت">` : '<span class="trth trno">🧾</span>';
    const dup = (t) => DUPT[t.id] ? `<div class="trdup">🔴 مكرر! ${esc(DUPT[t.id])}</div>` : "";
    const amtT = (t) => `${t.amount ? `<b class="tramt">${money(t.amount)} ج</b>` : '<b class="late">❓ المبلغ مش واضح</b>'}<button class="trx" data-tred="${t.id}" title="عدّل المبلغ">✏️</button>`;
    const oInf = (o) => `🛵 ${esc(o.name)} · ${esc(o.zone)} · ${fmtT(o.tOut)}${o.phone ? " · " + telA(o.phone) : ' · <span class="late">مفيش رقم</span>'}`;
    const ocrTel = (t) => {
      const m = toEn(String(t.ocr || "")).replace(/[\s-]/g, "").match(/(?:\+?20|0)1[0125]\d{8}/);
      return m ? "0" + m[0].replace(/^\+?20|^0/, "") : "";
    };
    const telA = (p) => `<a href="https://api.whatsapp.com/send?phone=${waNum(p)}" target="_blank" rel="noopener" dir="ltr" class="trwa">🟢${p}</a>`;
    const row = (cls, amts, thumbs, body, acts) => `<div class="trrow trc ${cls}" data-amts="${amts}"><div class="trths">${thumbs}</div><div class="trbody">${body}</div><div class="tracts">${acts}</div></div>`;
    const sec = (cls, title, n, html) => n ? `<div class="card trsec ${cls}"><h3>${title} <span class="pill">${n}</span></h3>${html}</div>` : "";
    return `<div class="card trtop" id="trForm"><div id="trDrop" tabindex="0" class="trdrop">📋 <b>الصق صورة التحويل هنا</b> <span class="muted">(Ctrl+V · أو اسحبها · أو دوس)</span><input id="trI" type="file" accept="image/*" multiple style="display:none"></div>
        <div class="trbar"><input type="date" id="trDay" value="${day}" max="${workDay()}">${day ? '<button class="sm" id="trOpen">↩︎ النهارده</button>' : ""}<input id="trQ" inputmode="decimal" placeholder="🔍 دوّر بالمبلغ" value="${esc(trQ)}">
        <span class="pill">💸 وصل ${T.length} · ${money(sumOf(T, "amount"))} ج</span><span class="pill">🛵 مكتوب ${cand.length} · ${money(cand.reduce((x, o) => x + net(o), 0))} ج</span></div>
        <p id="trSt" class="muted" style="margin:4px 0 0">${trMsg}</p></div>
      ${sec("trwarn", "🟠 محتاج تأكيدك", mPend.length, mPend.map((t) => {
      const o = oById[M[t.id]];
      return row(
        "",
        `${t.amount || ""},${ocrNums(t.ocr)},${o.amount},${net(o)}`,
        tTh(t) + oTh(o),
        `${amtT(t)}<span class="muted"> ↔ أوردر ${money(net(o))} ج (${trMethodOf(o)})</span><div class="trsub">${oInf(o)}</div>${bTag(o)}${t.orderId ? "" : '<div class="trsub muted">اتربط لوحده بالمبلغ</div>'}${dup(t)}`,
        `${!on || BM[o.id] ? `<button class="sm ok" data-trok="${t.id}">✓ أكّد</button>` : `<button class="sm" data-trmgr="${o.id}" data-shot="1">المدير أكّد</button>`}<button class="sm" data-trun="${t.id}">✗ مش ده</button>`
      );
    }).join("") + (mPend.filter((t) => !on || BM[M[t.id]]).length > 1 ? '<button class="ok" id="trAll" style="width:100%;margin-top:8px">✓ أكّد الكل</button>' : ""))}
      ${sec("trbad", "❌ مكتوب تحويل ومفيش صورة", uo.length, uo.map((o) => row(
      "",
      `${o.amount},${net(o)}`,
      '<span class="trth trno">❓</span>' + oTh(o),
      `<b class="tramt">${money(net(o))} ج</b> <span class="muted">(${trMethodOf(o)})</span><div class="trsub">${oInf(o)}</div>${o.payReq ? bTag(o) : ""}`,
      o.payReq && BM[o.id] ? `<button class="sm ok" data-trbk="${o.id}">✓ أكّد</button>` : o.payReq ? `<button class="sm ok" data-trmgr="${o.id}">${on ? "المدير أكّد" : "✓ مبعتش سكرين — المدير أكّد"}</button><button class="sm bad" data-pno="${o.id}">✗ ما اتحوّلش</button>` : ""
    )).join(""))}
      ${sec("trok", "☑️ اتأكد من المدير من غير سكرين", ns.length, ns.map((o) => row(
      "",
      `${o.amount},${net(o)}`,
      '<span class="trth trno">☑️</span>' + oTh(o),
      `<b class="tramt">${money(net(o))} ج</b> <span class="muted">(${trMethodOf(o)})</span><div class="trsub">${oInf(o)}</div><div class="trsub okt">✓ ${esc(o.transferBy || "")}</div>`,
      ME.role === "admin" && !o.settled ? `<button class="sm" data-trmgrun="${o.id}">↩︎ رجّعه مستني</button>` : ""
    )).join(""))}
      ${sec("trwarn", "⚠️ صورة تحويل مالهاش أوردر", ut.length, ut.map((t) => row(
      "",
      `${t.amount || ""},${ocrNums(t.ocr)}`,
      tTh(t),
      `${amtT(t)} <span class="muted">· ${fmtT(t.ts)} · ${esc(t.by || "")}</span>${ocrTel(t) ? `<div class="trsub">📱 الرقم اللي في الصورة: ${telA(ocrTel(t))}</div>` : ""}${dup(t)}<select data-trlink="${t.id}" class="trsel"><option value="">اربطها بأوردر…</option>${uo.concat(cand.filter((o) => used.has(o.id))).map((o) => `<option value="${o.id}">${esc(o.name)} · ${esc(o.zone)} · ${money(net(o))} ج · ${fmtT(o.tOut)}${o.phone ? " · " + o.phone : ""}</option>`).join("")}</select>`,
      `<button class="sm bad" data-trdel="${t.id}" title="شيل الصورة">🗑️</button>`
    )).join(""))}
      ${free.length ? `<details class="card trsec" id="trFree" ${trShowFree ? "open" : ""}><summary><b>🏦 وصل البنك ومالوش أوردر</b> <span class="pill">${free.length}</span></summary>${free.map((b) => row(
      "",
      b.amt,
      '<span class="trth trno">🏦</span>',
      `<b class="tramt">${money(b.amt)} ج</b> <span class="muted">· ${BKN[b.acct] || ""} · ${fmtT(b.ts)}</span>${cand.some((o) => o.payReq && !BM[o.id]) ? `<select data-bklink="${b.id}" class="trsel"><option value="">اربطها بأوردر…</option>${cand.filter((o) => o.payReq && !BM[o.id]).map((o) => `<option value="${o.id}">${esc(o.name)} · ${esc(o.zone)} · ${money(net(o))} ج</option>`).join("")}</select>` : ""}`,
      ""
    )).join("")}</details>` : ""}
      ${mDone.length + byBk.length ? `<details class="card trsec trok" id="trDone" ${trShowDone ? "open" : ""}><summary><b>✅ اتأكد</b> <span class="pill g">${mDone.length + byBk.length}</span> <span class="muted">· ${money(sumOf(mDone, "amount") + byBk.reduce((x, o) => x + netAmt(o), 0))} ج</span></summary>${byBk.sort((a, b) => a.tOut - b.tOut).map((o) => row("", `${o.amount},${net(o)}`, '<span class="trth trno">🏦</span>' + oTh(o), `<b class="tramt">${money(netAmt(o))} ج</b><div class="trsub">${oInf(o)}</div>${bTag(o)}`, bkUndo(o))).join("")}${mDone.map((t) => {
      const o = oById[M[t.id]];
      return row(
        "",
        `${t.amount || ""},${ocrNums(t.ocr)},${o.amount},${net(o)}`,
        tTh(t) + oTh(o),
        `${amtT(t)}<div class="trsub">${oInf(o)}</div>${BM[o.id] ? bTag(o) : ""}${dup(t)}`,
        bkUndo(o) || `<button class="trx" data-trun="${t.id}" title="فك الربط">✗</button>`
      );
    }).join("")}</details>` : ""}
      ${!T.length && !uo.length ? '<p class="muted" style="text-align:center">مفيش تحويلات لسه</p>' : ""}`;
  }
  function bindTransfers(O) {
    const { M } = matchTransfers(trs, O), oById = Object.fromEntries(O.map((o) => [o.id, o])), { BM } = matchBank(trs, O, M);
    const useBk = (o) => {
      const b = BM[o.id];
      if (b && b.orderId !== o.id) fire(B.set("banktr", b.id, { orderId: o.id, by: ME.name, at: Date.now() }, true));
    };
    $("#trDay").onchange = (e) => {
      trDay = e.target.value || "";
      listenTr();
      draw();
    };
    const op = $("#trOpen");
    if (op) op.onclick = () => {
      trDay = "";
      listenTr();
      draw();
    };
    trs.forEach((t) => {
      const o = oById[M[t.id]], ok = !!(o && !o.payReq && o.pay === "transfer");
      if (ok && t.done !== true) {
        t.done = true;
        fire(B.set("transfers", t.id, { done: true, ...t.orderId ? {} : { orderId: o.id } }, true));
      } else if (!ok && t.done === void 0) {
        t.done = false;
        fire(B.set("transfers", t.id, { done: false }, true));
      }
    });
    const fq = () => {
      const q = toEn(trQ).replace(/[^\d.]/g, "");
      $$("#sview .trrow").forEach((r) => {
        r.style.display = !q || r.dataset.amts.split(",").some((v) => v && String(+v).includes(q)) ? "" : "none";
      });
    };
    $("#trQ").oninput = (e) => {
      trQ = e.target.value;
      fq();
    };
    fq();
    const dz = $("#trDrop");
    dz.onclick = () => $("#trI").click();
    $("#trI").onchange = (e) => {
      [...e.target.files].forEach((f) => addTrImg(f, O));
      e.target.value = "";
    };
    dz.ondragover = (e) => {
      e.preventDefault();
      dz.style.background = "#ffe9c2";
    };
    dz.ondragleave = () => dz.style.background = "#fffaf0";
    dz.ondrop = (e) => {
      var _a3;
      e.preventDefault();
      dz.style.background = "#fffaf0";
      [...((_a3 = e.dataTransfer) == null ? void 0 : _a3.files) || []].filter((f) => f.type.startsWith("image/")).forEach((f) => addTrImg(f, O));
    };
    trPasteO = O;
    bindReq($("#sview"), (id) => O.find((o) => o.id === id));
    $$("[data-tred]").forEach((b) => b.onclick = () => {
      const t = trs.find((x) => x.id === b.dataset.tred);
      const v = prompt("المبلغ اللي في صورة التحويل؟", (t == null ? void 0 : t.amount) || "");
      if (v === null) return;
      const n = parseFloat(toEn(v));
      if (!(n > 0)) return toast("اكتب رقم صح");
      fire(B.set("transfers", b.dataset.tred, { amount: n, amountBy: ME.name }, true));
    });
    const confirmT = (t) => {
      const o = oById[M[t.id]];
      if (!o) return;
      if (o.payReq) {
        if (bkOn() && !BM[o.id]) return toast("لسه مفيش رسالة من البنك بالمبلغ ده");
        useBk(o);
        applyPayReq(o, !!BM[o.id]);
        o.payReq = null;
      }
      fire(B.set("transfers", t.id, { orderId: o.id, done: true }, true));
    };
    $$("[data-trok]").forEach((b) => b.onclick = () => {
      const t = trs.find((x) => x.id === b.dataset.trok);
      t && confirmT(t);
      trO.at = 0;
      toast("اتأكد ✓");
    });
    const all = $("#trAll");
    if (all) all.onclick = () => {
      trs.filter((t) => {
        var _a3;
        return M[t.id] && ((_a3 = oById[M[t.id]]) == null ? void 0 : _a3.payReq) && (!bkOn() || BM[M[t.id]]);
      }).forEach(confirmT);
      trO.at = 0;
      toast("اتأكد الكل ✓");
    };
    $$("[data-trun]").forEach((b) => b.onclick = () => fire(B.set("transfers", b.dataset.trun, { orderId: "__none__" }, true)));
    $$("[data-trmgr]").forEach((b) => b.onclick = () => {
      const o = oById[b.dataset.trmgr];
      if (!o || !o.payReq) return;
      if (!confirm(`${bkOn() ? "مفيش رسالة من البنك بالمبلغ ده" : "العميل مبعتش سكرين التحويل"} (${money((+o.amount || 0) - (+o.ret || 0))} ج — ${o.zone}).
المدير أكّدلك إن التحويل وصل؟ (هيتسجل باسمك)`)) return;
      const d = { pay: "transfer", payMethod: o.payReq, payReq: null, transferBy: `${ME.name} · ${b.dataset.shot ? NOBANK : bkOn() ? NOSHOT + " · من غير رسالة بنك" : NOSHOT} ${fmtT(Date.now())}` };
      fire(B.set("orders", o.id, d, true));
      Object.assign(o, d);
      trO.at = 0;
      toast("اتأكد ✓ (من غير سكرين — اتسجل باسمك)");
      draw();
    });
    $$("[data-trbk]").forEach((b) => b.onclick = () => {
      const o = oById[b.dataset.trbk];
      if (!(o == null ? void 0 : o.payReq) || !BM[o.id]) return;
      useBk(o);
      applyPayReq(o, true);
      o.payReq = null;
      trO.at = 0;
      toast("اتأكد ✓ — وصل البنك");
      draw();
    });
    $$("[data-bklink]").forEach((sl) => sl.onchange = () => {
      const b = bks.find((x) => x.id === sl.dataset.bklink), o = oById[sl.value];
      if (!b || !o) return;
      if (Math.abs(b.amt - netAmt(o)) >= 0.5 && !confirm(`المبلغ مختلف: وصل البنك ${money(b.amt)} ج والأوردر ${money(netAmt(o))} ج. تربطهم؟`)) {
        sl.value = "";
        return;
      }
      fire(B.set("banktr", b.id, { orderId: o.id, by: ME.name, at: Date.now() }, true));
    });
    $$("[data-bkback]").forEach((x) => x.onclick = () => {
      const o = oById[x.dataset.bkback], b = o && BM[o.id];
      if (!b || o.settled) return;
      if (!confirm(`ترجّع أوردر ${o.zone} (${money(netAmt(o))} ج) مستني التحويل؟`)) return;
      abDone.add(o.id);
      const d = { pay: "cash", payReq: o.payMethod || "انستاباي", payMethod: "", transferBy: `${ME.name} رجّعه مستني` };
      fire(B.set("banktr", b.id, { orderId: "__none__", by: ME.name, at: Date.now() }, true));
      fire(B.set("orders", o.id, d, true));
      Object.assign(o, d);
      trO.at = 0;
      toast("رجع مستني ✓");
      draw();
    });
    const tfr = $("#trFree");
    if (tfr) tfr.ontoggle = () => {
      trShowFree = tfr.open;
    };
    $$("[data-trmgrun]").forEach((b) => b.onclick = () => {
      const o = oById[b.dataset.trmgrun];
      if (!o || ME.role !== "admin") return;
      const d = { pay: "cash", payReq: o.payMethod || "انستاباي", payMethod: "", transferBy: `${ME.name} رجّعه مستني` };
      fire(B.set("orders", o.id, d, true));
      Object.assign(o, d);
      trO.at = 0;
      toast("اترجع مستني التحويل ✓");
      draw();
    });
    $$("[data-trlink]").forEach((sl) => sl.onchange = () => {
      if (sl.value) fire(B.set("transfers", sl.dataset.trlink, { orderId: sl.value }, true));
    });
    $$("[data-trdel]").forEach((b) => b.onclick = () => {
      if (confirm("تشيل صورة التحويل دي؟ (هتتسجّل باسمك)")) fire(B.set("transfers", b.dataset.trdel, { hidden: true, hiddenBy: ME.name, hiddenAt: Date.now() }, true));
    });
    fillThumbs($("#sview"));
    const tdn = $("#trDone");
    if (tdn) tdn.ontoggle = () => {
      trShowDone = tdn.open;
    };
    $$("[data-trrc]").forEach((im) => im.onclick = (e) => {
      e.preventDefault();
      const o = oById[im.dataset.trrc] || O.find((x) => x.id === im.dataset.trrc);
      if (o) receiptModal(o, false);
    });
    $$("[data-trimg]").forEach((a) => a.onclick = (e) => {
      e.preventDefault();
      const t = trs.find((x) => x.id === a.dataset.trimg);
      if (t == null ? void 0 : t.img) modal(`<img src="${t.img}" style="width:100%">${t.ocr ? `<details><summary class="muted">الكلام اللي اتقرا من الصورة</summary><pre style="white-space:pre-wrap;font-size:11px">${esc(t.ocr)}</pre></details>` : ""}`);
    });
  }
  let trPasteO = [];
  const onTrPaste = (e) => {
    var _a3;
    if (view !== "trf") return;
    const fs = [...((_a3 = e.clipboardData) == null ? void 0 : _a3.items) || []].filter((i) => i.type.startsWith("image/")).map((i) => i.getAsFile()).filter(Boolean);
    if (!fs.length) return;
    e.preventDefault();
    fs.forEach((f) => addTrImg(f, trPasteO));
  };
  document.addEventListener("paste", onTrPaste);
  sub(() => document.removeEventListener("paste", onTrPaste));
  async function addTrImg(file, O) {
    var _a3;
    const st = $("#trSt");
    st && (st.textContent = "⏳ بيقرا المبلغ من الصورة…");
    let img = "";
    try {
      img = await compress(file);
    } catch (e) {
      return toast("الصورة مش مظبوطة");
    }
    let text = "", amount = 0;
    try {
      text = await ocrImage(file);
    } catch (x) {
      console.warn("ocr", x);
    }
    const { M, cand, used } = matchTransfers(trs, O), open = cand.filter((o) => !used.has(o.id));
    amount = pickTransferAmount(text, open);
    if (!amount && !window.__ocrMock) {
      try {
        const r = await ocrBands(file, (t) => pickTransferAmount(t, open), (k) => st && (st.textContent = `⏳ بيدوّر على المبلغ في الصورة… (${k})`));
        text += r.text;
        amount = r.amount;
      } catch (x) {
        console.warn("bands", x);
      }
    }
    if (!amount && !window.__ocrMock) {
      try {
        st && (st.textContent = "⏳ بيقرا بالعربي…");
        const t2 = await ocrImage(file, "ara+eng");
        text += "\n" + t2;
        amount = pickTransferAmount(t2, open);
      } catch (e) {
      }
    }
    const dd = trDay || workDay();
    fire(B.add("transfers", { branch: ME.branch && ME.branch !== "الكل" ? ME.branch : ((_a3 = O[0]) == null ? void 0 : _a3.branch) || "فيصل", day: dd, done: false, ts: dd === workDay() ? Date.now() : +/* @__PURE__ */ new Date(dd + "T18:00"), amount, amountAuto: true, method: "انستاباي", img, ocr: text.slice(0, 1500), by: ME.name }));
    trMsg = amount ? `✓ آخر صورة: المبلغ <b>${money(amount)} ج</b> (لو غلط دوس ✏️ جنبه)` : "⚠️ آخر صورة: مش قادر أقرا المبلغ — دوس ✏️ واكتبه";
    st && (st.innerHTML = amount ? `✓ اتسجّل — المبلغ <b>${money(amount)} ج</b> (لو غلط دوس ✏️ جنبه)` : "⚠️ اتسجّلت الصورة بس مش قادر أقرا المبلغ — دوس ✏️ واكتبه");
    trO.at = 0;
  }
  const bindAccDay = () => {
    const i = $("#accDay");
    if (i) i.onchange = () => {
      accDay = i.value;
      draw();
    };
    const c = $("[data-dpclr]");
    if (c) c.onclick = () => {
      accDay = "";
      draw();
    };
  };
  const bf = ME.branch && ME.branch !== "الكل" ? [["branch", "==", ME.branch]] : [];
  setTimeout(() => listenTr(), 0);
  app.innerHTML = `
  <header class="top"><div class="brand">${LOGO()}<div><b>${BRAND}</b><small>مراجعة الريسيتات · ${esc(ME.name)}</small></div></div><select id="brSw" title="الفرع" style="width:auto;flex:0 0 auto;padding:6px 10px;font-weight:800;border-radius:10px;margin-inline-start:auto">${BRANCHES.map((b) => `<option value="${b}" ${b === ME.branch ? "selected" : ""}>🏥 فرع ${b}</option>`).join("")}</select><button class="ghost sm" id="nOn" title="تنبيهات الكمبيوتر" style="flex:0 0 auto${(() => {
    try {
      return Notification.permission === "granted" ? ";display:none" : "";
    } catch (e) {
      return ";display:none";
    }
  })()}">🔔</button><button class="ghost sm" id="logout">خروج</button></header>
  <main class="wrap wide">
    ${((l) => l.length ? `<div class="printbar">${l.map((b) => `<button class="pbtn" data-pr="${b}">🖨️ طبعت أوردر${ME.branch && ME.branch !== "الكل" ? "" : " · " + b}</button>`).join("")}<button id="prUndo" class="pundo" title="شيل آخر أوردر اتسجّل">↶ تراجع</button></div>` : "")((ME.branch && ME.branch !== "الكل" ? [ME.branch] : BRANCHES).filter((b) => {
    var _a3;
    return !((_a3 = CFG.autoPrint) == null ? void 0 : _a3[b]);
  }))}
    <input type="date" id="sd" value="${ds}" style="display:none">
    <div id="smsg"></div><div id="slate"></div><div class="sstrip"><div class="card" id="sq"></div></div><div id="sview"></div>
  </main>
  <nav class="tabs">${LIM ? `<button data-v="issues" class="on"><i>⚠️<span class="badge" id="sIssB" style="display:none"></span></i>الأخطاء</button><button data-v="gallery"><i>🧾</i>كل الصور</button></nav>` : `<button data-v="board" class="on"><i>🛵</i>المناديب</button><button data-v="chats"><i>💬<span class="badge" id="sChatB" style="display:none"></span></i>المحادثات</button><button data-v="acc"><i>💰</i>حساب المناديب</button><button data-v="trf"><i>💸</i>التحويلات</button><button data-v="gallery"><i>🧾</i>كل الصور</button>${ME.qc ? '<button data-v="issues"><i>⚠️<span class="badge" id="sIssB" style="display:none"></span></i>الأخطاء</button>' : ""}</nav>`}`;
  if (LIM) {
    [".printbar", "#pbSt", "#slate", ".sstrip", "#smsg", "#nOn"].forEach((q) => {
      const e = $(q);
      if (e) e.style.display = "none";
    });
    $(".top small").textContent = "الأخطاء والصور · " + ME.name;
  }
  $("#logout").onclick = () => B.signOut();
  $$("[data-v]").forEach((b) => b.onclick = () => {
    view = b.dataset.v;
    $$("[data-v]").forEach((x) => x.classList.toggle("on", x === b));
    if (view !== "gallery" && ds !== workDay()) {
      ds = workDay();
      known = null;
      knownRet = null;
      listenDay();
    }
    draw();
  });
  $("#sd").onchange = (e) => {
    ds = e.target.value;
    known = null;
    knownRet = null;
    listenDay();
  };
  $("#brSw").onchange = (e) => {
    try {
      localStorage.setItem("staffBr", e.target.value);
    } catch (e2) {
    }
    location.reload();
  };
  const nBar = () => {
    if (LIM || NATIVE || !window.Notification) return;
    let b = $("#nBar");
    const perm = Notification.permission;
    if (perm === "granted") {
      b == null ? void 0 : b.remove();
      return;
    }
    if (!b) {
      b = document.createElement("div");
      b.id = "nBar";
      b.style.cssText = "background:#fff3cd;border:2px solid #e0a800;border-radius:12px;margin:8px;padding:10px 12px;font-weight:700;line-height:1.8";
      $("header.top").after(b);
    }
    b.innerHTML = perm === "denied" ? `🔕 <b>الإشعارات مقفولة على الجهاز ده</b> — عشان «ابعتوا للعملاء» يطلع جنب الساعة بصوت:<br>1) دوس على علامة 🔒 اللي في أول خانة العنوان فوق ← <b>الإشعارات</b> ← <b>سماح</b><br>2) اعمل تحديث للصفحة (F5)` : `🔔 <b>فعّل الإشعارات</b> عشان «📲 ابعتوا للعملاء» يطلع لك جنب الساعة بصوت حتى لو فاتح شاشة تانية <button class="ok" id="nBarGo" style="margin-inline-start:8px">فعّل دلوقتي</button>`;
    const g = $("#nBarGo");
    if (g) g.onclick = async () => {
      const p = await Notification.requestPermission().catch(() => "default");
      if (p === "granted") {
        registerPush(ME.branch, "staff");
        sysNotify("🔔 الإشعارات اشتغلت", "كده «ابعتوا للعملاء» هيطلعلك هنا جنب الساعة", "test");
        waChime();
      }
      nBar();
    };
  };
  nBar();
  {
    const nb = setInterval(nBar, 3e4);
    sub(() => clearInterval(nb));
  }
  $("#nOn").onclick = async () => {
    try {
      const p = await Notification.requestPermission();
      toast(p === "granted" ? "التنبيهات اتفعّلت 🔔" : "المتصفح رفض التنبيهات");
      beep();
      if (p === "granted") registerPush(ME.branch, "staff");
    } catch (e) {
      toast("المتصفح ده مش بيدعم التنبيهات");
    }
  };
  function listenDay() {
    unT && unT();
    const t0 = +/* @__PURE__ */ new Date(ds + "T05:00"), t1 = t0 + 864e5;
    const brF = bf.length ? bf[0][2] : null;
    const byDay = ds >= DAY_FIELD_FROM;
    unT = B.listen("orders", byDay ? [["day", "==", ds], ...bf] : [["tOut", ">=", t0], ["tOut", "<", t1]], (l) => {
      if (brF && !byDay) l = l.filter((o) => (o.branch || "") === brF);
      today = l;
      autoBk();
      wbCheck(l);
      if (known) {
        const fresh = today.filter((o) => !known.has(o.id));
        if (fresh.length) {
          toast(`🧾 ريسيت جديد من ${fresh[0].name} — ${fresh[0].zone}`);
        }
      }
      const rets = {};
      today.filter((o) => o.tRet && !o.voided).forEach((o) => {
        var _a3;
        return (rets[_a3 = o.uid + ":" + o.tRet] || (rets[_a3] = [])).push(o);
      });
      if (knownRet) Object.entries(rets).forEach(([k, g]) => {
        if (!knownRet.has(k) && Date.now() - g[0].tRet < 30 * 6e4) {
          setTimeout(() => {
            const gg = today.filter((o) => !o.voided && o.uid + ":" + o.tRet === k);
            if (!gg.length) return;
            const cash = sumDue(gg.filter(isCash)) - sumOf(gg.filter(isCash), "ret"), msg = `🏠 ${gg[0].name} وصل الصيدلية — ${gg.length} أوردر · معاه ${money(cash)} ج`;
            toast(msg);
          }, 2500);
        }
      });
      knownRet = new Set(Object.keys(rets));
      known = new Set(today.map((o) => o.id));
      draw();
    });
  }
  sub(() => unT && unT());
  sub(B.listen("orders", [["settled", "==", false], ...bf], (l) => {
    unsettled = l;
    autoBk();
    draw();
  }));
  let hands = [], knownH = null;
  sub(B.listen("handovers", [["settled", "==", false], ...bf], (l) => {
    hands = l;
    const fresh = knownH ? l.filter((h) => !knownH.has(h.id) && !h.confirmed) : [];
    if (fresh.length) {
      toast(`💵 ${fresh[0].name} بيقول سلّمك ${money(fresh[0].amount)} ج — أكّد من الكارت بتاعه`);
    }
    knownH = new Set(l.map((h) => h.id));
    draw();
  }));
  let queueL = [];
  let pendP = [], pendA = [];
  const naSync = () => {
    naQ = qRaw || [];
    pendP = naLive(pendA);
  };
  const PB = "http://127.0.0.1:47123";
  let pbOn = false, pbTimer = null;
  const pbBadge = () => {
    const el = $("#pbSt");
    if (el) el.innerHTML = pbOn ? `<span class="pill" style="background:#e8f6ee;color:#14663a">🖨️ متوصّل بالطابعة${Object.values(CFG.autoPrint || {}).some(Boolean) ? "" : " (بيسجّل بس)"}</span>` : "";
  };
  async function pbPoll() {
    let d;
    try {
      const ctl = new AbortController();
      const tm = setTimeout(() => ctl.abort(), 3e3);
      const key = "pb_last";
      let last = +localStorage.getItem(key) || 0;
      d = await (await fetch(`${PB}/jobs?after=${last}`, { signal: ctl.signal, cache: "no-store" })).json();
      clearTimeout(tm);
      if (!(d == null ? void 0 : d.ok)) throw 0;
      if (last > d.last) {
        localStorage.setItem(key, 0);
        return schedule(500);
      }
      if (!pbOn) {
        pbOn = true;
        pbBadge();
        if (!localStorage.getItem(key)) {
          localStorage.setItem(key, d.last);
          return schedule(2e3);
        }
      }
      for (const j of d.jobs) {
        if (j.id <= last) continue;
        last = j.id;
        localStorage.setItem(key, last);
        if (Date.now() - j.ts > 30 * 6e4) continue;
        const br = d.branch || ME.branch, live = !!(CFG.autoPrint || {})[br], cnt0 = live && (j.delivery === true || j.delivery !== false && !!(CFG.printAll || {})[br]), counted = cnt0 && !blankPrint(j);
        fire(B.add("printlog", { branch: br, ts: j.ts, day: workDayOf(j.ts), doc: j.doc || "", printer: j.printer || "", pc: d.pc || "", delivery: j.delivery, readable: j.delivery !== null, note: j.note || "", live, counted, src: "bridge", inv: j.inv || "" }));
        const pid = `pb_${(d.pc || "pc").replace(/\W/g, "")}_${j.rid || j.id}`, pv = counted ? (await rcptRead(j), await prevPrint(br, j.ts, j.inv, pid, j.ck)) : {};
        if (pv.skip) toast(pv.cust ? "🔁 نفس العميل وأوردره لسه مع المندوب — متحسبش أوردر جديد" : `🔁 فاتورة ${j.inv} اتطبعت تاني — متحسبتش أوردر جديد`);
        else if (counted) {
          const qb = queueL.filter((q) => q.branch === br && q.state && q.state !== "off");
          fire(B.set("prints", pid, { ...j.inv ? { inv: j.inv } : {}, ...j.ck ? { ck: j.ck } : {}, ...await rcptUp(j, br), branch: br, ts: j.ts, day: workDayOf(j.ts), period: periodOf(j.ts), by: "🖨️ الطابعة", taken: false, auto: true, doc: j.doc || "", printer: j.printer || "", onShift: qb.length, ready: qb.filter((q) => q.state === "ready").length, readyUids: qb.filter((q) => q.state === "ready").map((q) => q.uid) }));
          undoPrev(pv);
          toast(pv.undo ? `🔁 ${pv.cust ? "نفس العميل اتطبع له تاني" : `فاتورة ${j.inv} اتطبعت تاني`} — محسوبة مرة واحدة والوقت من دلوقتي` : "🖨️ اتطبع أوردر توصيل — اتسجّل لوحده");
        }
      }
      schedule(2e3);
    } catch (e) {
      if (pbOn) {
        pbOn = false;
        pbBadge();
      }
      schedule(3e4);
    }
  }
  const schedule = (ms) => {
    clearTimeout(pbTimer);
    pbTimer = setTimeout(pbPoll, ms);
  };
  sub(() => clearTimeout(pbTimer));
  if (!LIM && PRINTER_ON && /Windows NT/.test(navigator.userAgent)) setTimeout(pbPoll, 1500);
  let sStat = "";
  const putStat = () => {
    const e = $("#sq .dq-st");
    if (e) e.innerHTML = sStat;
  };
  const drawSq = () => {
    naSync();
    $("#sq").innerHTML = queueCardHTML(queueL, null, pendA, [...new Map([...unsettled, ...today].map((o) => [o.id, o])).values()]);
    putStat();
    if (!LIM) {
      LEFT = leftCalc(pendP, [...unsettled, ...today]);
      waBanner();
    }
    const lt = pendP.filter((p) => Date.now() - p.ts > PRINT_LATE * 6e4);
    BRANCHES.forEach((br) => {
      const l2 = lt.filter((p) => p.branch === br && Date.now() - p.ts < PRINT_MAX * 6e4);
      if (l2.length) ringServer(br, queueL.filter((q) => q.branch === br && q.state && q.state !== "off").map((q) => q.uid), `فيه ${l2.length} أوردر مستني من ${Math.round((Date.now() - Math.min(...l2.map((p) => p.ts))) / 6e4)} دقيقة — ارجع بسرعة!`);
    });
  };
  let qRaw = [], openSh = null;
  const qFix = () => {
    queueL = openSh ? qRaw.filter((q) => openSh.has(q.uid || q.id)) : qRaw;
    drawSq();
    draw();
  };
  sub(B.listen("shifts", [["open", "==", true]], (l) => {
    openSh = new Set(l.filter((x) => !x.end).map((x) => x.uid));
    qFix();
  }));
  sub(B.listen("queue", bf, (l) => {
    qRaw = l;
    qFix();
  }));
  sub(B.listen("prints", [["day", "==", workDay()], ["taken", "==", false], ...bf], (l) => {
    pendA = l.filter((p) => p.day === workDay());
    const pf = pendA;
    if (pf.some((p) => p.heldFrom && !p.ck)) heldFill(pf).then(() => {
      if (pf === pendA && pf.some((p) => p.heldFrom && p.ck)) drawSq();
    });
    drawSq();
  }));
  sub(heldListen(bf));
  const swept = /* @__PURE__ */ new Set(), sweep = () => {
    if (LIM) return;
    const now = Date.now(), all = [...new Map([...unsettled, ...today].map((o) => [o.id, o])).values()];
    pendA.forEach((p) => {
      if (swept.has(p.id)) return;
      const o = goneOrder(p, all, now);
      if (!o) return;
      swept.add(p.id);
      Promise.resolve(B.set("prints", p.id, { taken: true, undone: true, undoneBy: `🧾 خرج مع ${o.name || ""} — تلقائي`, undoneAt: now }, true)).catch(() => {
      });
    });
    all.forEach((o) => {
      if (swept.has(o.id) || !reTaken(o, all)) return;
      swept.add(o.id);
      Promise.resolve(B.set("orders", o.id, { voided: true, canceled: true, canOk: true, canOkBy: "🔁 اتصوّر تاني — تلقائي", canOkAt: now }, true)).catch(() => {
      });
    });
  };
  const swT = setInterval(sweep, 2e4);
  sub(() => clearInterval(swT));
  let softAt = 0;
  const softRing = () => {
    naSync();
    const lt = pendP.filter((p) => Date.now() - p.ts >= 10 * 6e4);
    if (!lt.length || Date.now() - softAt < 12e4) return;
    softAt = Date.now();
    waChime();
  };
  const pt = setInterval(() => {
    drawSq();
  }, 5e3);
  sub(() => clearInterval(pt));
  const waT = setInterval(() => {
    if (!LIM && WA_GR.length) waCheck(WA_GR);
  }, 15e3);
  sub(() => clearInterval(waT));
  const ptE = setInterval(() => $$("#sq [data-eta]").forEach((e) => {
    e.innerHTML = etaTxt(+e.dataset.eta);
  }), 1e3);
  sub(() => clearInterval(ptE));
  $$("[data-pr]").forEach((b) => b.onclick = () => {
    var _a3;
    const qb = queueL.filter((q) => q.branch === b.dataset.pr && q.state && q.state !== "off");
    fire(B.add("prints", { branch: b.dataset.pr, ts: Date.now(), day: workDay(), period: periodOf(), by: ME.name, taken: false, onShift: qb.length, ready: qb.filter((q) => q.state === "ready").length, readyUids: qb.filter((q) => q.state === "ready").map((q) => q.uid) }));
    b.classList.add("flash");
    setTimeout(() => b.classList.remove("flash"), 400);
    try {
      (_a3 = navigator.vibrate) == null ? void 0 : _a3.call(navigator, 60);
    } catch (e) {
    }
    toast(`🖨️ اتسجّل — في الصيدلية ${pendP.filter((p) => p.branch === b.dataset.pr).length + 1} أوردر`);
  });
  if ($("#prUndo")) $("#prUndo").onclick = () => {
    const last = [...pendP].sort((a, b) => b.ts - a.ts)[0];
    if (!last) return toast("مفيش أوردر مستني");
    if (!confirm(`شيل آخر أوردر اتسجّل (${fmtT(last.ts)})؟`)) return;
    fire(B.set("prints", last.id, { taken: true, undone: true, undoneBy: ME.name, undoneAt: Date.now() }, true));
    toast("اتشال ✓");
  };
  let msgs = [], knownMs = null;
  sub(B.listen("messages", [["day", "==", workDay()], ...bf], (l) => {
    if (knownMs && !LIM) {
      const fr = l.filter((x) => !knownMs.has(x.id) && x.from === "rider" && !x.action);
      if (fr.length) {
        beep();
        setTimeout(beep, 300);
        toast(`💬 ${fr[0].riderName}: ${fr[0].text || "📷 صورة"}`);
      }
    }
    if (knownMs && !LIM) l.filter((x) => !knownMs.has(x.id) && x.from === "rider" && !x.action && document.hidden).forEach((x) => sysNotify(`💬 ${x.riderName}${x.orderZone ? " — " + x.orderZone : ""}`, x.text || "📷 صورة", x.id));
    knownMs = new Set(l.map((x) => x.id));
    msgs = l;
    if (!LIM) drawMsgBar();
    const n = l.filter((m) => m.from === "rider" && !m.readStaff && !m.action).length;
    const bd = $("#sChatB");
    if (bd) {
      bd.textContent = n;
      bd.style.display = n ? "" : "none";
    }
    setTaskbarBadge(n);
    draw();
  }));
  sub(() => setTaskbarBadge(0));
  function unreadByRider() {
    const g = {};
    msgs.filter((m) => m.from === "rider" && !m.readStaff && !m.action).forEach((m) => {
      var _a3;
      (g[_a3 = m.uid] || (g[_a3] = [])).push(m);
    });
    return Object.values(g).map((l) => l.sort((a, b) => a.ts - b.ts));
  }
  function drawMsgBar() {
    const u = unreadByRider();
    const el = $("#smsg");
    if (!el) return;
    el.innerHTML = u.map((l) => {
      const last = l[l.length - 1];
      return `<div class="msgbar" data-mo="${last.uid}"><div><b>💬 ${esc(last.riderName)}${last.orderZone ? " · " + esc(last.orderZone) : ""}</b> <span class="pill" style="background:#fff;color:#c0392b">${l.length}</span><div style="font-size:14px">${esc((last.text || "📷 صورة").slice(0, 90))}</div><small style="opacity:.85">من ${Math.max(0, Math.round((Date.now() - l[0].ts) / 6e4))} د</small></div><button class="sm" style="background:#fff;color:#c0392b">افتح ورد</button></div>`;
    }).join("");
    $$("[data-mo]", el).forEach((b) => b.onclick = () => {
      var _a3, _b2;
      const r = riders.find((x) => x.id === b.dataset.mo) || { id: b.dataset.mo, name: ((_a3 = unreadByRider().find((l) => l[0].uid === b.dataset.mo)) == null ? void 0 : _a3[0].riderName) || "", branch: "" };
      openChat({
        riderUid: r.id,
        riderName: r.name,
        branch: r.branch || ((_b2 = msgs.find((m) => m.uid === r.id)) == null ? void 0 : _b2.branch) || "",
        side: "staff",
        orders: [...new Map([...today, ...unsettled].filter((o) => o.uid === r.id).map((o) => [o.id, o])).values()].sort((a, b2) => b2.tOut - a.tOut),
        onTransferOk: (o) => fire(B.set("orders", o.id, { pay: "transfer", payMethod: o.payReq, payReq: null, transferBy: ME.name }, true))
      });
    });
  }
  const msgT = setInterval(() => {
    if (LIM) return;
    const u = unreadByRider();
    drawMsgBar();
    if (u.some((l) => Date.now() - l[0].ts > 2e4) && !document.querySelector("#cBody")) {
      beep();
      setTimeout(beep, 250);
      setTimeout(beep, 500);
    }
  }, 2e4);
  sub(() => clearInterval(msgT));
  if (!LIM) registerPush(ME.branch, "staff");
  let liveL = [], smap = null, smk = {};
  let liveUn = null;
  const liveSync = () => {
    const onMap = view === "map" && !document.hidden, w = onMap && !mapIdle();
    mapPauseNote(onMap && !w);
    if (w && !liveUn) liveUn = B.listen("live", bf, (l) => {
      liveL = l;
      if (view === "map") drawSMap();
    });
    else if (!w && liveUn) {
      liveUn();
      liveUn = null;
    }
  };
  document.addEventListener("visibilitychange", liveSync);
  IDLE_HOOKS.add(liveSync);
  sub(() => {
    document.removeEventListener("visibilitychange", liveSync);
    IDLE_HOOKS.delete(liveSync);
    mapPauseNote(false);
    if (liveUn) {
      liveUn();
      liveUn = null;
    }
  });
  liveSync();
  function drawSMap() {
    if (!$("#smap")) {
      smap = null;
      smk = {};
      $("#sview").innerHTML = `<div class="card" style="padding:6px"><div id="smap" style="height:58vh;border-radius:12px;background:#e9edf3"></div></div><div id="slist"></div>`;
      if (window.L && !window.NO_LEAFLET) {
        smap = L.map("smap").setView(BRANCH_LOC[ME.branch] || [30.01, 31.18], 13);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(smap);
        Object.entries(BRANCH_LOC).forEach(([b, p]) => {
          if (ME.branch && ME.branch !== "الكل" && b !== ME.branch) return;
          L.marker(p, { icon: L.divIcon({ className: "", html: `<div class="mk" style="background:var(--navy)">🏥 ${b}</div>`, iconAnchor: [30, 12] }) }).addTo(smap);
        });
        setTimeout(() => smap.invalidateSize(), 200);
      } else $("#smap").innerHTML = '<p class="muted" style="padding:20px">الخريطة مش متاحة دلوقتي</p>';
    }
    const onQ = new Map(queueL.filter((q) => q.state && q.state !== "off").map((q) => [q.uid, q]));
    const rows = liveL.filter((l) => onQ.has(l.id) || l.onShift && Date.now() - (l.ts || 0) < 30 * 6e4).map((l) => {
      const outO = [...new Map([...today, ...unsettled].map((o) => [o.id, o])).values()].filter((o) => o.uid === l.id && o.status === "out" && !o.voided);
      return { l, q: onQ.get(l.id), outO };
    });
    const ST = { ready: "🟢 في الصيدلية", loading: "📦 بيحمّل", out: "🛵 في مشوار" };
    if (smap) {
      const seen = /* @__PURE__ */ new Set();
      rows.forEach(({ l, q, outO }) => {
        if (!l.lat) return;
        seen.add(l.id);
        const stale = Date.now() - (l.ts || 0) > 5 * 6e4;
        const icon = L.divIcon({ className: "", html: `<div class="mk ${stale ? "stale" : ""}">🛵 ${esc(l.name)}${outO.length ? ` (${outO.length})` : ""}</div>`, iconAnchor: [20, 12] });
        if (smk[l.id]) smk[l.id].setLatLng([l.lat, l.lng]).setIcon(icon);
        else smk[l.id] = L.marker([l.lat, l.lng], { icon }).addTo(smap);
        smk[l.id].bindPopup(`<b>${esc(l.name)}</b><br>${outO.map((o) => esc(o.zone)).join("، ") || "مفيش أوردرات"}<br>آخر تحديث ${ago(l.ts)}`);
      });
      Object.keys(smk).forEach((id) => {
        if (!seen.has(id)) {
          smap.removeLayer(smk[id]);
          delete smk[id];
        }
      });
    }
    $("#slist").innerHTML = rows.length ? `<div class="card">${rows.map(({ l, q, outO }) => `<div class="order"><div class="info"><b>🛵 ${esc(l.name)}</b> <span class="muted">${ST[q == null ? void 0 : q.state] || ""}</span><div class="muted">${outO.length ? "معاه: " + outO.map((o) => esc(o.zone)).join("، ") : "مفيش أوردرات معاه"} · آخر مكان ${l.ts ? ago(l.ts) : "—"}${l.hiddenAt && Date.now() - (l.ts || 0) > 5 * 6e4 ? " · 📵 قافل التطبيق" : ""}</div></div>${l.lat ? `<button class="sm" data-fly="${l.id}">📍</button>` : ""}</div>`).join("")}</div>` : '<p class="muted" style="text-align:center">مفيش مناديب في الشيفت دلوقتي</p>';
    $$("[data-fly]").forEach((b) => b.onclick = () => {
      var _a3;
      const l = liveL.find((x) => x.id === b.dataset.fly);
      if (smap && (l == null ? void 0 : l.lat)) {
        smap.setView([l.lat, l.lng], 16);
        (_a3 = smk[l.id]) == null ? void 0 : _a3.openPopup();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }
  let riders = [];
  sub(B.listen("users", [["role", "==", "rider"], ...bf], (l) => {
    riders = l.filter((u) => u.active !== false);
    if (view === "chats") draw();
  }));
  {
    const LP = periodOf();
    let lO = [], lS = [], lA = [], lPr = [], lt = 0, pubOn = false, bTs = 0, bRw = [];
    const got = /* @__PURE__ */ new Set(), syn = (k) => () => {
      got.add(k);
      if (got.size === 4) setTimeout(pubLive, 500);
    };
    const pubStart = () => {
      if (pubOn || LIM) return;
      pubOn = true;
      sub(B.listen("orders", [["period", "==", LP], ...bf], (l) => {
        lO = l;
      }, syn("o")));
      sub(B.listen("shifts", [["period", "==", LP]], (l) => {
        lS = l;
      }, syn("s")));
      sub(B.listen("adj", [["period", "==", LP]], (l) => {
        lA = l;
      }, syn("a")));
      sub(B.listen("prints", [["period", "==", LP], ...bf], (l) => {
        lPr = l.filter((p) => !p.undone);
      }, syn("p")));
      setTimeout(pubLive, 8e3);
    };
    if (!LIM) {
      sub(B.listenDoc("board", LP + "|" + (ME.branch || "فيصل") + LIVE_K, (b) => {
        bTs = (b == null ? void 0 : b.ts) || 0;
        bRw = (b == null ? void 0 : b.rows) || [];
      }));
      const elect = () => {
        if (!pubOn && Date.now() - bTs > 15 * 6e4) pubStart();
      };
      setTimeout(elect, 2e4 + Math.random() * 4e4);
      const el = setInterval(elect, 6e4);
      sub(() => clearInterval(el));
    }
    const dsSkip = /* @__PURE__ */ new Set();
    let ocrBusy = false, ocrPause = 0;
    const ocrTick = async () => {
      if (ocrBusy || Date.now() < ocrPause) return;
      const day = workDay(), now = Date.now();
      const o = lO.filter((x) => (x.prV !== PR_V || DS_ON && x.dsV !== DS_V && !dsSkip.has(x.id)) && !x.voided && x.tOut < now - 2 * 6e4 && workDayOf(x.tOut) === day).sort((a, b) => b.tOut - a.tOut)[0];
      if (!o) return;
      ocrBusy = true;
      try {
        if (o.prV !== PR_V) {
          const r = await readPrintTime(o);
          o.prV = PR_V;
          await B.set("orders", o.id, { prT: r.prT, invT: r.invT || 0, prWhy: r.why || "", prV: PR_V }, true);
        }
        if (DS_ON && o.dsV !== DS_V && !dsSkip.has(o.id)) {
          dsSkip.add(o.id);
          const d = await readDelSvc(o);
          o.dsV = DS_V;
          o.delSvc = d;
          await B.set("orders", o.id, { delSvc: d, dsV: DS_V }, true).catch(() => {
          });
        }
      } catch (e) {
        ocrPause = Date.now() + 10 * 6e4;
      }
      ocrBusy = false;
    };
    const ocrIv = setInterval(() => PR_ON && ocrTick(), 45e3);
    sub(() => clearInterval(ocrIv));
    if (ftOn(LP, ME.branch)) {
      sub(B.listenDoc("config", "geo", (g) => {
        if (g == null ? void 0 : g.zones) {
          GEO = g.zones;
          ftGeo = true;
        }
      }));
    }
    const pubLive = () => {
      try {
        if (ftOn(LP, ME.branch) && !ftGeo) return;
        if (got.size < 4 || !riders.length || !lO.length) return;
        const br = ME.branch || "فيصل";
        if (!shiftsFull(lO.filter((o) => !o.voided && (o.branch || "فيصل") === br), lS.filter((x) => riders.some((u) => u.id === x.uid && (u.branch || "فيصل") === br)))) {
          if (Date.now() - (pubLive.q || 0) < 4 * 6e4) return;
          pubLive.q = Date.now();
          Promise.all([B.query("shifts", [["period", "==", LP]]), B.query("adj", [["period", "==", LP]])]).then(([a, b]) => {
            lS = a;
            lA = b;
            pubLive();
          }).catch(() => {
          });
          return;
        }
        const rep = computeReport(riders.filter((u) => (u.branch || "فيصل") === br), lO.filter((o) => (o.branch || "فيصل") === br), lS, lA, ratesFor(br), {}, speedAdj(lPr), { P: LP, br });
        const rows = rep.filter((r) => r.hours > 0 || r.orders).map((r) => ({ uid: r.uid, name: r.name, rank: r.rank, pts: r.pts, hours: r2(r.hours), score: r2(r.score), orders: r.orders, spPlus: r.spPlus || 0, spMinus: r.spMinus || 0, arrM: r.arrM || 0, arrN: r.arrN || 0, arrH: r2(r.arrH || 0), ...v2Row(r) }));
        rep.filter((r) => {
          var _a3;
          return r.v2 === "f" && ((_a3 = r.tl) == null ? void 0 : _a3.length);
        }).forEach((r) => {
          const l = r.tl.slice(0, 40), sg = JSON.stringify(l), k = LP + "|" + r.uid + "|trips|live";
          if ((pubLive.tr || (pubLive.tr = {}))[k] === sg) return;
          pubLive.tr[k] = sg;
          fire(B.set("board", k, { period: LP, uid: r.uid, ts: Date.now(), trips: sg }));
        });
        rep.filter((r) => {
          var _a3;
          return r.v2 === "h" && ((_a3 = r.ht) == null ? void 0 : _a3.length);
        }).forEach((r) => {
          const sg = JSON.stringify(hdSlim(r, lO)), k = LP + "|" + r.uid + "|trips|live";
          if ((pubLive.tr || (pubLive.tr = {}))[k] === sg) return;
          pubLive.tr[k] = sg;
          fire(B.set("board", k, { period: LP, uid: r.uid, ts: Date.now(), trips: sg }));
        });
        if (ftOn(LP, br)) try {
          const F = payF(rep, lO.filter((o) => (o.branch || "فيصل") === br), lS, lA, lPr.filter((p) => (p.branch || "فيصل") === br));
          F.forEach((r) => {
            const w = rows.find((x) => x.uid === r.uid);
            if (w) {
              const { uid, name, ...q } = ftPack(r);
              w.ft = q;
            }
            const sg = JSON.stringify(ftSlim(r.tl)), k = LP + "|" + r.uid + "|trips|live";
            if ((pubLive.tr || (pubLive.tr = {}))[k] !== sg) {
              pubLive.tr[k] = sg;
              fire(B.set("board", k, { period: LP, uid: r.uid, ts: Date.now(), trips: sg }));
            }
          });
        } catch (x) {
          console.warn("ft live", x);
        }
        if (bRw.some((o) => {
          var _a3;
          return o.hours - (((_a3 = rows.find((x) => x.uid === o.uid)) == null ? void 0 : _a3.hours) || 0) > 0.2;
        })) {
          if (Date.now() - bTs < 12 * 6e4) {
            clearTimeout(pubLive.dt);
            pubLive.dt = setTimeout(() => B.query("shifts", [["period", "==", LP]]).then((a) => {
              lS = a;
            }).catch(() => {
            }), 15e3);
            return;
          }
        }
        const sig = JSON.stringify(rows);
        if (sig === pubLive.last && Date.now() - lt < 4.5 * 6e4) return;
        pubLive.last = sig;
        lt = Date.now();
        fire(B.set("board", LP + "|" + br + LIVE_K, { period: LP, ts: Date.now(), live: true, rows }));
        sbRiderDay(br, rep, lS, lO);
        sbRiderAdj(br, LP, lA, riders.filter((u) => (u.branch || "فيصل") === br));
      } catch (x) {
        console.warn("live board", x);
      }
    };
    const lb = setInterval(() => pubOn && pubLive(), 5 * 6e4);
    sub(() => clearInterval(lb));
  }
  let issues = [], knownI = null;
  if (ME.qc || LIM) sub(B.listen("issues", [["done", "==", false]], (l) => {
    var _a3;
    if (knownI) {
      const nw = l.filter((i) => !knownI.has(i.id));
      if (nw.length) {
        beep();
        setTimeout(beep, 300);
        toast(`⚠️ ${nw[0].name} بلّغ عن خطأ في أوردر ${nw[0].zone}`);
        try {
          if (((_a3 = window.Notification) == null ? void 0 : _a3.permission) === "granted") nw.forEach((i) => new Notification("⚠️ بلاغ خطأ من مندوب", { body: `${i.name} — ${i.zone}: ${i.kind} ${i.note}`, icon: "icon-192.png", tag: i.id }));
        } catch (e) {
        }
      }
    }
    knownI = new Set(l.map((i) => i.id));
    issues = l;
    const bd = $("#sIssB");
    if (bd) {
      bd.textContent = l.length;
      bd.style.display = l.length ? "" : "none";
    }
    if (view === "issues") draw();
  }));
  function draw() {
    var _a3;
    try {
      liveSync();
    } catch (e) {
    }
    const live = today.filter((o) => !o.voided), pend = live.filter((o) => !o.reviewed), iss = live.filter((o) => o.reviewed === "issue");
    const groups = groupByRider(today, ds === workDay() ? unsettled : [], null, ds === workDay() ? hands : [], ds === workDay() ? [...msgs.map((m) => ({ uid: m.uid, name: m.riderName })), ...queueL.filter((q) => q.state && q.state !== "off")] : []).sort((a, b) => b.today.length - a.today.length);
    if (ds === workDay() && !LIM) waCheck(groups);
    sStat = `🛵 ${groups.length} مندوب · 🧾 ${live.length} ريسيت النهارده${pend.length ? ` · <b style="color:var(--orink)">${pend.length} مستني مراجعة</b>` : ""}${iss.length ? ` · <b style="color:var(--bad)">${iss.length} فيه مشكلة</b>` : ""}`;
    putStat();
    if (view === "map") {
      drawSMap();
      return;
    }
    if (view === "chats") {
      $("#sview").innerHTML = chatGridHTML(riders, msgs);
      bindChatGrid($("#sview"), riders, (uid) => [...new Map([...today, ...unsettled].filter((o) => o.uid === uid).map((o) => [o.id, o])).values()]);
      return;
    }
    if (view === "issues") {
      if (errSeg === "paid" && $("#epL") || errSeg === "can" && $("#cqBox")) return;
      errorsView($("#sview"), issues, bf, (id) => [...today, ...unsettled].find((o) => o.id === id));
      return;
    }
    if (view === "trf") {
      const go = (l) => {
        $("#sview").innerHTML = transfersHTML(trDay, trs, l);
        bindTransfers(l);
      };
      if (!trDay) {
        const wd = workDay();
        go([...new Map([...unsettled, ...today].map((o) => [o.id, o])).values()].filter((o) => workDayOf(o.tOut) === wd));
        return;
      }
      if (trO.day === trDay && Date.now() - trO.at < 3e4) go(trO.l);
      else {
        $("#sview").innerHTML = '<p class="muted" style="text-align:center">بيحمّل…</p>';
        dayAccData(trDay, bf).then((d) => {
          trO = { day: trDay, at: Date.now(), l: d.orders };
          if (view === "trf") go(d.orders);
        });
      }
      return;
    }
    if (view === "acc" && accDay) {
      if (((_a3 = $("#accDay")) == null ? void 0 : _a3.value) === accDay && $("#accDayB")) return;
      const d0 = accDay;
      $("#sview").innerHTML = dayPickHTML("accDay", accDay) + '<div id="accDayB"><p class="muted">بيحمّل…</p></div>';
      bindAccDay();
      dayAccData(d0, bf).then((d) => {
        const el = $("#accDayB");
        if (el && accDay === d0) {
          el.innerHTML = dayAccGrid(d);
          fillThumbs(el);
        }
      });
      return;
    }
    if (view === "acc") {
      const gs = groupByRider([], unsettled, null, hands, []).filter((g) => g.unsettled.length || (g.hand || []).length);
      const needs = (g) => g.unsettled.some((o) => o.status === "canceled" && !o.voided || o.zoneReq && (ME == null ? void 0 : ME.role) === "admin" || o.payReq && o.status !== "canceled") || (g.hand || []).some((h) => !h.confirmed);
      gs.sort((a, b) => needs(b) - needs(a) || a.name.localeCompare(b.name, "ar"));
      if (accR && !gs.some((g) => g.uid === accR)) accR = "";
      const tabs = gs.length ? `<div class="acc-tabs"><button data-accr="" class="${accR ? "" : "on"}">الكل (${gs.length})</button>${gs.map((g) => `<button data-accr="${g.uid}" class="${accR === g.uid ? "on" : ""}">${esc(g.name)}${needs(g) ? " ⏳" : ""}</button>`).join("")}</div>` : "";
      const shown = gs.filter((g) => !accR || g.uid === accR);
      $("#sview").innerHTML = tabs + dayPickHTML("accDay", "") + (gs.length ? `<div class="acct-grid scrolltop">${shown.map((g) => `<div>${accountHTML(g.unsettled, g.hand || [], true, g.name)}<button class="ok" style="width:100%" data-settle="${g.uid}">✅ قفّل حساب ${esc(g.name)}</button></div>`).join("")}</div>` : '<p class="muted" style="text-align:center">مفيش حسابات مفتوحة</p>');
      bindAccDay();
      $$("[data-accr]").forEach((b) => b.onclick = () => {
        accR = b.dataset.accr;
        draw();
      });
      $$("[data-settle]").forEach((b) => b.onclick = () => {
        var _a4;
        const g = gs.find((x) => x.uid === b.dataset.settle);
        if (g) settleModal(g.uid, g.name, g.unsettled, g.hand || [], ((_a4 = g.unsettled[0]) == null ? void 0 : _a4.branch) || ME.branch);
      });
      fillThumbs($("#sview"));
      bindBoard($("#sview"), gs.map((g) => ({ ...g, today: [] })), true, () => {
      });
      return;
    }
    if (view === "board") {
      $("#sview").innerHTML = boardHTML(groups, true, true, msgs);
      bindBoard($("#sview"), groups, true, (uid) => {
        gR = uid;
        view = "gallery";
        $$("[data-v]").forEach((x) => x.classList.toggle("on", x.dataset.v === "gallery"));
        draw();
      });
      return;
    }
    const names = [...new Map(today.map((o) => [o.uid, o.name])).entries()];
    const list = today.filter((o) => (!gR || o.uid === gR) && (gF === "all" || (gF === "pend" ? !o.reviewed && !o.voided : o.reviewed === "issue")));
    $("#sview").innerHTML = `<div class="filters"><select id="gR"><option value="">كل المناديب</option>${names.map(([u, n]) => `<option value="${u}" ${u === gR ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>
      <select id="gF"><option value="all">كل الريسيتات</option><option value="pend" ${gF === "pend" ? "selected" : ""}>مستني مراجعة</option><option value="iss" ${gF === "iss" ? "selected" : ""}>فيه مشكلة</option></select>
      <input type="date" id="gD" value="${ds}" max="${workDay()}" title="يوم قديم" style="flex:0 0 auto;width:auto;padding:6px 8px">${ds !== workDay() ? '<button class="sm" id="gDT" style="flex:0 0 auto">↩︎ النهارده</button>' : ""}
      <input id="gQ" inputmode="decimal" placeholder="🔍 دوّر بالمبلغ" value="${esc(gQ)}" style="flex:1;min-width:130px"></div><div id="gList"></div>`;
    const drawG = () => {
      const l2 = list.filter((o) => amtMatch(o, gQ));
      $("#gList").innerHTML = (gQ ? `<p class="muted">${l2.length} ريسيت فيه ${esc(gQ)}</p>` : "") + galleryHTML(l2);
      bindBoard($("#gList"), [{ today: l2 }], true, () => {
      });
    };
    const setDs = (d) => {
      ds = d || workDay();
      known = null;
      knownRet = null;
      listenDay();
    };
    $("#gD").onchange = (e) => setDs(e.target.value);
    const gdt = $("#gDT");
    if (gdt) gdt.onclick = () => setDs("");
    $("#gR").onchange = (e) => {
      gR = e.target.value;
      draw();
    };
    $("#gF").onchange = (e) => {
      gF = e.target.value;
      draw();
    };
    $("#gQ").oninput = (e) => {
      gQ = toEn(e.target.value).trim();
      drawG();
    };
    drawG();
  }
  listenDay();
}
function showAdmin() {
  let tab = new URLSearchParams(location.search).get("go") === "report" ? "report" : "map", P = periodOf();
  let users = [], live = [], orders = [], shifts = [], adj = [], openShifts = [];
  let BR = (() => {
    try {
      return localStorage.getItem("riders_branch") || "الكل";
    } catch (e) {
      return "الكل";
    }
  })();
  let bio = {}, periodPrints = [];
  let showZones = false, zoneLayer = null, curOrders = [], unsettled = [], setts = [], lastAlerts = [];
  let periodUnsubs = [], activeOut = [], built = null, map = null, markers = {}, fitted = false, fR = "", fS = "", settingsUsersHook = null;
  app.innerHTML = `
  <header class="top"><div class="brand">${LOGO()}<div><b>${BRAND}</b><small>إدارة المناديب · ${esc(ME.name)}</small></div></div><div class="row" style="flex:0 0 auto;gap:6px"><select id="brSel" style="width:auto;padding:6px 8px;background:var(--navy2);color:#fff;border-color:rgba(255,255,255,.3)">${["الكل", ...BRANCHES].map((b) => `<option value="${b}">${b === "الكل" ? "كل الفروع" : "فرع " + b}</option>`).join("")}</select><button class="ghost sm" id="logout">خروج</button></div></header>
  <div class="wrap wide" id="zcBan" style="padding-top:8px;padding-bottom:0"></div>
  <main class="wrap wide" id="view"></main>
  <nav class="tabs two">${[["map", "🛵", "المناديب"], ["chat", "💬", "المحادثات"], ["orders", "🧾", "الأوردرات"], ["gal", "🖼️", "كل الصور"], ["acc", "💰", "الحساب"], ["errs", "⚠️", "الأخطاء"], ["vio", "⛔", "مخالفاتي"], ["report", "🏆", "الترتيب والمرتب"], ["settings", "⚙️", "الإعدادات"]].map(([k, i, t]) => `<button data-tab="${k}"><i>${i}${k === "map" ? '<span class="badge" id="alertBadge" style="display:none"></span>' : k === "chat" ? '<span class="badge" id="chatBadge" style="display:none"></span>' : ""}</i>${t}</button>`).join("")}</nav>`;
  $("#logout").onclick = () => B.signOut();
  if (PRINTER_ON && /Windows NT/.test(navigator.userAgent)) {
    let apT = null, apOn = false;
    const apKey = "pb_last";
    const apPoll = async () => {
      try {
        const ctl = new AbortController();
        const tm = setTimeout(() => ctl.abort(), 3e3);
        let last = +localStorage.getItem(apKey) || 0;
        const d = await (await fetch(`http://127.0.0.1:47123/jobs?after=${last}`, { signal: ctl.signal, cache: "no-store" })).json();
        clearTimeout(tm);
        if (!(d == null ? void 0 : d.ok)) throw 0;
        if (last > d.last) {
          localStorage.setItem(apKey, 0);
          apT = setTimeout(apPoll, 500);
          return;
        }
        if (!apOn) {
          apOn = true;
          toast("🖨️ متوصّل بالطابعة");
          if (!localStorage.getItem(apKey)) {
            localStorage.setItem(apKey, d.last);
            apT = setTimeout(apPoll, 2e3);
            return;
          }
        }
        for (const j of d.jobs) {
          if (j.id <= last) continue;
          last = j.id;
          localStorage.setItem(apKey, last);
          if (Date.now() - j.ts > 30 * 6e4) continue;
          const br = d.branch || "فيصل", on = !!(CFG.autoPrint || {})[br], cnt0 = on && (j.delivery === true || j.delivery !== false && !!(CFG.printAll || {})[br]), counted = cnt0 && !blankPrint(j);
          fire(B.add("printlog", { branch: br, ts: j.ts, day: workDayOf(j.ts), doc: j.doc || "", printer: j.printer || "", pc: d.pc || "", delivery: j.delivery, readable: j.delivery !== null, note: j.note || "", live: on, counted, src: "bridge-admin", inv: j.inv || "" }));
          const pid = `pb_${(d.pc || "pc").replace(/\W/g, "")}_${j.rid || j.id}`, pv = counted ? (await rcptRead(j), await prevPrint(br, j.ts, j.inv, pid, j.ck)) : {};
          if (pv.skip) toast(pv.cust ? "🔁 نفس العميل وأوردره لسه مع المندوب — متحسبش أوردر جديد" : `🔁 فاتورة ${j.inv} اتطبعت تاني — متحسبتش أوردر جديد`);
          else if (counted) {
            const qb = (await B.query("queue", [["branch", "==", br]]).catch(() => [])).filter((q) => q.state && q.state !== "off");
            fire(B.set("prints", pid, { ...j.inv ? { inv: j.inv } : {}, ...j.ck ? { ck: j.ck } : {}, ...await rcptUp(j, br), branch: br, ts: j.ts, day: workDayOf(j.ts), period: periodOf(j.ts), by: "🖨️ الطابعة", taken: false, auto: true, doc: j.doc || "", printer: j.printer || "", onShift: qb.length, ready: qb.filter((q) => q.state === "ready").length, readyUids: qb.filter((q) => q.state === "ready").map((q) => q.uid) }));
            undoPrev(pv);
            toast(pv.undo ? `🔁 ${pv.cust ? "نفس العميل اتطبع له تاني" : `فاتورة ${j.inv} اتطبعت تاني`} — محسوبة مرة واحدة والوقت من دلوقتي` : "🖨️ اتطبع أوردر توصيل — اتسجّل لوحده");
          }
        }
        apT = setTimeout(apPoll, 2e3);
      } catch (e) {
        apOn = false;
        apT = setTimeout(apPoll, 3e4);
      }
    };
    sub(() => clearTimeout(apT));
    setTimeout(apPoll, 1500);
  }
  const cpH = async (e) => {
    if (e.target.id !== "cpGo") return;
    const o = $("#cpOld").value, n = $("#cpNew").value, n2 = $("#cpNew2").value, er = $("#cpErr");
    er.style.color = "var(--bad)";
    if (!o || !n) return er.textContent = "اكتب الباسورد القديم والجديد";
    if (n.length < 6) return er.textContent = "الباسورد الجديد لازم 6 حروف/أرقام على الأقل";
    if (n !== n2) return er.textContent = "الباسورد الجديد مش زي التأكيد";
    e.target.disabled = true;
    try {
      await B.changePass(o, n);
      er.style.color = "var(--ok)";
      er.textContent = "✓ الباسورد اتغيّر — استخدم الجديد المرة الجاية";
      $("#cpOld").value = $("#cpNew").value = $("#cpNew2").value = "";
    } catch (x) {
      er.textContent = authMsg(x);
    }
    e.target.disabled = false;
  };
  document.addEventListener("click", cpH);
  sub(() => document.removeEventListener("click", cpH));
  $("#brSel").value = BR;
  $("#brSel").onchange = (e) => {
    BR = e.target.value;
    try {
      localStorage.setItem("riders_branch", BR);
    } catch (e2) {
    }
    fitted = false;
    checkAlerts();
    chatBadge();
    render(true);
  };
  $$("[data-tab]").forEach((b) => b.onclick = () => {
    tab = b.dataset.tab;
    render(true);
  });
  const subPeriod = () => {
    periodUnsubs.forEach((u) => u());
    periodUnsubs = [];
    const curCb = (l) => {
      curOrders = l;
      wbCheck(l);
      checkAlerts();
      if (tab === "map") drawMap();
    };
    if (P === periodOf()) periodUnsubs.push(B.listen("orders", [["period", "==", P]], (l) => {
      orders = l;
      curCb(l);
      render();
    }));
    else {
      periodUnsubs.push(B.listen("orders", [["period", "==", P]], (l) => {
        orders = l;
        render();
      }));
      periodUnsubs.push(B.listen("orders", [["period", "==", periodOf()]], curCb));
    }
    periodUnsubs.push(B.listen("shifts", [["period", "==", P]], (l) => {
      shifts = l;
      render();
    }));
    periodUnsubs.push(B.listen("adj", [["period", "==", P]], (l) => {
      adj = l;
      render();
    }));
    periodUnsubs.push(B.listen("settlements", [["period", "==", P]], (l) => {
      setts = l;
      if (tab === "acc") render();
    }));
    periodUnsubs.push(B.listen("prints", [["period", "==", P]], (l) => {
      periodPrints = l.filter((p) => !p.undone);
      if (tab === "report") render();
    }));
    periodUnsubs.push(B.listen("bio", [["period", "==", P]], (l) => {
      bio = Object.fromEntries(l.map((x) => [x.uid, x.hours]));
      if (tab === "report") render();
    }));
  };
  sub(() => periodUnsubs.forEach((u) => u()));
  sub(B.listen("users", [], (l) => {
    users = l;
    render();
    sbStaffPut(l);
    shSyncWatch(() => users);
  }));
  let liveUnA = null;
  const liveSyncA = () => {
    const onMap = tab === "map" && !document.hidden, w = onMap && !mapIdle();
    mapPauseNote(onMap && !w);
    if (w && !liveUnA) liveUnA = B.listen("live", [], (l) => {
      live = l;
      if (tab === "map") drawMap();
    });
    else if (!w && liveUnA) {
      liveUnA();
      liveUnA = null;
    }
  };
  document.addEventListener("visibilitychange", liveSyncA);
  IDLE_HOOKS.add(liveSyncA);
  sub(() => {
    document.removeEventListener("visibilitychange", liveSyncA);
    IDLE_HOOKS.delete(liveSyncA);
    mapPauseNote(false);
    if (liveUnA) {
      liveUnA();
      liveUnA = null;
    }
  });
  liveSyncA();
  sub(B.listen("orders", [["status", "==", "out"]], (l) => {
    activeOut = l;
    if (tab === "map") drawMap();
  }));
  sub(B.listen("shifts", [["open", "==", true]], (l) => {
    openShifts = l;
    render();
  }));
  subPeriod();
  onCfg = () => render();
  let geoRe = false;
  sub(B.listenDoc("config", "geo", (g) => {
    if (!g) {
      fire(B.set("config", "geo", { zones: defaultGeo(), learnedAt: 0 }));
      return;
    }
    GEO = g.zones || {};
    render();
    if (Date.now() - (g.learnedAt || 0) > 48 * 36e5 || !g.hv && !geoRe) {
      geoRe = true;
      learnZones(false);
    } else setTimeout(() => {
      if (TMV === 0) {
        TMV = 1;
        learnZones(false);
      }
    }, 15e3);
  }));
  sub(B.listen("orders", [["settled", "==", false]], (l) => {
    unsettled = l;
    if (tab === "acc") render();
    if (tab === "map") drawMap();
  }));
  let hands = [], queue = [];
  sub(B.listen("handovers", [["settled", "==", false]], (l) => {
    hands = l;
    if (tab === "acc") render();
    if (tab === "map") drawMap();
  }));
  let qRawA = [], openShA = null;
  const qFixA = () => {
    queue = openShA ? qRawA.filter((q) => openShA.has(q.uid || q.id)) : qRawA;
    if (tab === "map") drawMap();
    if (openShA) qRawA.filter((q) => q.state && q.state !== "off" && !openShA.has(q.uid || q.id) && Date.now() - (q.since || 0) > 10 * 6e4).forEach((q) => fire(B.del("queue", q.id)));
  };
  sub(B.listen("shifts", [["open", "==", true]], (l) => {
    openShA = new Set(l.filter((x) => !x.end).map((x) => x.uid));
    qFixA();
  }));
  sub(B.listen("queue", [], (l) => {
    qRawA = l;
    naQ = l;
    qFixA();
  }));
  let msgs = [], issues = [], knownIss = null, printsDay = [], violsDay = [], ratesDay = [], appeals = [], knownAp = null;
  if (!CFG.zonesV2 && (CFG.zones || []).length) (async () => {
    const rn = (n) => ZONE_RENAME[n] || n, hp = Object.fromEntries(HAD_ZONES.flatMap(([p, ns]) => ns.map((n) => [n, p])));
    let zones = (CFG.zones || []).map((z) => ({ ...z, n: rn(z.n), ...z.b === "الحدايق" && hp[z.n] != null ? { p: hp[z.n] } : {} }));
    HAD_ZONES.forEach(([p, ns]) => ns.forEach((n) => {
      if (!zones.some((z) => z.n === n)) zones.push({ n, p, b: "الحدايق" });
    }));
    const dirs = CFG.dirs ? Object.fromEntries(Object.entries(CFG.dirs).map(([k, l]) => [k, l.map(rn)])) : null;
    CFG.zones = zones;
    if (dirs) CFG.dirs = dirs;
    CFG.zonesV2 = true;
    await B.set("config", "main", { zones, ...dirs ? { dirs } : {}, zonesV2: true }, "fields");
    const g = await B.get("config", "geo", true).catch(() => null);
    if (g == null ? void 0 : g.zones) {
      const z2 = Object.fromEntries(Object.entries(g.zones).map(([k, v]) => [rn(k), v]));
      await B.set("config", "geo", { zones: z2 }, "fields");
      GEO = z2;
    }
    const t = await B.get("config", "times", true).catch(() => null);
    if (t == null ? void 0 : t.zones) {
      const z2 = Object.fromEntries(Object.entries(t.zones).map(([k, v]) => {
        const [a, b] = k.includes("|") ? k.split("|") : [null, k];
        return [a ? a + "|" + rn(b) : rn(b), v];
      }));
      await B.set("config", "times", { zones: z2 }, "fields");
      TIMES = z2;
    }
    toast("✏️ اتصلّحت أسماء المناطق ونقط الحدايق");
    render(true);
  })();
  if (!CFG.dirsV3) {
    CFG.dirs = DEFAULT_DIRS;
    CFG.dirsV3 = true;
    fire(B.set("config", "main", { dirs: DEFAULT_DIRS, dirsV3: true }, "fields"));
  }
  if (!CFG.dirsV5) {
    const d = Object.fromEntries(Object.entries(DEFAULT_DIRS));
    CFG.dirs = d;
    CFG.dirsV5 = CFG.dirsV4 = CFG.dirsV3 = true;
    fire(B.set("config", "main", { dirs: d, dirsV3: true, dirsV4: true, dirsV5: true }, "fields"));
  }
  if (!CFG.dirsV4) {
    const d = Object.fromEntries(Object.entries(CFG.dirs || DEFAULT_DIRS).filter(([k]) => !k.startsWith("الحدايق")));
    CFG.dirs = d;
    CFG.dirsV4 = true;
    fire(B.set("config", "main", { dirs: d, dirsV4: true }, "fields"));
  }
  if (!(CFG.zones || []).some((z) => z.b === "الحدايق") && !CFG.hadZonesV1) {
    const H = HAD_ZONES;
    CFG.zones = [...CFG.zones || [], ...H.flatMap(([p, ns]) => ns.map((n) => ({ n, p, b: "الحدايق" })))];
    CFG.hadZonesV1 = true;
    fire(B.set("config", "main", { zones: CFG.zones, hadZonesV1: true }, true));
  }
  sub(B.listen("track", [["ratedAt", ">=", Date.now() - 24 * 36e5]], (l) => {
    ratesDay = l.filter((t) => t.rating && t.day === workDay());
    checkAlerts();
  }));
  sub(B.listen("violations", [["day", "==", workDay()]], (l) => {
    violsDay = l;
    checkAlerts();
    if (tab === "map") drawMap();
  }));
  registerPush("الكل", "admin");
  sub(compListen("", compShow));
  setTimeout(async () => {
    try {
      const l = (await B.query("orders", [["status", "==", "delivered"]]).catch(() => [])).filter((o) => o.tDel && !o.tRet && !o.voided && Date.now() - o.tDel < 3 * 864e5);
      const by = {};
      l.forEach((o) => {
        var _a2;
        return (by[_a2 = o.uid] || (by[_a2] = [])).push(o);
      });
      for (const [uid, os] of Object.entries(by)) {
        const sh = (await B.query("shifts", [["uid", "==", uid]]).catch(() => [])).filter((x) => x.end && !x.open);
        os.forEach((o) => {
          const e = sh.filter((x) => x.end >= o.tDel).sort((a, b) => a.end - b.end)[0];
          if (e) fire(B.set("orders", o.id, { status: "returned", tRet: e.end, retNoLoc: true }, true));
        });
      }
    } catch (e) {
      console.warn("autoRet", e);
    }
  }, 15e3);
  sub(B.listen("prints", [["day", "==", workDay()]], (l) => {
    printsDay = l.filter((p) => !p.undone);
    const pf = printsDay;
    if (pf.some((p) => p.heldFrom && !p.ck && !p.taken)) heldFill(pf.filter((p) => !p.taken)).then(() => {
      if (pf === printsDay && tab === "map") drawMap();
    });
    if (tab === "map") drawMap();
  }));
  const cnD = () => {
    if (tab === "map") drawMap();
  };
  document.addEventListener("cnfill", cnD);
  sub(() => document.removeEventListener("cnfill", cnD));
  sub(heldListen([]));
  const drawChats = () => {
    built = "chat";
    const riders2 = users.filter((u) => u.role === "rider" && u.active !== false && inBr(u));
    const v = $("#view");
    v.innerHTML = `<div class="card"><h3>💬 المحادثات مع المناديب</h3><p class="muted">دوس على أي مندوب وابعتله في أي وقت.</p></div>` + chatGridHTML(riders2, msgs.filter(inBr));
    bindChatGrid(v, riders2, (uid) => [...new Map([...curOrders, ...unsettled].filter((o) => o.uid === uid && (o.status !== "returned" || o.tOut > Date.now() - 18 * 36e5)).map((o) => [o.id, o])).values()]);
  };
  const chatBadge = () => {
    const n = msgs.filter((m) => m.from === "rider" && !m.readStaff && !m.action && (BR === "الكل" || (m.branch || "") === BR)).length;
    const bd = $("#chatBadge");
    if (bd) {
      bd.textContent = n;
      bd.style.display = n ? "" : "none";
    }
  };
  sub(B.listen("messages", [["day", "==", workDay()]], (l) => {
    msgs = l;
    chatBadge();
    if (tab === "map") drawMap();
    if (tab === "chat") drawChats();
  }));
  sub(B.listen("issues", [["done", "==", false]], (l) => {
    var _a2;
    if (knownIss) {
      const nw = l.filter((i) => !knownIss.has(i.id));
      if (nw.length) {
        beep();
        setTimeout(beep, 300);
        toast(`⚠️ ${nw[0].name} بلّغ عن خطأ في أوردر ${nw[0].zone}`);
        try {
          if (((_a2 = window.Notification) == null ? void 0 : _a2.permission) === "granted") nw.forEach((i) => new Notification("⚠️ بلاغ خطأ من مندوب", { body: `${i.name} — ${i.zone}: ${i.kind} ${i.note}`, icon: "icon-192.png", tag: i.id }));
        } catch (e) {
        }
      }
    }
    knownIss = new Set(l.map((i) => i.id));
    issues = l;
    if (tab === "map") drawMap();
  }));
  sub(B.listen("appeals", [["status", "==", "pending"]], (l) => {
    if (knownAp) {
      const nw = l.filter((a) => !knownAp.has(a.id));
      if (nw.length) {
        beep();
        toast(`📝 ${nw[0].name} طلب مراجعة مخالفة`);
      }
    }
    knownAp = new Set(l.map((a) => a.id));
    appeals = l;
    const t = $("[data-tab=vio] i");
    if (t) t.innerHTML = "⛔" + (l.length ? `<span class="badge">${l.length}</span>` : "");
    if (tab === "vio") drawVio();
  }));
  ticker = setInterval(() => {
    checkAlerts();
    if (tab === "map") drawMap();
  }, 6e4);
  function getAlerts() {
    const list = [], all = [...curOrders.filter((o) => !o.voided && inBr(o))];
    activeOut.filter(inBr).forEach((o) => {
      if (!all.find((x) => x.id === o.id)) all.push(o);
    });
    const LG = computeLegs(all);
    all.forEach((o) => {
      const L2 = LG[o.id] || {};
      if (o.status === "out" && !o.tDep && Date.now() - o.tOut > 15 * 6e4) list.push({ key: o.id + ":w", t: o.tOut, uid: o.uid, msg: `${o.name} — ${o.zone}: صوّر الريسيت من ${Math.round((Date.now() - o.tOut) / 6e4)} د ولسه ما خرجش` });
      if (o.status === "out") {
        const ll = liveLeg(o, all);
        if (ll.late) list.push({ key: o.id + ":o", t: o.tOut, uid: o.uid, msg: `${o.name} — ${o.zone}: لسه ما سلّمش، متأخر ${ll.late} د (الطبيعي ~${ll.exp} د)` });
      }
      if (o.retNoLoc) list.push({ key: o.id + ":rn", t: o.tRet, uid: o.uid, msg: `${o.name}: داس "وصلت الصيدلية" واللوكيشن مقفول — مش متأكدين إنه في الفرع` });
      if (o.reviewed === "issue") list.push({ key: o.id + ":rv", t: o.reviewedAt || o.tOut, uid: o.uid, msg: `🧾 ${o.reviewedBy || "الصيدلية"} علّم على ريسيت ${o.name} (${o.zone}): ${o.reviewNote || "فيه مشكلة"}` });
      if (L2.fast) list.push({ key: o.id + ":f", t: o.tDel, uid: o.uid, msg: `${o.name} — ${o.zone}: داس "سلّمت" بعد ${L2.fast} ثانية بس من التصوير (مشكوك)` });
      if (L2.delLate) list.push({ key: o.id + ":d", t: o.tDel, uid: o.uid, msg: `${o.name} — ${o.zone}: التسليم اتأخر ${L2.delLate} د (الطبيعي ~${L2.delExp} د، أخد ${L2.del} د)` });
      if (L2.retLate) list.push({ key: o.id + ":r", t: o.tRet, uid: o.uid, msg: `${o.name} — رجوع من ${o.zone}: اتأخر ${L2.retLate} د (الطبيعي ~${L2.retExp} د، أخد ${L2.ret} د)` });
      const mx = mixedRun(o, all);
      if (mx) {
        const r = runOf(o, all);
        const first = r.reduce((a, b) => b.tOut < a.tOut ? b : a);
        if (first.id === o.id) list.push({ key: "mix:" + o.uid + ":" + (o.tRet || first.id), t: Math.max(...r.map((x) => x.tOut)), uid: o.uid, msg: `${o.name}: طلعة فيها أكتر من اتجاه (${mx.join(" + ")}) — ${r.map((x) => x.zone).join("، ")}` });
      }
      if (offlineAlone(o, all) && o.status !== "out") list.push({ key: o.id + ":x", t: o.tDel || o.tOut, uid: o.uid, msg: `${o.name}: أوردر افلاين طلع لوحده (مخالف للقواعد)` });
    });
    openShifts.filter((sh) => sh.noLoc && (BR === "الكل" || sh.branch === BR)).forEach((sh) => list.push({ key: sh.id + ":nl", t: sh.start, uid: sh.uid, msg: `${sh.name}: بدأ الشيفت واللوكيشن مقفول — مش متأكدين إنه بدأ من الفرع` }));
    hands.filter((h) => h.confirmed === "no" && inBr(h)).forEach((h) => list.push({ key: h.id + ":hn", t: h.confirmedAt || h.ts, uid: h.uid, msg: `💵 ${h.confirmedBy}: ${h.name} قال سلّم ${money(h.amount)} ج — ${h.note || "مش مظبوط"}` }));
    (typeof ratesDay !== "undefined" ? ratesDay : []).filter((t) => inBr(t) && t.rating <= 3).forEach((t) => {
      var _a2;
      return list.push({ key: "rt" + t.id, t: t.ratedAt, uid: t.uid, msg: `⭐ عميل في ${t.zone} قيّم ${((_a2 = users.find((u) => u.id === t.uid)) == null ? void 0 : _a2.name) || t.rider} بـ ${t.rating} من 5${t.ratingNote ? " — «" + t.ratingNote + "»" : ""}${t.phone ? " · " + t.phone : ""}` });
    });
    (typeof violsDay !== "undefined" ? violsDay : []).filter(inBr).forEach((v) => list.push({ key: v.id, t: v.start, uid: v.uid, msg: v.type === "tripLate" ? `🚨 ${v.name} اتأخر في الطلعة ${v.dur} د عن المفروض (${v.exp} د)` : v.type === "away" ? `🚨 ${v.name} كان بعيد عن الصيدلية ${v.dist} متر من غير أوردرات` : v.type === "gps" ? `📍🚫 ${v.name} قفل اللوكيشن ${v.dur || "?"} دقيقة${v.end ? "" : " (لسه مقفول)"}` : v.type === "dep" ? `⏰ ${v.name} خرج بعد ${v.dur} دقيقة من آخر ريسيت` : `🛑 ${v.name} وقف ${v.dur} د وهو ${v.phase || ""} — ${v.reply ? "قال: " + v.reply : v.noReply ? "ما ردّش ❌" : "مستني رده"}` }));
    all.filter((o) => o.noPrint === true && !o.voided).forEach((o) => list.push({ key: o.id + ":np", t: o.tOut, uid: o.uid, msg: `🖨️ ريسيت ${o.name} (${o.zone}) اتصوّر والدكاترة ما سجّلوش إنه اتطبع` }));
    (typeof printsDay !== "undefined" ? printsDay : []).filter((p) => !p.taken && inBr(p) && !naOn(p) && Date.now() - p.ts - naPaused(p) > PRINT_LATE * 6e4).forEach((p) => list.push({ key: p.id + ":pw", t: p.ts + PRINT_LATE * 6e4, uid: "", msg: `📦 أوردر اتطبع الساعة ${fmtT(p.ts)} (فرع ${p.branch}) ومحدش من المناديب صوّره لحد دلوقتي — ${Math.round((Date.now() - p.ts) / 6e4)} د` }));
    return list.sort((a, b) => b.t - a.t);
  }
  function checkAlerts() {
    var _a2;
    lastAlerts = getAlerts();
    let seen;
    try {
      seen = JSON.parse(localStorage.getItem("riders_seen_alerts") || "{}");
    } catch (e) {
      seen = {};
    }
    const fresh = lastAlerts.filter((a) => !seen[a.key] && Date.now() - a.t < 3 * 36e5);
    fresh.forEach((a) => seen[a.key] = Date.now());
    for (const k in seen) if (Date.now() - seen[k] > 3 * 864e5) delete seen[k];
    try {
      localStorage.setItem("riders_seen_alerts", JSON.stringify(seen));
    } catch (e) {
    }
    if (fresh.length) {
      beep();
      toast("⏰ " + (fresh.length === 1 ? fresh[0].msg : `${fresh.length} تأخيرات جديدة — شوف تبويب اللايف`));
      try {
        if (((_a2 = window.Notification) == null ? void 0 : _a2.permission) === "granted") fresh.slice(0, 5).forEach((a) => new Notification("⏰ تأخير مندوب", { body: a.msg, icon: "icon-192.png", tag: a.key }));
      } catch (e) {
      }
    }
    const today = lastAlerts.filter((a) => new Date(a.t).toDateString() === (/* @__PURE__ */ new Date()).toDateString());
    const bd = $("#alertBadge");
    if (bd) {
      bd.textContent = today.length;
      bd.style.display = today.length ? "" : "none";
    }
  }
  async function learnZones(manual) {
    var _a2;
    const g0 = await B.get("config", "geo", true).catch(() => void 0);
    if (!g0 || !Object.keys(g0.zones || {}).length) {
      if (manual) toast("مش قادر يقرا الخريطة من السيرفر — ماتغيرش حاجة");
      return;
    }
    const GEO2 = g0.zones;
    const all = (await Promise.all(periodsBack(4).map(ordersOfPeriod))).flat();
    if (all.length < LEARN_MIN) {
      await B.set("config", "geo", { learnedAt: Date.now() }, true);
      if (manual) toast("مفيش بيانات كفاية للتعلّم دلوقتي — ماتغيرش حاجة");
      return;
    }
    const by = {};
    all.forEach((o) => {
      var _a3, _b2;
      if (o.voided || !((_a3 = o.locDel) == null ? void 0 : _a3.lat) || (o.locDel.acc || 0) > 300 || NO_GEO_ZONES.includes(o.zone) || delAtPh(o) || o.branch === "الحدايق" && o.locDel.old > 120) return;
      const c = GEO2[o.zone];
      if (c && c.src === "learned" && !geoOff(o.zone, c) && dist(c, o.locDel) > 3e3) return;
      (by[_b2 = o.zone] || (by[_b2] = [])).push(o.locDel);
    });
    const z = {};
    let n = 0;
    for (const [name, l] of Object.entries(by)) {
      if (l.length < LEARN_MIN || ((_a2 = GEO2[name]) == null ? void 0 : _a2.manual)) continue;
      z[name] = { lat: r6(median(l.map((x) => x.lat))), lng: r6(median(l.map((x) => x.lng))), src: "learned", n: l.length };
      n++;
    }
    for (const [name, g] of Object.entries(GEO2)) if (!z[name] && geoOff(name, g) && ZONE_PINS[name]) {
      z[name] = { lat: ZONE_PINS[name][0], lng: ZONE_PINS[name][1], src: "pin", n: 0 };
      n++;
    }
    await B.set("config", "geo", n ? { zones: z, learnedAt: Date.now(), hv: 1 } : { learnedAt: Date.now(), hv: 1 }, true);
    const LG = computeLegs(all), dT = {}, rT = {};
    all.forEach((o) => {
      var _a3, _b2;
      const L2 = LG[o.id];
      if (!L2) return;
      if (L2.del != null && !L2.fast && L2.del > 0 && L2.del < 180) (dT[_a3 = tKey(o.branch, o.zone)] || (dT[_a3] = [])).push(L2.del);
      if (L2.ret != null && L2.ret > 0 && L2.ret < 180) (rT[_b2 = tKey(o.branch, o.zone)] || (rT[_b2] = [])).push(L2.ret);
    });
    const tz = {};
    (/* @__PURE__ */ new Set([...Object.keys(dT), ...Object.keys(rT)])).forEach((zn) => {
      const t = {};
      if ((dT[zn] || []).length >= LEARN_MIN) {
        t.del = Math.round(median(dT[zn]));
        t.nd = dT[zn].length;
      }
      if ((rT[zn] || []).length >= LEARN_MIN) {
        t.ret = Math.round(median(rT[zn]));
        t.nr = rT[zn].length;
      }
      if (t.del || t.ret) tz[zn] = t;
    });
    const base0 = (k, kind) => {
      var _a3;
      return (_a3 = tz[k]) == null ? void 0 : _a3[kind];
    }, R0 = {};
    all.forEach((o) => {
      const L2 = LG[o.id];
      if (!L2) return;
      const br = o.branch || "فيصل", k = tKey(o.branch, o.zone);
      const add = (v, b, t) => {
        if (!(v > 0 && v < 180) || !b) return;
        const r = v / b;
        if (r < 0.3 || r > 3) return;
        tBk(t).forEach((x) => {
          var _a3;
          return ((_a3 = R0[br] || (R0[br] = {}))[x] || (_a3[x] = [])).push(r);
        });
      };
      if (L2.del != null && !L2.fast) add(L2.del, base0(k, "del"), o.tDep || o.tOut);
      if (L2.ret != null) add(L2.ret, base0(k, "ret"), o.tDel);
    });
    const mul = {};
    Object.entries(R0).forEach(([br, g]) => Object.entries(g).forEach(([x, l]) => {
      if (l.length < 12) return;
      const m = Math.min(1.6, Math.max(0.7, median(l)));
      if (Math.abs(m - 1) >= 0.05) (mul[br] || (mul[br] = {}))[x] = Math.round(m * 100) / 100;
    }));
    const tw = { mulV: 1, ts: Date.now() };
    if (Object.keys(tz).length) tw.zones = tz;
    if (Object.keys(mul).length) tw.mul = mul;
    await B.set("config", "times", tw, true);
    TIMES = { ...TIMES, ...tz };
    if (manual) toast(`اتحدّث مكان ${n} منطقة من التسليمات الفعلية`);
  }
  const periodSel = () => `<select id="per">${periodsBack(8).map((p) => `<option value="${p}" ${p === P ? "selected" : ""}>${periodLabel(p)}</option>`).join("")}</select>`;
  const bindPer = () => {
    const s = $("#per");
    if (s) s.onchange = () => {
      P = s.value;
      subPeriod();
    };
  };
  const riders = () => users.filter((u) => u.role === "rider" && (BR === "الكل" || u.branch === BR));
  const inBr = (o) => BR === "الكل" || (o.branch || "") === BR;
  function updZc() {
    const el = $("#zcBan");
    if (!el) return;
    const l = orders.filter((o) => inBr(o) && !o.zcSeen && !o.voided && (o.zoneConflict || zCmp(o)));
    const zr = [...new Map([...curOrders, ...unsettled].filter((o) => inBr(o) && o.zoneReq && !o.voided && o.status !== "canceled").map((o) => [o.id, o])).values()];
    el.innerHTML = (zr.length ? `<div class="card" style="border:2px solid var(--orange);margin-bottom:8px"><b>📍 طلبات تغيير منطقة (${zr.length})</b>${zr.map((o) => `<div class="zrq"><img data-ph-id="${o.id}" data-zph="${o.id}" alt="الريسيت"><div>🛵 <b>${esc(o.name || "")}</b> · ${esc(o.zone)} (${zVal(o, o.zone, o.pts)}) ← <b>${esc(o.zoneReq)}</b> (${zVal(o, o.zoneReq, zPts(o.zoneReq))}) · ${money(o.amount)} ج · ${fmtT(o.tOut)}${o.phone ? " · " + esc(o.phone) : ""}<div>${reqHTML(o)}</div></div></div>`).join("")}</div>` : "") + (l.length ? `<div class="pbar late" style="cursor:pointer;animation:none" id="zcGo">⚠️ ${l.length} أوردر منطقته محتاجة مراجعة، دوس للتفاصيل</div>` : "");
    if (zr.length) fillThumbs(el);
    if (zr.length) bindReq(el, (id) => zr.find((o) => o.id === id), () => updZc());
    const g = $("#zcGo");
    if (g) g.onclick = () => {
      errSeg = "zone";
      tab = "errs";
      $$("[data-tab]").forEach((x) => x.classList.toggle("on", x.dataset.tab === "errs"));
      built = "";
      render(true);
    };
  }
  var rQ = 0, rF = false;
  function render(force) {
    rF = rF || !!force;
    if (rQ) return;
    rQ = requestAnimationFrame(() => {
      const f = rF;
      rQ = 0;
      rF = false;
      renderNow(f);
    });
  }
  var dmQ = 0;
  function drawMap() {
    if (dmQ) return;
    dmQ = requestAnimationFrame(() => {
      dmQ = 0;
      drawMapNow();
    });
  }
  function renderNow(force) {
    try {
      updZc();
    } catch (e) {
    }
    try {
      liveSyncA();
    } catch (e) {
    }
    $$("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    if (tab === "map") {
      if (built !== "map" || force) buildMap();
      drawMap();
    } else if (tab === "chat") drawChats();
    else if (tab === "orders") drawOrders(force);
    else if (tab === "gal") drawGal(force);
    else if (tab === "report") drawReport(force);
    else if (tab === "acc") drawAcc();
    else if (tab === "vio") drawVio();
    else if (tab === "errs") {
      if (!(errSeg === "paid" && $("#epL") || errSeg === "can" && $("#cqBox") && !force || errSeg === "zone" && $("#ezL") && !force)) {
        built = "errs";
        $("#view").innerHTML = '<div id="errBox"></div>';
        errorsView($("#errBox"), issues.filter(inBr), BR !== "الكل" ? [["branch", "==", BR]] : [], (id) => [...curOrders, ...unsettled].find((x) => x.id === id));
      }
    } else if (tab === "settings") {
      if (built !== "settings" || force) drawSettings();
    }
  }
  function buildMap() {
    built = "map";
    map = null;
    markers = {};
    $("#view").innerHTML = `<div id="boardBox"></div><div id="issBox"></div><details id="mapDet" class="card" style="margin-top:10px"><summary style="cursor:pointer;font-weight:800;color:var(--navy)">🗺️ الخريطة والتنبيهات ولوكيشن المناديب</summary><div class="card alerts" id="alertBox"></div><div class="row" style="margin-bottom:8px"><button class="sm" id="zToggle">📍 إظهار المناطق</button><button class="sm" id="zLearn">🔄 تعلّم المناطق والأوقات</button><button class="sm" id="nOn">🔔 تنبيهات الكمبيوتر</button></div><div id="map"></div><p class="muted" id="zHint" style="display:none">🟠 دبوس تقريبي · 🟢 اتعلّم من التسليمات · 🔵 انت ثبّته. اسحب أي دبوس لمكانه الصح.</p><details class="card"><summary><b>📍 أماكن المناديب (تفاصيل)</b></summary><div id="liveList" style="margin-top:8px"></div></details></details>`;
    $("#mapDet").addEventListener("toggle", () => setTimeout(() => map == null ? void 0 : map.invalidateSize(), 150));
    $("#zLearn").onclick = () => learnZones(true);
    $("#nOn").onclick = async () => {
      try {
        const p = await Notification.requestPermission();
        toast(p === "granted" ? "التنبيهات اتفعّلت 🔔" : "المتصفح رفض التنبيهات");
        if (p === "granted") registerPush("الكل", "admin");
        beep();
      } catch (e) {
        toast("المتصفح ده مش بيدعم التنبيهات");
      }
    };
    $("#zToggle").onclick = () => {
      showZones = !showZones;
      $("#zToggle").textContent = showZones ? "📍 إخفاء المناطق" : "📍 إظهار المناطق";
      $("#zHint").style.display = showZones ? "" : "none";
      drawZonePins();
    };
    if (window.L && !window.NO_LEAFLET) {
      map = L.map("map", { zoomControl: true }).setView([30.01, 31.18], 12);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
      setTimeout(() => map.invalidateSize(), 200);
    } else $("#map").innerHTML = '<p class="muted" style="padding:20px">الخريطة مش متاحة دلوقتي — استخدم روابط "افتح على الخريطة" تحت.</p>';
  }
  function drawMapNow() {
    if (built !== "map") return;
    const list = riders().filter((u) => u.active).map((u) => ({ u, l: live.find((x) => x.id === u.id), sh: openShifts.find((s) => s.uid === u.id), out: activeOut.filter((o) => o.uid === u.id) })).sort((a, b) => {
      var _a2, _b2;
      return !!b.sh - !!a.sh || (((_a2 = b.l) == null ? void 0 : _a2.ts) || 0) - (((_b2 = a.l) == null ? void 0 : _b2.ts) || 0);
    });
    $("#liveList").innerHTML = list.map(({ u, l, sh, out }) => {
      const stale = !(l == null ? void 0 : l.ts) || Date.now() - l.ts > STALE_MIN * 6e4;
      return `<div class="order"><div class="info"><div class="zn"><span class="dot ${sh ? stale ? "warn" : "on" : ""}"></span>${esc(u.name)} <span class="muted">· ${esc(u.branch || "")}</span></div>
      <div class="muted">${sh ? `في الشيفت من ${fmtT(sh.start)}` : "خارج الشيفت"}${(l == null ? void 0 : l.ts) ? ` · آخر لوكيشن ${ago(l.ts)}` : ""}</div>
      ${sh && (l == null ? void 0 : l.hiddenAt) && stale ? `<div class="muted" style="color:#b35400">📵 قافل التطبيق ${ago(l.hiddenAt)} — اللوكيشن واقف</div>` : ""}
      ${out.length ? `<div class="muted">معاه: ${out.map((o) => `${esc(o.zone)} (${ago(o.tOut)})`).join("، ")}</div>` : sh ? '<div class="muted">مفيش أوردرات معاه</div>' : ""}</div>
      ${(l == null ? void 0 : l.lat) ? `<a class="pill" target="_blank" href="https://www.google.com/maps?q=${l.lat},${l.lng}">افتح على الخريطة</a>` : ""}</div>`;
    }).join("") || '<p class="muted">مفيش مناديب — ضيفهم من الإعدادات</p>';
    const t0 = +/* @__PURE__ */ new Date(workDay() + "T05:00"), todayO = curOrders.filter((o) => o.tOut >= t0);
    const groups = groupByRider(todayO, unsettled, riders().filter((u) => u.active).map((u) => u.id), hands).map((g) => {
      const u = users.find((x) => x.id === g.uid), l = live.find((x) => x.id === g.uid), sh = openShifts.find((s) => s.uid === g.uid);
      const stale = !(l == null ? void 0 : l.ts) || Date.now() - l.ts > STALE_MIN * 6e4;
      g.name = (u == null ? void 0 : u.name) || g.name;
      const closed = !!(l == null ? void 0 : l.hiddenAt) && stale;
      g.status = sh ? { cls: stale ? "away" : "on", html: `<span class="pill ${stale ? "o" : "g"}" title="${(l == null ? void 0 : l.ts) ? "آخر لوكيشن " + ago(l.ts) : ""}">${closed ? "📵 قافل التطبيق" : stale ? "⚠️ لوكيشن قديم" : "● في الشيفت"}</span>` } : { cls: "", html: '<span class="pill">خارج الشيفت</span>' };
      return g;
    }).sort((a, b) => (b.status.cls ? 1 : 0) - (a.status.cls ? 1 : 0) || b.today.length - a.today.length);
    const pTd = printsDay.filter(inBr), oTd = curOrders.filter((o) => inBr(o) && !o.voided && o.tOut >= +/* @__PURE__ */ new Date(workDay() + "T05:00") && "noPrint" in o), okP = oTd.filter((o) => !o.noPrint), waits = okP.map((o) => o.printWait).filter((x) => x != null);
    const compl = oTd.length ? `<div class="muted" style="margin-top:6px">🖨️ التزام تسجيل الطباعة النهارده: <b style="color:${okP.length / oTd.length >= 0.9 ? "var(--ok)" : "var(--bad)"}">${okP.length}/${oTd.length} (${Math.round(okP.length / oTd.length * 100)}%)</b>${waits.length ? ` · متوسط انتظار الأوردر لحد ما يتصوّر <b>${Math.round(waits.reduce((a, b) => a + b, 0) / waits.length)} د</b>` : ""}</div>` : "";
    $("#boardBox").innerHTML = `<div class="card">${queueCardHTML(queue.filter(inBr), null, pTd.filter((p) => !p.taken), [...new Map([...unsettled, ...todayO].map((o) => [o.id, o])).values()].filter(inBr), HELD.filter(inBr))}${compl}</div>` + boardHTML(groups, true, true, msgs.filter(inBr));
    bindBoard($("#boardBox"), groups, true, (uid) => {
      const g = groups.find((x) => x.uid === uid);
      const m = modal(`<h3>ريسيتات ${esc(g.name)} النهارده</h3>` + galleryHTML(g.today));
      bindBoard(m, [g], true, () => {
      });
    });
    const today = lastAlerts.filter((a) => new Date(a.t).toDateString() === (/* @__PURE__ */ new Date()).toDateString());
    $("#alertBox").innerHTML = `<h3>⏰ تنبيهات النهارده (${today.length})</h3>` + (today.map((a) => `<div class="order"><div class="info"><div>${esc(a.msg)}</div><div class="muted">${fmtT(a.t)}</div></div></div>`).join("") || '<p class="muted">مفيش تنبيهات 👌</p>');
    $("#issBox").innerHTML = issuesHTML(issues.filter(inBr));
    bindIssues($("#issBox"), (id) => [...curOrders, ...unsettled].find((x) => x.id === id));
    if (!map) return;
    const pts = [];
    list.forEach(({ u, l, sh, out }) => {
      if (!(l == null ? void 0 : l.lat) || !sh) {
        if (markers[u.id]) {
          map.removeLayer(markers[u.id]);
          delete markers[u.id];
        }
        return;
      }
      const stale = Date.now() - l.ts > STALE_MIN * 6e4;
      const icon = L.divIcon({ className: "", html: `<div class="mk ${stale ? "stale" : ""}">🛵 ${esc(u.name)}${out.length ? ` (${out.length})` : ""}</div>`, iconAnchor: [20, 12] });
      if (markers[u.id]) {
        markers[u.id].setLatLng([l.lat, l.lng]).setIcon(icon);
      } else markers[u.id] = L.marker([l.lat, l.lng], { icon }).addTo(map);
      markers[u.id].bindPopup(`<b>${esc(u.name)}</b><br>آخر تحديث ${ago(l.ts)}<br>دقة ±${l.acc || "?"} م`);
      pts.push([l.lat, l.lng]);
    });
    if (pts.length && !fitted) {
      fitted = true;
      map.fitBounds(pts, { padding: [40, 40], maxZoom: 15 });
    }
    drawZonePins();
  }
  function drawZonePins() {
    if (!map) return;
    zoneLayer && map.removeLayer(zoneLayer);
    zoneLayer = null;
    if (!showZones) return;
    zoneLayer = L.layerGroup().addTo(map);
    const col = (g) => g.manual ? "#2563eb" : g.src === "learned" ? "#1f9d55" : "#F57C20";
    Object.entries(GEO).forEach(([n, g]) => {
      const pts = (CFG.zones.find((z) => z.n === n) || {}).p;
      const m = L.marker([g.lat, g.lng], { draggable: true, icon: L.divIcon({ className: "", html: `<div class="mk" style="background:${col(g)}">${esc(n)}${pts ? " · " + pts : ""}</div>`, iconAnchor: [20, 12] }) });
      m.on("dragend", () => {
        const p = m.getLatLng();
        fire(B.set("config", "geo", { zones: { [n]: { lat: r6(p.lat), lng: r6(p.lng), src: "pin", manual: true, n: g.n || 0 } } }, true));
        toast(`اتثبّت مكان ${n}`);
      });
      zoneLayer.addLayer(m);
    });
  }
  let galDay = "", galR = "", galQ = "", galL = null, galKey = "";
  function drawGal(force) {
    const d = galDay || workDay(), key = d + "|" + BR;
    if (built !== "gal" || force) {
      built = "gal";
      $("#view").innerHTML = `<div class="filters"><input type="date" id="galD" value="${d}" max="${workDay()}" style="flex:0 0 auto;width:auto;padding:6px 8px">${galDay ? '<button class="sm" id="galT" style="flex:0 0 auto">↩︎ النهارده</button>' : ""}<select id="galR"><option value="">كل المناديب</option>${riders().map((u) => `<option value="${u.id}" ${u.id === galR ? "selected" : ""}>${esc(u.name)}</option>`).join("")}</select><input id="galQ" inputmode="decimal" placeholder="🔍 دوّر بالمبلغ" value="${esc(galQ)}" style="flex:1;min-width:120px"></div><div id="galB"><p class="muted" style="text-align:center">بيحمّل…</p></div>`;
      $("#galD").onchange = (e) => {
        galDay = e.target.value === workDay() ? "" : e.target.value;
        drawGal(true);
      };
      const gt = $("#galT");
      if (gt) gt.onclick = () => {
        galDay = "";
        drawGal(true);
      };
      $("#galR").onchange = (e) => {
        galR = e.target.value;
        paint();
      };
      $("#galQ").oninput = (e) => {
        galQ = toEn(e.target.value).trim();
        paint();
      };
    }
    function paint() {
      const b = $("#galB");
      if (!b || !galL) return;
      const l = galL.filter((o) => inBr(o) && (!galR || o.uid === galR) && amtMatch(o, galQ));
      b.innerHTML = `<p class="muted">${l.length} ريسيت</p>` + galleryHTML(l);
      bindBoard(b, [{ today: l }], true, () => {
      });
    }
    if (galKey === key && galL && !force) return paint();
    galKey = key;
    galL = null;
    const t0 = +/* @__PURE__ */ new Date(d + "T05:00"), q = d >= DAY_FIELD_FROM ? [["day", "==", d], ...BR !== "الكل" ? [["branch", "==", BR]] : []] : [["tOut", ">=", t0], ["tOut", "<", t0 + 864e5]];
    B.query("orders", q).then((l) => {
      if (galKey !== key) return;
      galL = l;
      if (tab === "gal") paint();
    }).catch((e) => {
      const b = $("#galB");
      if (b) b.innerHTML = `<p class="late">${esc(e.message || e)}</p>`;
    });
  }
  function drawOrders(force) {
    if (built !== "orders" || force) {
      built = "orders";
      $("#view").innerHTML = `<div class="filters">${periodSel()}<select id="fR"><option value="">كل المناديب</option>${riders().map((u) => `<option value="${u.id}">${esc(u.name)}</option>`).join("")}</select>
        <select id="fS"><option value="">كل الحالات</option><option value="out">معاه</option><option value="delivered">اتسلّم</option><option value="returned">رجع</option><option value="late">⏰ متأخرة</option><option value="cancel">✖ العميل لغاه</option><option value="far">📍 تسليم بعيد عن مكان العميل</option><option value="void">ملغي (مخالفة)</option><option value="flag">⚠️ المنطقة مشكوك فيها</option></select></div><div id="olist"></div>`;
      bindPer();
      $("#fR").value = fR;
      $("#fS").value = fS;
      $("#fR").onchange = (e) => {
        fR = e.target.value;
        drawOrders();
      };
      $("#fS").onchange = (e) => {
        fS = e.target.value;
        drawOrders();
      };
    }
    const st = { out: ["o", "معاه"], delivered: ["g", "اتسلّم"], returned: ["", "رجع"], canceled: ["r", "العميل لغاه"] };
    const LG = computeLegs(orders);
    const isLateO = (o) => {
      if (o.voided) return false;
      const L2 = LG[o.id];
      if (L2 && (L2.delLate || L2.retLate)) return true;
      if (o.status === "out" && o.tDep) {
        const e = expDel(o.zone, o.branch);
        return (Date.now() - o.tDep) / 6e4 > e + grace(e);
      }
      return false;
    };
    const invCount = {};
    orders.forEach((o) => {
      if (o.inv && !o.voided) invCount[o.inv] = (invCount[o.inv] || 0) + 1;
    });
    const l = orders.filter((o) => {
      var _a2;
      return inBr(o) && (!fR || o.uid === fR) && (!fS || (fS === "void" ? vioOn(o) : fS === "flag" ? !o.voided && ((_a2 = zoneCheck(o)) == null ? void 0 : _a2.flag) : fS === "late" ? isLateO(o) : fS === "cancel" ? o.status === "canceled" : fS === "far" ? !!o.farDel : o.status === fS && !o.voided));
    }).sort((a, b) => b.tOut - a.tOut);
    const tot = l.filter((o) => !o.voided && o.status !== "out" && o.status !== "canceled").reduce((s, o) => s + (+o.pts || 0), 0);
    $("#olist").innerHTML = `<p class="muted">${l.length} أوردر · ${tot} نقطة محسوبة${fS === "late" ? ` · ⏰ مجموع التأخير ${l.reduce((x, o) => {
      var _a2, _b2;
      return x + (((_a2 = LG[o.id]) == null ? void 0 : _a2.delLate) || 0) + (((_b2 = LG[o.id]) == null ? void 0 : _b2.retLate) || 0);
    }, 0)} د` : ""}</p>` + l.map((o) => {
      var _a2, _b2, _c;
      return `<div class="order ${o.voided ? "void" : ""}">
      <div class="info"><div class="zn">${esc(o.zone)} <span class="pill o">${o.pts} ن</span> <span class="pill ${o.voided ? "r" : (_a2 = st[o.status]) == null ? void 0 : _a2[0]}">${o.canceled ? "العميل لغاه" : o.dupOf && o.voided ? "📸 متصوّر مرتين" : o.voided ? "ملغي" : (_b2 = st[o.status]) == null ? void 0 : _b2[1]}</span>${o.vio ? ' <span class="pill r">⛔ مخالفة</span>' : ""}${o.canReason ? ` <span class="pill">${esc(canReasonTxt(o.canReason))}</span>` : ""}${o.farDel ? ` <span class="pill r">📍 سلّم على بعد ${o.farDel} م من مكان العميل</span>` : ""}</div>
      <div><span class="amt">${money(o.amount)} ج</span> ${payPill(o)}${o.inv ? ` <span class="muted">فاتورة ${esc(o.inv)}</span>` : ""}${invCount[o.inv] > 1 ? ' <span class="pill r">رقم الفاتورة مكرر</span>' : ""}${o.settled ? ' <span class="pill g">اتقفل</span>' : ""}${o.reviewed === "ok" ? ` <span class="pill g">✓ راجعها ${esc(o.reviewedBy || "")}</span>` : o.reviewed === "issue" ? ` <span class="pill r">⚠️ ${esc(o.reviewedBy || "")}: ${esc(o.reviewNote || "فيه مشكلة")}</span>` : ""}</div>
      <div class="muted">${esc(o.name)} · ${fmtD(o.tOut)} طلع ${fmtT(o.tOut)}${o.tDel ? ` · سلّم ${fmtT(o.tDel)}` : ""}${o.tRet ? ` · رجع ${fmtT(o.tRet)}` : ""}</div>
      ${(() => {
        const L2 = LG[o.id];
        if (!L2) return o.status === "out" ? (() => {
          const ll = liveLeg(o, orders);
          return ll.late ? `<div class="late">⏰ لسه معاه — متأخر ${ll.late} د</div>` : "";
        })() : "";
        return (L2.fast ? `<div class="late">⚡ اتسلّم بعد ${L2.fast} ثانية من التصوير — مشكوك</div>` : "") + `<div class="${L2.delLate ? "late" : "okt"}">مشوار التسليم ${L2.del} د (الطبيعي ~${L2.delExp})${L2.delLate ? ` ⏰ اتأخر ${L2.delLate} د` : " ✓"}</div>` + (L2.ret != null ? `<div class="${L2.retLate ? "late" : "okt"}">الرجوع ${L2.ret} د (الطبيعي ~${L2.retExp})${L2.retLate ? ` ⏰ اتأخر ${L2.retLate} د` : " ✓"}</div>` : "");
      })()}
      ${(() => {
        const mx = mixedRun(o, orders);
        return mx ? `<div class="late">🧭 الطلعة فيها أكتر من اتجاه: ${mx.map(esc).join(" + ")}</div>` : "";
      })()}
      ${offlineAlone(o, orders) ? '<div class="late">⚠️ أوردر افلاين طلع لوحده</div>' : ""}
      ${vioOn(o) ? `<div class="muted" style="color:var(--bad)">${esc(o.voidReason || "مخالفة")}</div>` : ""}
      ${(() => {
        var _a3;
        const c = !o.voided && zoneCheck(o);
        return (c == null ? void 0 : c.weak) ? `<div class="late">📍 لوكيشن التسليم مش دقيق (±${km(c.acc)} كم) — الـ GPS عند المندوب مقفول</div>` : c ? c.flag ? `<div style="color:#b35400;font-size:14px;font-weight:700">⚠️ اتسلّم على بُعد ${km(c.d)} كم من ${esc(o.zone)} — أقرب منطقة: ${esc(c.near)} (${(_a3 = (CFG.zones.find((z) => z.n === c.near) || {}).p) != null ? _a3 : "?"} ن)</div>` : `<div class="muted" style="color:var(--ok)">✓ مكان التسليم مطابق للمنطقة</div>` : o.status !== "out" && !NO_GEO_ZONES.includes(o.zone) && !o.locDel ? '<div class="muted">لا يوجد لوكيشن للتسليم</div>' : "";
      })()}
      <div class="row" style="margin-top:6px;flex-wrap:wrap"><button class="sm" data-ph="${o.id}">🧾 الريسيت</button><button class="sm" data-zn="${o.id}">✏️ المنطقة</button><button class="sm" data-mn="${o.id}">💵 القيمة</button>
      ${((_c = o.locDel) == null ? void 0 : _c.lat) ? `<a class="pill" target="_blank" href="https://www.google.com/maps?q=${o.locDel.lat},${o.locDel.lng}">📍 مكان التسليم</a>` : ""}
      ${vioOn(o) ? `<button class="sm" data-unv="${o.id}">↩️ رجوع في المخالفة</button>` : `<button class="sm bad" data-v="${o.id}">⛔ مخالفة</button>${adj.some((a) => a.orderId === o.id && +a.hours < 0) ? `<button class="sm" data-unv="${o.id}">↩️ شيل الخصم</button>` : ""}`}</div></div></div>`;
    }).join("");
    $$("[data-ph]").forEach((b) => b.onclick = async () => {
      const p = await B.get("photos", b.dataset.ph).catch(() => null);
      modal((p == null ? void 0 : p.data) ? `<img class="fullimg" src="${p.data}">` : "<p>الصورة مش موجودة (ممكن اتمسحت)</p>");
    });
    $$("[data-mn]").forEach((b) => b.onclick = () => {
      const o = orders.find((x) => x.id === b.dataset.mn);
      const m = modal(`<h3>حساب الأوردر — ${esc(o.zone)}</h3><div class="row"><div><label>القيمة</label><input id="ea" type="number" dir="ltr" value="${o.amount || ""}"></div><div><label>المرتجع</label><input id="er" type="number" dir="ltr" value="${o.ret || 0}"></div></div>
        <div class="row"><div><label>الدفع</label><select id="ep"><option value="cash" ${isCash(o) ? "selected" : ""}>كاش</option><option value="paid" ${o.pay === "paid" ? "selected" : ""}>خالص</option><option value="transfer" ${o.pay === "transfer" ? "selected" : ""}>تحويل (انستاباي/فيزا)</option></select></div><div><label>العميل</label><input id="ec" value="${esc(o.cust || "")}"></div></div>
        <label>رقم الفاتورة</label><input id="ei" dir="ltr" value="${esc(o.inv || "")}"><button class="primary" style="width:100%;margin-top:10px" id="ego">حفظ</button>`);
      $("#ego", m).onclick = () => {
        fire(B.set("orders", o.id, { amount: parseFloat($("#ea", m).value) || 0, ret: parseFloat($("#er", m).value) || 0, pay: $("#ep", m).value, cust: $("#ec", m).value.trim(), inv: $("#ei", m).value.trim() }, true));
        if ($("#ep", m).value === "paid" && o.pay !== "paid") qcPaid({ ...o, amount: parseFloat($("#ea", m).value) || 0, cust: $("#ec", m).value.trim() }, ME.name);
        m.remove();
      };
    });
    $$("[data-zn]").forEach((b) => b.onclick = () => {
      const o = orders.find((x) => x.id === b.dataset.zn);
      zonePicker({ title: "تعديل منطقة الأوردر", current: o.zone, branch: o.branch, onPick: (z) => fire(B.set("orders", o.id, { zone: z.n, ...o.vio ? { ptsWas: z.p } : { pts: z.p } }, true)) });
    });
    $$("[data-v]").forEach((b) => b.onclick = () => {
      const o = orders.find((x) => x.id === b.dataset.v);
      if (o) vioModal(o);
    });
    $$("[data-unv]").forEach((b) => b.onclick = () => {
      const o = orders.find((x) => x.id === b.dataset.unv);
      if (o) vioUndoModal(o, adj);
    });
  }
  let vioR = "";
  const fmtH = (h) => fmtMin(Math.round(h * 60));
  function drawVio() {
    built = "vio";
    const apP = appeals.filter((a) => a.status === "pending" && (BR === "الكل" || a.branch === BR));
    const isV = (o) => vioOn(o) && o.voidReason && !o.canOk && inBr(o) && (!vioR || o.uid === vioR);
    const vo = orders.filter(isV).sort((a, b) => (b.voidAt || b.tOut) - (a.voidAt || a.tOut));
    const ad = adj.filter((a) => {
      var _a2;
      return (+a.hours < 0 || a.kind === "wait7") && (!vioR || a.uid === vioR) && (BR === "الكل" || !a.uid || ((_a2 = users.find((u) => u.id === a.uid)) == null ? void 0 : _a2.branch) === BR);
    }).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const hrsOf = (id) => ad.filter((a) => a.orderId === id).reduce((x, a) => x + +a.hours, 0);
    const w7 = ad.filter((a) => a.kind === "wait7"), prz = new Set(adj.filter((a) => a.kind === "prize").map((a) => a.cancels));
    const solo = ad.filter((a) => a.kind !== "wait7" && (!a.orderId || !vo.some((o) => o.id === a.orderId)));
    const w7HTML = w7.length ? `<div class="card" style="border:2px solid #d64545"><h3>⏱️ تأخير استلام الأوردر من الصيدلية — فوق ${W_PT} د (${w7.length})</h3>${w7.map((a) => {
      var _a2;
      return `<div class="w7r"><div class="w7h"><b>${esc(a.name || ((_a2 = users.find((u) => u.id === a.uid)) == null ? void 0 : _a2.name) || "")}</b><span class="w7m${prz.has(a.id) ? " ok" : a.warn ? " wn" : ""}">${prz.has(a.id) ? "🏆 اتلغى بجايزة" : a.warn ? `⚠️ تحذير ${a.mins} د` : `−${a.mins || Math.round(-a.hours * 60)} د`}</span></div>
        <div class="w7d">🖨️ اتطبع ${a.prT ? fmtT(a.prT) : "—"}${a.startAt && a.startAt > a.prT + 3e4 ? ` · 🛵 وصل ${fmtT(a.startAt)}` : ""}${a.takenAt ? ` · 📸 اتصوّر ${fmtT(a.takenAt)}` : " · محدش صوّره"}${a.waitMin ? ` · استنى ${a.waitMin} د` : ""} <small class="muted" style="white-space:nowrap">${a.ts ? fmtD(a.ts) : ""}</small></div>
        <div class="row" style="gap:6px;margin-top:4px">${a.orderId ? `<button class="sm" data-w7ph="${a.orderId}">🧾 صورة الريسيت</button>` : ""}<button class="sm" data-adel="${a.id}">↩️ ${a.warn ? "شيل التحذير" : "شيل الخصم"}</button></div></div>`;
    }).join("")}</div>` : "";
    const byR = {};
    vo.forEach((o) => {
      var _a2;
      const r = byR[_a2 = o.uid] || (byR[_a2] = { name: o.name, n: 0, pts: 0, h: 0 });
      r.n++;
      r.pts += vioPts(o);
      r.h += hrsOf(o.id);
    });
    [...solo, ...w7].forEach((a) => {
      var _a2, _b2;
      const r = byR[_b2 = a.uid] || (byR[_b2] = { name: a.name || ((_a2 = users.find((u) => u.id === a.uid)) == null ? void 0 : _a2.name) || "", n: 0, pts: 0, h: 0 });
      r.h += +a.hours;
    });
    $("#view").innerHTML = (apP.length ? `<div class="card" style="border:2px solid #e0a800"><h3>📝 طلبات مراجعة من المناديب (${apP.length})</h3>${apP.sort((a, b) => a.ts - b.ts).map((a) => `<div style="border-bottom:1px solid #eee;padding:8px 0"><div><b>${esc(a.name)}</b> <small class="muted">${fmtD(a.ts)} ${fmtT(a.ts)}</small></div><div class="muted">⛔ ${esc(a.what || "")}</div><div style="margin:4px 0">💬 «${esc(a.text)}»</div>
      <div class="row" style="gap:6px"><button class="sm ok" data-apok="${a.id}">✅ موافق</button><button class="sm bad" data-apno="${a.id}">❌ رفض</button></div></div>`).join("")}</div>` : "") + `<div class="filters">${periodSel()}<select id="vR"><option value="">كل المناديب</option>${riders().map((u) => `<option value="${u.id}" ${u.id === vioR ? "selected" : ""}>${esc(u.name)}</option>`).join("")}</select><span class="pill">⛔ ${vo.length} مخالفة</span></div>
      ${Object.keys(byR).length ? `<div class="card"><h3>📊 لكل مندوب</h3><table class="tbl"><thead><tr><th>المندوب</th><th>مخالفات</th><th>نقط اتشالت</th><th>ساعات اتخصمت</th></tr></thead><tbody>${Object.values(byR).sort((a, b) => b.n - a.n || a.h - b.h).map((r) => `<tr><td>${esc(r.name)}</td><td>${r.n}</td><td>${r.pts}</td><td>${r.h ? fmtH(-r.h) : "—"}</td></tr>`).join("")}</tbody></table></div>` : ""}
      <div class="card"><h3>⛔ أوردرات اتعملها مخالفة (${vo.length})</h3>${vo.length ? vo.map((o) => `<div class="order"><img class="th" data-ph-id="${o.id}" alt=""><div class="info">
        <div><b>${esc(o.name)}</b> · ${esc(o.zone || "")} (${vioPts(o)} نقطة) · ${money(o.amount)} ج <span class="muted">· ${fmtD(o.tOut)} ${fmtT(o.tOut)}</span></div>
        <div style="color:var(--bad);font-weight:700">⛔ ${esc(o.voidReason)}</div>
        <div class="muted">${hrsOf(o.id) ? `⏱️ اتخصم ${fmtH(-hrsOf(o.id))}` : "من غير خصم ساعات"}${o.voidBy ? ` · ${esc(o.voidBy)}` : ""}${o.voidAt ? ` ${fmtD(o.voidAt)} ${fmtT(o.voidAt)}` : ""}</div>
        <button class="sm" data-vun="${o.id}">↩️ رجوع في المخالفة</button></div></div>`).join("") : '<p class="muted" style="text-align:center">مفيش مخالفات في الفترة دي 👌</p>'}</div>
      ${w7HTML}
      ${solo.length ? `<div class="card"><h3>⏱️ خصم ساعات من غير أوردر (${solo.length})</h3>${solo.map((a) => {
      var _a2;
      return `<div class="row" style="justify-content:space-between;border-bottom:1px solid #eee;padding:6px 0"><span><b>${esc(a.name || ((_a2 = users.find((u) => u.id === a.uid)) == null ? void 0 : _a2.name) || "")}</b> · ${fmtH(-a.hours)} · ${esc(a.reason || "")} <small class="muted">${a.ts ? fmtD(a.ts) + " " + fmtT(a.ts) : ""}${a.by ? " · " + esc(a.by) : ""}</small></span><button class="sm" data-adel="${a.id}">↩️ شيل الخصم</button></div>`;
    }).join("")}</div>` : ""}`;
    bindPer();
    $("#vR").onchange = (e) => {
      vioR = e.target.value;
      drawVio();
    };
    fillThumbs($("#view"));
    $$("[data-ph-id]", $("#view")).forEach((im) => im.onclick = () => {
      const o = orders.find((x) => x.id === im.dataset.phId);
      if (o) receiptModal(o, true);
    });
    $$("[data-vun]").forEach((b) => b.onclick = () => {
      const o = orders.find((x) => x.id === b.dataset.vun);
      if (o) vioUndoModal(o, adj);
    });
    $$("[data-w7ph]").forEach((b) => b.onclick = async () => {
      const d = await loadPhoto(b.dataset.w7ph);
      modal(d ? `<img class="fullimg" src="${d}">` : "<p>الصورة مش موجودة</p>");
    });
    $$("[data-adel]").forEach((b) => b.onclick = () => {
      if (!confirm("تشيل الخصم ده؟")) return;
      fire(B.del("adj", b.dataset.adel));
      toast("↩️ اتشال الخصم");
    });
    const apMsg = (a, ok, reply) => fire(B.add("messages", { uid: a.uid, riderName: a.name, branch: a.branch || "", day: workDay(), ts: Date.now(), from: "admin", by: "د. خالد", text: `${ok ? "✅ وافقت" : "❌ رفضت"} على طلب ${String(a.ref || "").startsWith("t:") ? "إعادة النظر في" : "مراجعة المخالفة"} (${a.what || ""})${reply ? " — " + reply : ""}`, readStaff: true, readRider: false }));
    $$("[data-apok]").forEach((b) => b.onclick = async () => {
      const a = appeals.find((x) => x.id === b.dataset.apok);
      if (!a) return;
      const [k, id] = a.ref.split(":");
      const done = () => {
        fire(B.set("appeals", a.id, { status: "ok", by: ME.name, at: Date.now() }, true));
        apMsg(a, true);
      };
      if (k === "o") {
        const o = orders.find((x) => x.id === id);
        if (o) return vioUndoModal(o, adj, done);
        const o2 = a.period && a.period !== P ? await B.get("orders", id).catch(() => null) : null;
        if (o2) return vioUndoModal({ ...o2, id }, await B.query("adj", [["orderId", "==", id]]).catch(() => []), done);
      }
      if (k === "t") {
        if (!confirm("موافق؟ الطلعة دي مش هتتحسب عليه تأخير")) return;
        fire(B.set("adj", "trip_" + id, { uid: a.uid, name: a.name, branch: a.branch || "", hours: 0, kind: "trip", trip: id, period: a.period, reason: "إعادة نظر في طلعة", ts: Date.now(), by: ME.name }));
        return done();
      }
      let ad2 = adj.find((x) => x.id === id);
      if (!ad2 && a.period && a.period !== P) {
        ad2 = await B.get("adj", id).catch(() => null);
        if (ad2) ad2 = { ...ad2, id };
      }
      if (ad2 && confirm("موافق؟ الخصم هيتشال")) {
        fire(B.del("adj", ad2.id));
        done();
      } else if (!ad2) {
        done();
        toast("المخالفة مش لاقيها في الفترة دي — اتسجّلت الموافقة بس");
      }
    });
    $$("[data-apno]").forEach((b) => b.onclick = () => {
      var _a2;
      const a = appeals.find((x) => x.id === b.dataset.apno);
      if (!a) return;
      const r = (_a2 = prompt("سبب الرفض (هيوصل للمندوب):", "")) != null ? _a2 : null;
      if (r === null) return;
      fire(B.set("appeals", a.id, { status: "no", reply: r.trim(), by: ME.name, at: Date.now() }, true));
      apMsg(a, false, r.trim());
      toast("❌ اترفض");
    });
  }
  let repView = tab === "report" ? "wait" : "rank", wRange = tab === "report" ? "d7" : "today";
  async function drawWaitReport() {
    const today = workDay(), dOff = (n) => new Date(+/* @__PURE__ */ new Date(today + "T12:00") - n * 864e5).toLocaleDateString("en-CA");
    const pr = periodOf(+/* @__PURE__ */ new Date(today + "T12:00")), [py, pm, ph] = pr.split("-").map(Number);
    const pStart = `${py}-${pad(pm)}-${ph === 1 ? "01" : "16"}`, prevP = ph === 1 ? (() => {
      const d = new Date(py, pm - 2, 16);
      return [d.toLocaleDateString("en-CA"), new Date(py, pm - 1, 0).toLocaleDateString("en-CA")];
    })() : [`${py}-${pad(pm)}-01`, `${py}-${pad(pm)}-15`];
    const R = { today: ["النهارده", today, today], yest: ["امبارح", dOff(1), dOff(1)], d7: ["آخر 7 أيام", dOff(6), today], per: ["الفترة دي", pStart, today], prev: ["الفترة اللي فاتت", ...prevP] };
    const [, a, b] = R[wRange];
    const box = $("#wrep");
    if (!box) return;
    let prints = [], ords = [], vios = [], tracks = [], ordsAll = [], shs = [];
    try {
      prints = (await B.query("prints", [["day", ">=", a], ["day", "<=", b]])).filter(inBr).filter((p) => !p.undone);
      vios = (await B.query("violations", [["day", ">=", a], ["day", "<=", b]]).catch(() => [])).filter(inBr);
      tracks = (await B.query("track", [["day", ">=", a], ["day", "<=", b]]).catch(() => [])).filter(inBr);
      const pers = [...new Set([a, b].map((d) => periodOf(+/* @__PURE__ */ new Date(d + "T12:00"))))];
      const allO = (await Promise.all(pers.map(ordersOfPeriod))).flat();
      ords = allO.filter((o) => inBr(o) && !o.voided && "noPrint" in o && workDayOf(o.tOut) >= a && workDayOf(o.tOut) <= b);
      ordsAll = allO.filter((o) => inBr(o) && !o.voided && workDayOf(o.tOut) >= a && workDayOf(o.tOut) <= b);
      shs = (await B.query("shifts", [["period", "in", pers]]).catch(() => [])).filter((x) => {
        var _a2;
        return (BR === "الكل" || (x.branch || ((_a2 = users.find((u) => u.id === x.uid)) == null ? void 0 : _a2.branch)) === BR) && workDayOf(x.start) >= a && workDayOf(x.start) <= b;
      });
    } catch (e) {
      box.innerHTML = `<p class="late">مشكلة في التحميل: ${esc(e.message || e.code || e)}</p>`;
      return;
    }
    if (!$("#wrep")) return;
    const oById = Object.fromEntries([...ords, ...orders].map((o) => [o.id, o])), now = Date.now();
    const rows = prints.map((p) => {
      const o = oById[p.orderId] || {};
      const w0 = p.taken ? Math.max(0, ((p.takenAt || p.ts) - p.ts) / 6e4) : null, w = w0 != null && o.printWait != null && o.printWait < w0 - 1 ? o.printWait : w0;
      const st = p.taken ? "taken" : p.day === today && now - p.ts < PRINT_MAX * 6e4 ? "waiting" : "lost";
      return { ...p, w, st, zone: p.zone || o.zone || "", rider: p.takenBy || o.name || "", late: w != null && w > PRINT_LATE, h: new Date(p.ts).getHours(), dow: new Date(p.ts).getDay() };
    }).sort((x, y) => y.ts - x.ts);
    const tk = rows.filter((r) => r.st === "taken"), late = tk.filter((r) => r.late), avg = (l) => l.length ? l.reduce((s, r) => s + r.w, 0) / l.length : 0;
    const med = (l) => {
      const v = l.map((r) => r.w).sort((x, y) => x - y);
      return v.length ? v[Math.floor(v.length / 2)] : 0;
    };
    const pct = (n, d) => d ? Math.round(n / d * 100) : 0, f1 = (x) => (Math.round(x * 10) / 10).toLocaleString("en-US");
    const bar = (p, col2) => `<div style="background:#eef1f6;border-radius:6px;height:10px;min-width:60px"><div style="width:${Math.min(100, p)}%;height:100%;border-radius:6px;background:${col2}"></div></div>`;
    const col = (p) => p >= 40 ? "var(--bad)" : p >= 20 ? "var(--orange)" : "var(--ok)";
    const grp = (keyF, labels) => {
      const g = {};
      tk.forEach((r) => {
        var _a2;
        return (g[_a2 = keyF(r)] || (g[_a2] = [])).push(r);
      });
      return Object.entries(g).map(([k, l]) => ({ k, lab: labels(k), n: l.length, avg: avg(l), late: l.filter((r) => r.late).length })).filter((x) => x.n);
    };
    const hrLab = (h) => {
      h = +h;
      const t = (x) => `${(x + 11) % 12 + 1}${x < 12 ? "ص" : "م"}`;
      return `${t(h)}–${t((h + 1) % 24)}`;
    };
    const hours = grp((r) => r.h, hrLab).sort((x, y) => (+x.k + 18) % 24 - (+y.k + 18) % 24);
    const DAYS = ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"], days = grp((r) => r.dow, (k) => DAYS[k]).sort((x, y) => (+x.k + 1) % 7 - (+y.k + 1) % 7);
    const known = tk.filter((r) => r.ready != null), cause = [["مفيش ولا مندوب في الصيدلية وقت الطباعة", known.filter((r) => !r.ready)], ["كان فيه مندوب موجود في الصيدلية", known.filter((r) => r.ready > 0)]].map(([l, x]) => ({ lab: l, n: x.length, avg: avg(x), late: x.filter((r) => r.late).length }));
    const byRider = grp((r) => r.rider || "—", (k) => k).sort((x, y) => y.n - x.n);
    const noP = ords.filter((o) => o.noPrint).length;
    const brs = grp((r) => r.branch || "—", (k) => "فرع " + k);
    const PROMISE = 40, dl = rows.filter((r) => r.st === "taken").map((r) => {
      const o = oById[r.orderId];
      return o && o.tDel ? { ...r, dt: (o.tDel - r.ts) / 6e4, zone: r.zone || o.zone } : null;
    }).filter(Boolean);
    const dAvg = dl.length ? dl.reduce((x, r) => x + r.dt, 0) / dl.length : 0, dOver = dl.filter((r) => r.dt > PROMISE);
    const byZone = Object.entries(dl.reduce((g, r) => {
      var _a2;
      return (g[_a2 = r.zone || "—"] || (g[_a2] = [])).push(r), g;
    }, {})).map(([z, l]) => ({ z, n: l.length, avg: l.reduce((x, r) => x + r.dt, 0) / l.length, over: l.filter((r) => r.dt > PROMISE).length })).sort((x, y) => y.avg - x.avg);
    const daysN = new Set(rows.map((r) => r.day)).size || 1;
    const runs = {};
    ords.filter((o) => o.tRet && (o.tDep || o.tOut)).forEach((o) => {
      const k = o.uid + ":" + o.tRet;
      (runs[k] || (runs[k] = [])).push(o);
    });
    const rl = Object.values(runs), busy = rl.length ? rl.reduce((x, l) => x + (l[0].tRet - Math.min(...l.map((o) => o.tDep || o.tOut))) / 6e4, 0) / rl.reduce((x, l) => x + l.length, 0) : 25;
    const staff = hours.map((x) => {
      const l = tk.filter((r) => r.h === +x.k), load = l.length / daysN, have = l.filter((r) => r.onShift != null);
      return { ...x, load, need: Math.max(1, Math.ceil(load * busy / 60 * 1.25)), have: have.length ? have.reduce((a2, r) => a2 + r.onShift, 0) / have.length : null };
    });
    const tbl = (title, list, first) => list.length ? `<div class="card"><h3>${title}</h3><div class="tblwrap"><table><tr><th>${first}</th><th>أوردرات</th><th>متوسط الانتظار</th><th>متأخر (+${PRINT_LATE} د)</th><th style="min-width:90px">نسبة التأخير</th></tr>${list.map((x) => {
      const p = pct(x.late, x.n);
      return `<tr><td><b>${esc(x.lab)}</b></td><td>${x.n}</td><td>${f1(x.avg)} د</td><td>${x.late}</td><td><div style="display:flex;gap:6px;align-items:center"><b style="color:${col(p)};min-width:34px">${p}%</b>${bar(p, col(p))}</div></td></tr>`;
    }).join("")}</table></div></div>` : "";
    const ins = [];
    if (tk.length) {
      const wh = hours.filter((x) => x.n >= 3).sort((x, y) => y.late / y.n - x.late / x.n)[0];
      if (wh && wh.late) ins.push(`⏰ أسوأ ساعة: <b>${wh.lab}</b> — ${pct(wh.late, wh.n)}% من الأوردرات اتأخرت (متوسط ${f1(wh.avg)} د).`);
      const bh = hours.filter((x) => x.n >= 3).sort((x, y) => x.avg - y.avg)[0];
      if (bh && wh && bh.k !== wh.k) ins.push(`✅ أحسن ساعة: <b>${bh.lab}</b> — متوسط ${f1(bh.avg)} د بس.`);
      const [c0, c1] = cause;
      if (c0.n >= 3 && c1.n >= 3) ins.push(c0.late / c0.n > c1.late / c1.n * 1.5 ? `🛵 التأخير سببه الأساسي <b>قلة المناديب</b>: لما مفيش مندوب في الصيدلية التأخير ${pct(c0.late, c0.n)}% مقابل ${pct(c1.late, c1.n)}% لما فيه — زوّد مندوب في الساعات الحمرا.` : c1.late / c1.n >= 0.2 ? `🐢 فيه تأخير (${pct(c1.late, c1.n)}%) حتى والمندوب موجود في الصيدلية — يعني المشكلة في <b>بطء الاستلام</b> مش في العدد.` : `👍 لما المندوب بيبقى موجود الاستلام سريع (تأخير ${pct(c1.late, c1.n)}% بس).`);
      const wd = days.filter((x) => x.n >= 5).sort((x, y) => y.late / y.n - x.late / x.n)[0];
      if (wd && wd.late) ins.push(`📅 أكتر يوم فيه تأخير: <b>${wd.lab}</b> (${pct(wd.late, wd.n)}%).`);
      if (shs.length) {
        const I = idleCalc();
        if (I.extraDay >= 1) {
          const top = [...I.hrs].sort((p, q) => q.extra - p.extra).slice(0, 2).filter((x) => x.extra > 0.5);
          ins.push(`⏳ بتدفع في المتوسط <b>${f1(I.extraDay)} ساعة مندوب زيادة يوميًا</b> (~${money(Math.round(I.extraDay * I.rate))} ج/يوم)${top.length ? ` — أكتر وقت فيه زيادة: <b>${top.map((x) => `${x.h % 12 || 12}${x.h < 12 ? "ص" : "م"}`).join(" و ")}</b>` : ""}. شوف "الجدول المقترح" تحت.`);
        }
      }
      const sh = staff.filter((x) => x.have != null && x.have < x.need);
      if (sh.length) ins.push(`👥 ناقص مناديب في: <b>${sh.slice(0, 4).map((x) => x.lab).join("، ")}</b> — المطلوب أكتر من اللي كانوا موجودين.`);
      if (dl.length >= 5 && dOver.length / dl.length > 0.15) ins.push(`🚚 ${pct(dOver.length, dl.length)}% من العملاء استنوا أكتر من ${PROMISE} دقيقة (الوعد في رسالة الواتساب) — أبطأ منطقة: <b>${esc(byZone[0].z)}</b> (${f1(byZone[0].avg)} د).`);
      if (ords.length && noP / ords.length > 0.1) ins.push(`🖨️ ${noP} ريسيت من ${ords.length} (${pct(noP, ords.length)}%) اتصوّروا من غير ما الدكاترة يدوسوا "طبعت أوردر" — الأرقام دي ناقصة بالنسبة دي.`);
    }
    function idleCalc() {
      const days2 = /* @__PURE__ */ new Set(), on = Array(24).fill(0), busy2 = Array(24).fill(0), per = {};
      const addSpan = (arr, s, e, uid, key) => {
        for (let t = s; t < e; ) {
          const d = new Date(t), h = d.getHours(), next = Math.min(e, new Date(d.getFullYear(), d.getMonth(), d.getDate(), h + 1).getTime());
          arr[h] += (next - t) / 6e4;
          if (uid) {
            const r = per[uid] || (per[uid] = { on: 0, busy: 0 });
            r[key] += (next - t) / 6e4;
          }
          t = next;
        }
      };
      shs.forEach((x) => {
        const e = x.end || Math.min(Date.now(), x.start + 14 * 36e5);
        if (e <= x.start) return;
        days2.add(workDayOf(x.start));
        addSpan(on, x.start, e, x.uid, "on");
      });
      const runs2 = {};
      ordsAll.forEach((o) => {
        const k = o.uid + ":" + (o.tRet || o.tDel || o.tOut);
        (runs2[k] || (runs2[k] = [])).push(o);
      });
      Object.values(runs2).forEach((l) => {
        const s = Math.min(...l.map((o) => o.tOut)), e = Math.max(...l.map((o) => o.tRet || o.tDel || o.tOut + 30 * 6e4));
        if (e > s) addSpan(busy2, s, Math.min(e, s + 3 * 36e5), l[0].uid, "busy");
      });
      const nd = days2.size || 1, rate = ratesFor(BR).reduce((x, y) => x + y, 0) / ratesFor(BR).length;
      const hrs = [...Array(24).keys()].map((h) => ({ h, on: on[h] / 60 / nd, busy: Math.min(on[h], busy2[h]) / 60 / nd })).filter((x) => x.on > 0.05 || x.busy > 0.05).map((x) => ({ ...x, idle: Math.max(0, x.on - x.busy), need: x.busy > 0.05 ? Math.max(1, Math.ceil(x.busy * 1.3)) : x.on > 0 ? 1 : 0 })).map((x) => ({ ...x, extra: Math.max(0, x.on - x.need) })).sort((p, q) => (p.h + 18) % 24 - (q.h + 18) % 24);
      return { nd, rate, hrs, idleDay: hrs.reduce((x, y) => x + y.idle, 0), extraDay: hrs.reduce((x, y) => x + y.extra, 0), shortH: hrs.filter((x) => x.on + 0.3 < x.need), per };
    }
    function idleHTML() {
      if (!shs.length) return "";
      const I = idleCalc();
      if (!I.hrs.length) return "";
      const blocks = [];
      I.hrs.forEach((x) => {
        const l = blocks[blocks.length - 1];
        if (l && l.need === x.need && l.to % 24 === x.h) l.to = x.h + 1;
        else blocks.push({ from: x.h, to: x.h + 1, need: x.need });
      });
      const hl = (h) => {
        h = (h % 24 + 24) % 24;
        return `${(h + 11) % 12 + 1}${h < 12 ? "ص" : "م"}`;
      };
      const perRows = Object.entries(I.per).map(([uid, r]) => {
        var _a2;
        return { name: ((_a2 = users.find((u) => u.id === uid)) == null ? void 0 : _a2.name) || "—", on: r.on / 60, busy: Math.min(r.on, r.busy) / 60, bio: bio[uid] };
      }).filter((r) => r.on > 0).sort((x, y) => (y.on - y.busy) / y.on - (x.on - x.busy) / x.on);
      return `<div class="card" style="border:2px solid var(--orange)"><h3>⏳ الوقت الضايع ومواعيد المناديب</h3>
        <div class="stats"><div><b>${f1(I.idleDay)} س</b><span>ساعات مناديب فاضية يوميًا</span></div><div><b style="color:var(--bad)">${f1(I.extraDay)} س</b><span>زيادة عن المطلوب يوميًا</span></div><div><b>${money(Math.round(I.extraDay * I.rate))} ج</b><span>تكلفة الزيادة يوميًا</span></div><div><b>${money(Math.round(I.extraDay * I.rate * 30))} ج</b><span>في الشهر تقريبًا</span></div></div>
        <p class="muted" style="margin:8px 0 4px">"فاضي" = في الشيفت ومش في مشوار. "المطلوب" = المشغولين فعلًا + 30% احتياطي. محسوب على ${I.nd} يوم.</p>
        <div class="tblwrap"><table><tr><th>الساعة</th><th>كانوا موجودين</th><th>مشغولين فعلًا</th><th>المطلوب</th><th>زيادة / نقص</th></tr>${I.hrs.map((x) => {
        const d = x.on - x.need;
        return `<tr><td><b>${hl(x.h)}–${hl(x.h + 1)}</b></td><td>${f1(x.on)}</td><td>${f1(x.busy)}</td><td><b>${x.need}</b></td><td style="font-weight:800;color:${d > 0.5 ? "var(--orink)" : d < -0.3 ? "var(--bad)" : "var(--ok)"}">${d > 0.5 ? "+" + f1(d) + " زيادة" : d < -0.3 ? f1(d) + " ناقص" : "مظبوط"}</td></tr>`;
      }).join("")}</table></div>
        <div style="margin-top:10px"><b>📅 الجدول المقترح:</b>${blocks.map((b2) => `<div style="padding:3px 0">• من ${hl(b2.from)} لـ ${hl(b2.to)}: <b>${b2.need} ${b2.need === 1 ? "مندوب" : "مناديب"}</b></div>`).join("")}</div>
        <details style="margin-top:8px"><summary class="muted">كل مندوب: ساعاته وقد إيه منها فاضي</summary><div class="tblwrap"><table><tr><th>المندوب</th><th>ساعات الشيفت (التطبيق)</th><th>في مشاوير</th><th>فاضي</th>${perRows.some((r) => r.bio != null) ? "<th>البصمة (الفترة)</th>" : ""}</tr>${perRows.map((r) => `<tr><td><b>${esc(r.name)}</b></td><td>${f1(r.on)}</td><td>${f1(r.busy)}</td><td style="color:${(r.on - r.busy) / r.on > 0.6 ? "var(--bad)" : ""}">${f1(r.on - r.busy)} (${pct(r.on - r.busy, r.on)}%)</td>${perRows.some((x) => x.bio != null) ? `<td>${r.bio != null ? f1(r.bio) : "—"}</td>` : ""}</tr>`).join("")}</table></div></details></div>`;
    }
    box.innerHTML = `<div class="filters"><div class="seg" style="flex:1">${Object.entries(R).map(([k, [l]]) => `<button data-wr="${k}" class="${k === wRange ? "on" : ""}">${l}</button>`).join("")}</div><button class="sm" id="wcsv" style="flex:0 0 auto">⬇️ إكسل</button></div>
      <div class="card"><div class="stats"><div><b>${rows.length}</b><span>أوردر اتطبع</span></div><div><b>${f1(avg(tk))} د</b><span>متوسط الانتظار</span></div><div><b>${f1(med(tk))} د</b><span>الوسيط</span></div><div><b style="color:${col(pct(late.length, tk.length))}">${pct(late.length, tk.length)}%</b><span>اتأخر +${PRINT_LATE} د (${late.length})</span></div><div><b>${tk.length ? f1(Math.max(...tk.map((r) => r.w))) : 0} د</b><span>أطول انتظار</span></div><div><b>${rows.filter((r) => r.st === "lost").length}</b><span>محدش أخده / اتلغى</span></div><div><b>${ords.length ? pct(ords.length - noP, ords.length) : "—"}%</b><span>التزام "طبعت أوردر"</span></div><div><b>${rows.filter((r) => r.st === "waiting").length}</b><span>مستني دلوقتي</span></div></div></div>
      ${ins.length ? `<div class="card" style="border:2px solid var(--orange)"><h3>💡 الخلاصة</h3>${ins.map((x) => `<p style="margin:6px 0">${x}</p>`).join("")}</div>` : tk.length ? "" : '<div class="card"><p class="muted" style="text-align:center">مفيش داتا في الفترة دي — التقرير بيتبني من زرار "🖨️ طبعت أوردر" عند الدكاترة.</p></div>'}
      ${BR === "الكل" && brs.length > 1 ? tbl("🏪 مقارنة الفروع", brs, "الفرع") : ""}
      ${tbl("🕐 حسب الساعة", hours, "الساعة")}
      ${staff.length ? `<div class="card"><h3>👥 عدد المناديب المطلوب في كل ساعة</h3><p class="muted">محسوب من متوسط الأوردرات في الساعة × وقت المشوار الفعلي (~${Math.round(busy)} د للأوردر) + 25% احتياطي.</p><div class="tblwrap"><table><tr><th>الساعة</th><th>أوردر/ساعة</th><th>المطلوب</th><th>كانوا موجودين</th><th>التأخير</th></tr>${staff.map((x) => {
      const p = pct(x.late, x.n), short = x.have != null && x.have < x.need;
      return `<tr><td><b>${esc(x.lab)}</b></td><td>${f1(x.load)}</td><td><b>${x.need}</b></td><td style="${short ? "color:var(--bad);font-weight:800" : ""}">${x.have == null ? "—" : f1(x.have)}${short ? " ⬇️" : ""}</td><td style="color:${col(p)}">${p}%</td></tr>`;
    }).join("")}</table></div></div>` : ""}
      ${dl.length ? `<div class="card"><h3>🚚 وقت التوصيل الكامل للعميل (من الطباعة لحد التسليم)</h3><div class="stats"><div><b>${f1(dAvg)} د</b><span>المتوسط</span></div><div><b style="color:${col(pct(dOver.length, dl.length))}">${pct(dOver.length, dl.length)}%</b><span>عدّى ${PROMISE} د (${dOver.length})</span></div><div><b>${f1(Math.max(...dl.map((r) => r.dt)))} د</b><span>أطول توصيل</span></div><div><b>${dl.length}</b><span>أوردر</span></div></div>
        <div class="tblwrap" style="margin-top:8px"><table><tr><th>المنطقة</th><th>أوردرات</th><th>متوسط التوصيل</th><th>عدّى ${PROMISE} د</th></tr>${byZone.map((x) => `<tr><td><b>${esc(x.z)}</b></td><td>${x.n}</td><td style="color:${x.avg > PROMISE ? "var(--bad)" : ""}">${f1(x.avg)} د</td><td>${x.over}</td></tr>`).join("")}</table></div></div>` : ""}
      ${tbl("🧭 السبب: كان فيه مندوب في الصيدلية؟", cause.filter((x) => x.n), "وقت الطباعة")}
      ${tbl("📅 حسب اليوم", days, "اليوم")}
      ${tbl("🛵 مين استلم (متوسط انتظار الأوردرات اللي أخدها)", byRider, "المندوب")}
      ${idleHTML()}
      ${(() => {
      const rt = tracks.filter((t) => t.rating);
      if (!rt.length) return "";
      const g = {};
      rt.forEach((t) => {
        var _a2, _b2;
        const r = g[_b2 = t.uid] || (g[_b2] = { name: ((_a2 = users.find((u) => u.id === t.uid)) == null ? void 0 : _a2.name) || t.rider, n: 0, sum: 0, low: 0 });
        r.n++;
        r.sum += t.rating;
        if (t.rating <= 3) r.low++;
      });
      const avgAll = rt.reduce((x, t) => x + t.rating, 0) / rt.length, delivered = tracks.filter((t) => t.status === "done").length;
      return `<div class="card"><h3>⭐ تقييم العملا للتوصيل</h3><div class="stats"><div><b>${f1(avgAll)} ⭐</b><span>المتوسط</span></div><div><b>${rt.length}</b><span>تقييم</span></div><div><b>${pct(rt.length, delivered)}%</b><span>من العملا قيّموا</span></div><div><b style="color:${rt.filter((t) => t.rating <= 3).length ? "var(--bad)" : ""}">${rt.filter((t) => t.rating <= 3).length}</b><span>تقييم 3 أو أقل</span></div></div>
          <div class="tblwrap" style="margin-top:8px"><table><tr><th>المندوب</th><th>تقييمات</th><th>المتوسط</th><th>3 أو أقل</th></tr>${Object.values(g).sort((x, y) => x.sum / x.n - y.sum / y.n).map((r) => `<tr><td><b>${esc(r.name)}</b></td><td>${r.n}</td><td style="color:${r.sum / r.n < 4 ? "var(--bad)" : "var(--ok)"};font-weight:800">${f1(r.sum / r.n)} ⭐</td><td>${r.low}</td></tr>`).join("")}</table></div>
          ${rt.filter((t) => t.ratingNote || t.rating <= 3).length ? `<details style="margin-top:8px"><summary class="muted">آراء العملا</summary>${rt.filter((t) => t.ratingNote || t.rating <= 3).sort((x, y) => x.rating - y.rating).slice(0, 60).map((t) => {
        var _a2;
        return `<div class="muted" style="border-top:1px solid var(--line);padding:4px 0">${"⭐".repeat(t.rating)} · ${esc(((_a2 = users.find((u) => u.id === t.uid)) == null ? void 0 : _a2.name) || t.rider)} · ${esc(t.zone)} · ${t.day}${t.ratingNote ? " — «" + esc(t.ratingNote) + "»" : ""}${t.phone ? ` · ${telLink(t.phone)}` : ""}</div>`;
      }).join("")}</details>` : ""}</div>`;
    })()}
      ${(() => {
      if (!vios.length) return "";
      const g = {};
      vios.forEach((v) => {
        var _a2;
        const r = g[_a2 = v.uid] || (g[_a2] = { name: v.name, gps: 0, gpsMin: 0, stop: 0, stopMin: 0, noRep: 0, dep: 0, trip: 0, tripMin: 0, away: 0 });
        if (v.type === "tripLate") {
          r.trip++;
          r.tripMin += +v.dur || 0;
        } else if (v.type === "away") r.away++;
        else if (v.type === "dep") r.dep++;
        else if (v.type === "gps") {
          r.gps++;
          r.gpsMin += +v.dur || 0;
        } else {
          r.stop++;
          r.stopMin += +v.dur || 0;
          if (v.noReply && !v.reply) r.noRep++;
        }
      });
      const rowsV = Object.values(g).sort((x, y) => y.gpsMin + y.stopMin - (x.gpsMin + x.stopMin));
      return `<div class="card" style="border:2px solid #e5a3a3"><h3>🚦 انضباط المناديب</h3><div class="tblwrap"><table><tr><th>المندوب</th><th>📍 قفل لوكيشن</th><th>دقايق</th><th>🛑 وقفات</th><th>دقايق</th><th>ما ردّش</th><th>⏰ اتأخر في الخروج</th><th>🚨 طلعات متأخرة +10</th><th>🚨 بره من غير أوردرات</th></tr>${rowsV.map((r) => `<tr><td><b>${esc(r.name)}</b></td><td>${r.gps}</td><td>${r.gpsMin}</td><td>${r.stop}</td><td>${r.stopMin}</td><td style="${r.noRep ? "color:var(--bad);font-weight:800" : ""}">${r.noRep}</td><td>${r.dep}</td><td>${r.trip ? `<b style="color:var(--bad)">${r.trip}</b> (${r.tripMin} د)` : 0}</td><td style="${r.away ? "color:var(--bad);font-weight:800" : ""}">${r.away}</td></tr>`).join("")}</table></div>
          <details style="margin-top:8px"><summary class="muted">تفاصيل الوقفات والردود</summary><div class="tblwrap"><table><tr><th>اليوم</th><th>الوقت</th><th>المندوب</th><th>النوع</th><th>المدة</th><th>الرد</th><th></th></tr>${vios.sort((x, y) => y.start - x.start).slice(0, 150).map((v) => `<tr><td>${v.day}</td><td>${fmtT(v.start)}</td><td>${esc(v.name)}</td><td>${v.type === "gps" ? "📍 لوكيشن" : v.type === "dep" ? "⏰ خروج متأخر" : "🛑 وقفة (" + esc(v.phase || "") + ")"}</td><td>${v.dur || "—"} د</td><td>${v.type === "dep" ? `${v.orders || ""} أوردر` : v.type === "gps" ? v.src === "server" ? "التطبيق مقفول" : "—" : v.reply ? esc(v.reply) : v.noReply ? '<b class="late">ما ردّش</b>' : "—"}</td><td>${v.lat ? `<a href="https://www.google.com/maps?q=${v.lat},${v.lng}" target="_blank">📍</a>` : ""}</td></tr>`).join("")}</table></div></details></div>`;
    })()}
      ${late.length ? `<div class="card"><h3>🔴 الأوردرات المتأخرة (${late.length})</h3><div class="tblwrap"><table><tr><th>اليوم</th><th>اتطبع</th><th>استنى</th><th>استلمه</th><th>المنطقة</th><th>فرع</th><th>مناديب في الصيدلية</th></tr>${late.sort((x, y) => y.w - x.w).slice(0, 100).map((r) => `<tr><td>${r.day}</td><td>${fmtT(r.ts)}</td><td><b class="late">${Math.round(r.w)} د</b></td><td>${esc(r.rider)}</td><td>${esc(r.zone)}</td><td>${esc(r.branch)}</td><td>${r.ready == null ? "—" : r.ready}</td></tr>`).join("")}</table></div></div>` : ""}`;
    $$("[data-wr]", box).forEach((x) => x.onclick = () => {
      wRange = x.dataset.wr;
      box.innerHTML = '<p class="muted" style="text-align:center">جاري التحميل…</p>';
      drawWaitReport();
    });
    $("#wcsv").onclick = () => {
      const head = ["اليوم", "وقت الطباعة", "الفرع", "طبعه", "الحالة", "استلمه", "وقت التصوير", "الانتظار (د)", "متأخر", "المنطقة", "مناديب في الشيفت", "مناديب في الصيدلية"];
      const lines = rows.map((r) => {
        var _a2, _b2;
        return [r.day, fmtT(r.ts), r.branch, r.by || "", { taken: "اتاخد", waiting: "مستني", lost: "محدش أخده" }[r.st], r.rider, r.takenAt ? fmtT(r.takenAt) : "", r.w == null ? "" : Math.round(r.w), r.late ? "أيوه" : "", r.zone, (_a2 = r.onShift) != null ? _a2 : "", (_b2 = r.ready) != null ? _b2 : ""];
      });
      const csv = "\uFEFF" + [head, ...lines].map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
      const el = document.createElement("a");
      el.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      el.download = `انتظار_الأوردرات_${a}_${b}.csv`;
      el.click();
    };
  }
  let custC = null, custF = "all", custQ = "", custS = "late", cmpC = null, cmpQ = "";
  let dsDay = workDay(), dsN = "1";
  function drawNoDs(l) {
    const box = $("#dsBox");
    if (!box) return;
    l.forEach((o) => ACC_O.set(o.id, o));
    const no = l.filter((o) => o.delSvc === "no").sort((a, b) => b.tOut - a.tOut), yes = l.filter((o) => o.delSvc === "yes"), unk = l.filter((o) => o.delSvc !== "yes" && o.delSvc !== "no");
    const by = {};
    no.forEach((o) => {
      var _a2;
      return (by[_a2 = o.name || "—"] || (by[_a2] = [])).push(o);
    });
    const row = (o) => `<tr><td><img data-ph-id="${o.id}" data-acrc="${o.id}" class="acth" alt=""></td><td>${fmtD(o.tOut)} ${fmtT(o.tOut)}</td><td><b>${money(o.amount)}</b></td><td>${esc(o.zone)}</td><td>${esc(o.branch || "")}</td></tr>`;
    box.innerHTML = `<div class="card"><div class="stats" style="grid-template-columns:repeat(4,1fr)"><div><b>${l.length}</b><span>ريسيت</span></div><div><b style="color:var(--bad)">${no.length}</b><span>من غير خدمة توصيل</span></div><div><b>${yes.length}</b><span>فيه خدمة توصيل</span></div><div><b>${unk.length}</b><span>مش واضح</span></div></div>
      ${unk.length ? `<p class="muted" style="margin-top:6px">⚠️ ${unk.length} ريسيت ما قدرناش نتأكد منه (صورة مش واضحة) — <a href="#" id="dsUnk">اعرضهم</a></p>` : ""}</div>
      ${no.length ? `<div class="card"><h3>🛵 حسب المندوب</h3><div class="tblwrap"><table><tr><th>المندوب</th><th>عدد</th><th>إجمالي الفواتير</th></tr>${Object.entries(by).sort((a, b) => b[1].length - a[1].length).map(([n, a]) => `<tr><td>${esc(n)}</td><td><b>${a.length}</b></td><td>${money(sumOf(a, "amount"))}</td></tr>`).join("")}</table></div></div>
      ${Object.entries(by).sort((a, b) => b[1].length - a[1].length).map(([n, a]) => `<div class="card"><h3>${esc(n)} (${a.length})</h3><p class="muted">دوس على الصورة تكبّرها وتتأكد</p><div class="tblwrap"><table><tr><th></th><th>الوقت</th><th>المبلغ</th><th>المنطقة</th><th>الفرع</th></tr>${a.map(row).join("")}</table></div></div>`).join("")}` : '<div class="card"><p class="muted" style="text-align:center">✅ مفيش أوردرات من غير خدمة توصيل (من اللي اتقرا)</p></div>'}`;
    fillThumbs(box);
    const ul = $("#dsUnk");
    if (ul) ul.onclick = (e) => {
      e.preventDefault();
      const m = modal(`<h3>ريسيتات مش واضحة (${unk.length})</h3><p class="muted">دوس على الصورة تكبّرها</p><div class="tblwrap"><table>${unk.map((o) => `<tr><td><img data-ph-id="${o.id}" data-acrc="${o.id}" class="acth" alt=""></td><td>${esc(o.name)}</td><td>${fmtT(o.tOut)}</td><td>${money(o.amount)}</td><td>${esc(o.zone)}</td></tr>`).join("")}</table></div>`);
      fillThumbs(m);
    };
  }
  let snDay = workDay(), snN = "1", snCtx = { lAll: [], shL: [] };
  function snWhere(o) {
    const { lAll, shL } = snCtx, t = o.prT, br = o.branch || "فيصل";
    const outOf = (uid) => {
      const l = lAll.filter((x) => x.uid === uid && x.tDep && x.tDep <= t && (x.tRet || x.tDel || x.tDep + 36e5) > t && x.id !== o.id);
      return l.length ? Math.max(...l.map((x) => x.tRet || x.tDel || 0)) : 0;
    };
    const onSh = (uid) => shL.some((x) => x.uid === uid && x.start <= t && (x.end || Date.now()) >= t);
    const back = outOf(o.uid), st = back ? "out" : onSh(o.uid) ? "free" : "off";
    const free = [...new Map(shL.filter((x) => (x.branch || "فيصل") === br && x.uid !== o.uid && x.start <= t && (x.end || Date.now()) >= t).map((x) => [x.uid, x.name])).entries()].filter(([u]) => !outOf(u)).map(([, n]) => n);
    const after = back ? Math.round((o.tOut - back) / 6e4) : 0;
    return { st, back, free, after, fault: st === "free" || st === "out" && after > 10 };
  }
  function drawSnap(l) {
    const box = $("#snBox");
    if (!box) return;
    l.forEach((o) => ACC_O.set(o.id, o));
    const ok = l.filter((o) => o.prT > 0).map((o) => ({ ...o, dl: Math.max(0, Math.round((o.tOut - o.prT) / 6e4)) })), no = l.filter((o) => !(o.prT > 0));
    const B4 = [[10, 15], [15, 20], [20, 30], [30, 1e9]], cnt = (a, b) => ok.filter((o) => o.dl > a && o.dl <= b).length, late = ok.filter((o) => o.dl > 10).sort((a, b) => b.dl - a.dl);
    const avg = ok.length ? Math.round(ok.reduce((s, o) => s + o.dl, 0) / ok.length) : 0;
    const by = {};
    ok.forEach((o) => {
      var _a2;
      const r = by[_a2 = o.uid] || (by[_a2] = { name: o.name, n: 0, s: 0, l10: 0, l20: 0, l30: 0 });
      r.n++;
      r.s += o.dl;
      if (o.dl > 10) r.l10++;
      if (o.dl > 20) r.l20++;
      if (o.dl > 30) r.l30++;
    });
    const hr = {};
    ok.forEach((o) => {
      const h = new Date(o.prT).getHours(), r = hr[h] || (hr[h] = { n: 0, l: 0, s: 0 });
      r.n++;
      r.s += o.dl;
      if (o.dl > 10) r.l++;
    });
    const hn = (h) => `${h % 12 || 12}${h < 12 ? "ص" : "م"}`;
    box.innerHTML = `<div class="card"><div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(90px,1fr))"><div><b>${l.length}</b><span>ريسيت</span></div><div><b>${ok.length}</b><span>اتقرا وقتها</span></div><div><b>${avg} د</b><span>متوسط التأخير</span></div>${B4.map(([a, b]) => `<div><b style="${a >= 20 ? "color:var(--bad)" : ""}">${cnt(a, b)}</b><span>${b > 1e8 ? `أكتر من ${a} د` : `${a}–${b} د`}</span></div>`).join("")}</div>
      ${no.length ? `<p class="muted" style="margin-top:6px">⚠️ ${no.length} ريسيت ما قدرناش نقرا الساعة فيه (صورة مش واضحة أو الساعة مش باينة) — <a href="#" id="snNo">اعرضهم</a></p>` : ""}</div>
      ${late.length ? (() => {
      const W = late.map(snWhere), fr = W.filter((w) => w.fault).length, nob = W.filter((w) => !w.fault && !w.free.length).length, oth = W.filter((w) => !w.fault && w.free.length).length;
      return `<div class="card"><h3>🔎 سبب التأخير (${late.length} أوردر متأخر)</h3><div class="stats" style="grid-template-columns:repeat(3,1fr)"><div><b style="color:var(--bad)">${fr}</b><span>على المندوب (كان فاضي، أو رجع واتأخر يصوّر أكتر من 10 د)</span></div><div><b>${oth}</b><span>المندوب بره، بس كان في مندوب تاني فاضي — توزيع</span></div><div><b>${nob}</b><span>مفيش ولا مندوب فاضي — ناقصنا مندوب</span></div></div></div>`;
    })() : ""}
      <div class="card"><h3>🛵 حسب المندوب</h3><div class="tblwrap"><table><tr><th>المندوب</th><th>ريسيتات</th><th>متوسط التأخير</th><th>أكتر من 10</th><th>أكتر من 20</th><th>أكتر من 30</th></tr>${Object.values(by).sort((a, b) => b.s / b.n - a.s / a.n).map((r) => `<tr><td>${esc(r.name)}</td><td>${r.n}</td><td><b>${Math.round(r.s / r.n)} د</b></td><td>${r.l10}</td><td>${r.l20}</td><td style="${r.l30 ? "color:var(--bad);font-weight:700" : ""}">${r.l30}</td></tr>`).join("")}</table></div></div>
      <div class="card"><h3>🕐 حسب ساعة الطباعة</h3><div class="tblwrap"><table><tr><th>الساعة</th><th>ريسيتات</th><th>متوسط التأخير</th><th>اتأخر أكتر من 10</th></tr>${Object.keys(hr).map(Number).sort((a, b) => (a + 19) % 24 - (b + 19) % 24).map((h) => `<tr><td>${hn(h)}</td><td>${hr[h].n}</td><td>${Math.round(hr[h].s / hr[h].n)} د</td><td>${hr[h].l}</td></tr>`).join("")}</table></div></div>
      <div class="card"><h3>🚨 الأوردرات المتأخرة أكتر من 10 دقايق (${late.length})</h3><div class="tblwrap"><table><tr><th></th><th>المندوب</th><th>اتطبع</th><th>اتصوّر</th><th>التأخير</th><th>المندوب كان فين ساعة الطباعة</th><th>المنطقة</th><th>المبلغ</th><th>الفرع</th></tr>${late.map((o) => {
      const w = snWhere(o);
      return `<tr style="${o.dl > 30 ? "background:#fde8e8" : o.dl > 20 ? "background:#fff4e5" : ""}"><td><img data-ph-id="${o.id}" data-acrc="${o.id}" class="acth" alt=""></td><td>${esc(o.name)}</td><td>${fmtD(o.prT)} ${fmtT(o.prT)}</td><td>${fmtT(o.tOut)}</td><td><b>${o.dl} د</b></td><td style="font-size:12.5px">${w.st === "out" ? `🛵 بره في طلعة${w.back ? ` (رجع ${fmtT(w.back)})` : ""}${w.after > 10 ? `<div><b style="color:var(--bad)">🔴 رجع وصوّر بعدها بـ ${w.after} د</b></div>` : ""}` : w.st === "free" ? '<b style="color:var(--bad)">🏥 كان فاضي</b>' : "⏸️ مكانش في شيفت"}${w.free.length ? `<div class="muted">فاضي ساعتها: ${esc(w.free.join("، "))}</div>` : w.st !== "free" ? '<div class="muted">مفيش حد فاضي</div>' : ""}</td><td>${esc(o.zone)}</td><td>${money(o.amount)}</td><td>${esc(o.branch || "")}</td></tr>`;
    }).join("")}</table></div>
      <button class="sm" id="snCsv" style="margin-top:8px">⬇️ تصدير Excel</button></div>`;
    fillThumbs(box);
    const nl = $("#snNo");
    if (nl) nl.onclick = (e) => {
      e.preventDefault();
      const m = modal(`<h3>ريسيتات ما اتقراش وقتها (${no.length})</h3><p class="muted">دوس على الصورة تكبّرها</p><div class="tblwrap"><table>${no.map((o) => `<tr><td><img data-ph-id="${o.id}" data-acrc="${o.id}" class="acth" alt=""></td><td>${esc(o.name)}</td><td>${fmtT(o.tOut)}</td><td>${esc(o.zone)}</td><td>${money(o.amount)}</td></tr>`).join("")}</table></div>`);
      fillThumbs(m);
    };
    $("#snCsv").onclick = () => {
      const rows = [["المندوب", "الفرع", "المنطقة", "المبلغ", "اتطبع", "اتصوّر", "التأخير (دقيقة)", "المندوب كان فين", "مناديب فاضيين ساعتها"]];
      ok.sort((a2, b) => b.dl - a2.dl).forEach((o) => {
        const w = snWhere(o);
        rows.push([o.name, o.branch || "", o.zone, o.amount, `${fmtD(o.prT)} ${fmtT(o.prT)}`, `${fmtD(o.tOut)} ${fmtT(o.tOut)}`, o.dl, { out: "بره في طلعة", free: "فاضي في الصيدلية", off: "مش في شيفت" }[w.st], w.free.join("، ")]);
      });
      const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = `تأخير_التصوير_${snDay}.csv`;
      a.click();
    };
  }
  function drawCmp() {
    const box = $("#cmpBox");
    if (!box || !cmpC) return;
    const all = cmpC.filter((o) => inBr(o) && !o.voided && o.status !== "canceled"), LG = computeLegs(all);
    const d = all.filter((o) => {
      var _a2;
      return o.phone && o.tDel && ((_a2 = LG[o.id]) == null ? void 0 : _a2.del) >= 1 && !NO_GEO_ZONES.includes(o.zone);
    }).map((o) => ({ ...o, leg: LG[o.id].del }));
    const byP = {};
    d.forEach((o) => {
      var _a2;
      return (byP[_a2 = o.phone] || (byP[_a2] = [])).push(o);
    });
    const shared = Object.entries(byP).filter(([, l]) => new Set(l.map((o) => o.uid)).size >= 2);
    const R = {};
    shared.forEach(([ph, l]) => {
      const byR = {};
      l.forEach((o) => {
        var _a2;
        return (byR[_a2 = o.uid] || (byR[_a2] = { name: o.name, legs: [] })).legs.push(o.leg);
      });
      const avgs = Object.entries(byR).map(([u, r]) => [u, r.name, r.legs.reduce((a, b) => a + b, 0) / r.legs.length]);
      const best = Math.min(...avgs.map((a) => a[2]));
      avgs.forEach(([u, n, a]) => {
        const others = avgs.filter((x) => x[0] !== u), oa = others.reduce((x, y) => x + y[2], 0) / others.length;
        const r = R[u] || (R[u] = { name: n, cust: 0, mine: 0, oth: 0, wins: 0 });
        r.cust++;
        r.mine += a;
        r.oth += oa;
        if (a === best) r.wins++;
      });
    });
    const rows = Object.values(R).map((r) => ({ ...r, mine: r.mine / r.cust, oth: r.oth / r.cust })).sort((a, b) => a.mine - a.oth - (b.mine - b.oth));
    const hr = (t) => new Date(t).getHours(), hl = (h) => `${(h + 11) % 12 + 1}${h < 12 ? "ص" : "م"}`;
    const onWay = {};
    all.filter((o) => o.phone && o.tDep && !o.tDel && o.status === "out").forEach((o) => {
      var _a2;
      return (onWay[_a2 = o.phone] || (onWay[_a2] = [])).push(o);
    });
    const lastT = ([ph, l]) => Math.max(...l.map((o) => o.tDep || o.tOut), ...(onWay[ph] || []).map((o) => o.tDep || o.tOut));
    const list = Object.entries(byP).filter(([ph, l]) => new Set([...l, ...onWay[ph] || []].map((o) => o.uid)).size >= 2 && l.length).filter(([ph]) => !cmpQ || ph.includes(cmpQ)).sort((a, b) => !!onWay[b[0]] - !!onWay[a[0]] || lastT(b) - lastT(a));
    box.innerHTML = `<div class="card"><h3>⚡ مين أسرع لنفس العميل (آخر 90 يوم)</h3><p class="muted" style="font-size:13px">بنقارن مشوار التسليم (من الخروج أو من آخر تسليم في نفس الطلعة لحد ما سلّم) لعملا وصّلهم أكتر من مندوب. الفرق بالسالب = أسرع من زمايله على نفس العملا.</p>
      ${rows.length ? `<div class="tblwrap"><table><tr><th>المندوب</th><th>عملا مشتركين</th><th>متوسطه</th><th>متوسط زمايله لنفس العملا</th><th>الفرق</th><th>كان الأسرع في</th></tr>${rows.map((r) => {
      const df = r.mine - r.oth;
      return `<tr><td><b>${esc(r.name)}</b></td><td>${r.cust}</td><td>${Math.round(r.mine)} د</td><td>${Math.round(r.oth)} د</td><td style="color:${df <= 0 ? "var(--ok)" : "var(--bad)"}"><b>${df > 0 ? "+" : ""}${Math.round(df)} د</b></td><td>${r.wins} عميل (${Math.round(r.wins / r.cust * 100)}%)</td></tr>`;
    }).join("")}</table></div>` : '<p class="muted">لسه مفيش عملا وصّلهم أكتر من مندوب</p>'}</div>
      <div class="filters"><input id="cmpQ" inputmode="tel" placeholder="🔍 رقم الموبايل" value="${esc(cmpQ)}"></div>
      ${list.slice(0, 150).map(([ph, l]) => {
      const mn = Math.min(...l.map((o) => o.leg)), ow = onWay[ph] || [], lt = lastT([ph, l]), fresh = Date.now() - lt < 3 * 36e5;
      return `<div class="card" style="${fresh ? "border:2px solid var(--orange)" : ""}">${fresh ? `<div style="font-size:12px;color:#a35200;font-weight:800">🆕 آخر أوردر ${ago(lt)}</div>` : ""}<b>📞 <a href="https://api.whatsapp.com/send?phone=${waNum(ph)}" target="_blank" rel="noopener" dir="ltr" style="color:#128c4a">${ph}</a></b> <span class="muted">· ${esc(l[l.length - 1].zone)} · ${l.length} أوردر</span>
        <div class="tblwrap"><table><tr><th>المندوب</th><th>اليوم</th><th>خرج الساعة</th><th>سلّم الساعة</th><th>المشوار</th><th>المنطقة</th></tr>${ow.map((o) => `<tr style="background:#fff4e5"><td>🛵 <b>${esc(o.name)}</b></td><td>${fmtD(o.tOut)}</td><td>${fmtT(o.tDep)} <small class="muted">(${hl(hr(o.tDep))})</small></td><td colspan="2"><b style="color:#a35200">في الطريق دلوقتي · خرج ${ago(o.tDep)}</b> <small class="muted">(أسرع مشوار قبل كده ${Math.round(mn)} د)</small></td><td>${esc(o.zone)}</td></tr>`).join("")}${l.sort((a, b) => a.leg - b.leg).map((o) => `<tr style="${o.leg === mn ? "background:#e8f6ec" : ""}"><td>${o.leg === mn ? "⚡ " : ""}<b>${esc(o.name)}</b></td><td>${fmtD(o.tOut)}</td><td>${fmtT(o.tDep || o.tOut)} <small class="muted">(${hl(hr(o.tDep || o.tOut))})</small></td><td>${fmtT(o.tDel)}</td><td><b>${o.leg} د</b></td><td>${esc(o.zone)}</td></tr>`).join("")}</table></div></div>`;
    }).join("")}
      ${list.length > 150 ? `<p class="muted">ظاهر أول 150 عميل من ${list.length}</p>` : ""}`;
    $("#cmpQ").oninput = (e) => {
      cmpQ = toEn(e.target.value).replace(/\D/g, "");
      const p = e.target.selectionStart;
      drawCmp();
      const q = $("#cmpQ");
      q.focus();
      try {
        q.setSelectionRange(p, p);
      } catch (e2) {
      }
    };
  }
  function drawCust() {
    const box = $("#custBox");
    if (!box || !custC) return;
    const now = Date.now(), D = 864e5;
    const g = {};
    custC.filter((o) => inBr(o) && o.phone && !o.voided && o.status !== "canceled").forEach((o) => {
      var _a2;
      return (g[_a2 = o.phone] || (g[_a2] = [])).push(o);
    });
    const rows = Object.entries(g).map(([ph, l2]) => {
      var _a2;
      l2.sort((a, b) => a.tOut - b.tOut);
      const days = [...new Set(l2.map((o) => workDayOf(o.tOut)))], n = days.length;
      const first = l2[0].tOut, last = l2[l2.length - 1].tOut, gap = n > 1 ? (last - first) / D / (n - 1) : null, since = (now - last) / D, tot = l2.reduce((x, o) => x + (+o.amount || 0) - (+o.ret || 0), 0);
      const zc = {};
      l2.forEach((o) => zc[o.zone] = (zc[o.zone] || 0) + 1);
      const zone = ((_a2 = Object.entries(zc).sort((a, b) => b[1] - a[1])[0]) == null ? void 0 : _a2[0]) || "";
      const st = n === 1 ? since > 30 ? "gone1" : "new" : since > Math.max(gap * 1.5, gap + 7) ? "late" : since > gap ? "due" : "ok";
      return { ph, n, first, last, gap, since, tot, avg: tot / l2.length, zone, st, next: gap ? last + gap * D : null, br: l2[l2.length - 1].branch || "فيصل" };
    });
    const ST = { ok: ["🟢", "منتظم"], due: ["🟠", "قرب معاده"], late: ["🔴", "غايب عن معاده"], new: ["🔵", "جديد (مرة واحدة)"], gone1: ["⚪", "طلب مرة وما رجعش"] };
    const cnt = (k) => rows.filter((r) => r.st === k).length;
    let l = rows.filter((r) => (custF === "all" || r.st === custF) && (!custQ || r.ph.includes(custQ)));
    l.sort(custS === "late" ? (a, b) => ({ late: 0, due: 1, gone1: 2, new: 3, ok: 4 })[a.st] - { late: 0, due: 1, gone1: 2, new: 3, ok: 4 }[b.st] || b.tot - a.tot : custS === "tot" ? (a, b) => b.tot - a.tot : custS === "n" ? (a, b) => b.n - a.n : (a, b) => b.last - a.last);
    const dd = (x) => x < 1 ? "النهارده" : `من ${Math.floor(x)} يوم`;
    box.innerHTML = `<div class="card"><div class="stats"><div><b>${rows.length}</b><span>عميل (آخر 6 شهور)</span></div><div><b style="color:#2e9e5b">${cnt("ok")}</b><span>🟢 منتظم</span></div><div><b style="color:#c25e00">${cnt("due")}</b><span>🟠 قرب معاده</span></div><div><b style="color:#d64545">${cnt("late")}</b><span>🔴 غايب عن معاده</span></div><div><b>${cnt("new")}</b><span>🔵 جديد</span></div><div><b class="muted">${cnt("gone1")}</b><span>⚪ مرة وما رجعش</span></div></div>
      <p class="muted" style="font-size:12px;margin:6px 0 0">"بيطلب كل" = متوسط الأيام بين طلباته. "غايب عن معاده" = عدّى أكتر من مرة ونص من معاده (وأسبوع على الأقل). الأرقام من أوردرات الدليفري اللي في البرنامج بس، وهتبقى أدق كل ما الوقت يعدي.</p></div>
      <div class="filters"><select id="cuF">${[["all", "كل العملا"], ["late", "🔴 غايب عن معاده"], ["due", "🟠 قرب معاده"], ["ok", "🟢 منتظم"], ["new", "🔵 جديد"], ["gone1", "⚪ مرة وما رجعش"]].map(([k, t]) => `<option value="${k}" ${custF === k ? "selected" : ""}>${t}</option>`).join("")}</select>
        <select id="cuS">${[["late", "الأهم الأول (الغايبين)"], ["last", "آخر طلب"], ["tot", "الأكتر صرفًا"], ["n", "الأكتر طلبًا"]].map(([k, t]) => `<option value="${k}" ${custS === k ? "selected" : ""}>ترتيب: ${t}</option>`).join("")}</select>
        <input id="cuQ" inputmode="tel" placeholder="🔍 رقم الموبايل" value="${esc(custQ)}"><button class="navy" id="cuCsv" style="flex:0 0 auto">⬇️ Excel</button></div>
      <div class="tblwrap"><table><tr><th>الموبايل</th><th>الحالة</th><th>عدد طلبات العميل</th><th>آخر طلب</th><th>بيطلب كل</th><th>المفروض يطلب</th><th>إجمالي</th><th>متوسط الطلب</th><th>المنطقة</th></tr>
      ${l.slice(0, 400).map((r) => `<tr><td><a href="https://api.whatsapp.com/send?phone=${waNum(r.ph)}" target="_blank" rel="noopener" dir="ltr" style="color:#128c4a;font-weight:700">🟢${r.ph}</a> <span data-copy="${r.ph}" style="cursor:pointer">📋</span></td><td>${ST[r.st][0]} ${ST[r.st][1]}</td><td>${r.n}</td><td>${fmtD(r.last)}<br><small class="muted">${dd(r.since)}</small></td><td>${r.gap ? `${Math.max(1, Math.round(r.gap))} يوم` : "—"}</td><td>${r.next ? `${fmtD(r.next)}${r.next < now ? ` <small style="color:#d64545">(متأخر ${Math.round((now - r.next) / D)} يوم)</small>` : ""}` : "—"}</td><td>${money(Math.round(r.tot))}</td><td>${money(Math.round(r.avg))}</td><td>${esc(r.zone)}</td></tr>`).join("")}</table></div>${l.length > 400 ? `<p class="muted">ظاهر أول 400 من ${l.length} — استخدم الفلتر أو Excel</p>` : ""}`;
    $("#cuF").onchange = (e) => {
      custF = e.target.value;
      drawCust();
    };
    $("#cuS").onchange = (e) => {
      custS = e.target.value;
      drawCust();
    };
    $("#cuQ").oninput = (e) => {
      custQ = toEn(e.target.value).replace(/\D/g, "");
      const p = e.target.selectionStart;
      drawCust();
      const q = $("#cuQ");
      q.focus();
      try {
        q.setSelectionRange(p, p);
      } catch (e2) {
      }
    };
    $("#cuCsv").onclick = () => {
      const h = ["الموبايل", "الحالة", "عدد طلبات العميل", "أول طلب", "آخر طلب", "من كام يوم", "بيطلب كل (يوم)", "المفروض يطلب", "إجمالي", "متوسط الطلب", "المنطقة", "الفرع"];
      const csv = "\uFEFF" + [h, ...l.map((r) => [r.ph, ST[r.st][1], r.n, fmtD(r.first), fmtD(r.last), Math.floor(r.since), r.gap ? Math.round(r.gap) : "", r.next ? fmtD(r.next) : "", Math.round(r.tot), Math.round(r.avg), r.zone, r.br])].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = "عملا_الدليفري.csv";
      a.click();
    };
  }
  function drawReport(force) {
    var _a2, _b2;
    if (repView === "wait" && !force && built === "report" && $("#wrep")) return;
    built = "report";
    const segH = `<div class="seg" style="margin-bottom:10px"><button data-rv="rank" class="${repView === "rank" ? "on" : ""}">🏆 الترتيب والمرتب</button><button data-rv="wait" class="${repView === "wait" ? "on" : ""}">⏱️ تقرير الانتظار والتأخير</button><button data-rv="trip" class="${repView === "trip" ? "on" : ""}">🛵 تقييم الطلعات</button><button data-rv="att" class="${repView === "att" ? "on" : ""}">🕒 الحضور والانصراف</button><button data-rv="cust" class="${repView === "cust" ? "on" : ""}">👥 العملا</button><button data-rv="cmp" class="${repView === "cmp" ? "on" : ""}">⚡ مين أسرع لنفس العميل</button></div>`;
    const bindSeg = () => $$("[data-rv]").forEach((b) => b.onclick = () => {
      repView = b.dataset.rv;
      drawReport();
    });
    if (repView === "nods") {
      if ($("#dsBox")) return;
      $("#view").innerHTML = segH + `<div class="card"><h3>🚫 أوردرات من غير "خدمة توصيل" في الريسيت</h3><p class="muted">بنقرا الريسيت عربي وندوّر على سطر "خدمة التوصيل". شاشة الدكاترة بتقرا الجديد لوحدها في الخلفية، والزرار بيكمّل اللي لسه.</p>
      <div class="filters">${dayPickHTML("dsDay", dsDay)}<select id="dsN" style="flex:0 0 auto"><option value="1">اليوم ده بس</option><option value="3">آخر 3 أيام</option><option value="7">آخر 7 أيام</option><option value="15">آخر 15 يوم</option></select><button class="navy" id="dsGo" style="flex:0 0 auto">🔍 اعرض / اقرا الريسيتات</button><button class="sm" id="dsRe" style="flex:0 0 auto">↻ إعادة قراية اللي مش واضح</button></div></div><div id="dsBox"></div>`;
      bindSeg();
      $("#dsN").value = dsN;
      const go = async (re) => {
        dsDay = $("#dsDay").value || workDay();
        dsN = $("#dsN").value;
        const bx0 = $("#dsBox");
        if (bx0) bx0.innerHTML = '<p class="muted">بيحمّل الأوردرات…</p>';
        const t1 = +/* @__PURE__ */ new Date(dsDay + "T05:00") + 864e5, t0 = t1 - +dsN * 864e5;
        const l = (await B.query("orders", [["tOut", ">=", t0]]).catch(() => [])).filter((o) => o.tOut < t1 && inBr(o) && !o.voided);
        const todo = l.filter((o) => o.dsV !== DS_V || re && o.delSvc === "?");
        let k = 0;
        for (const o of todo) {
          k++;
          const bx = $("#dsBox");
          if (bx) bx.innerHTML = `<p class="muted">بيقرا الريسيت ${k} من ${todo.length}… (أول مرة بتاخد وقت — تقدر تتنقل في البرنامج والقراية مكمّلة)</p>`;
          const d = await readDelSvc(o).catch(() => "?");
          o.delSvc = d;
          o.dsV = DS_V;
          fire(B.set("orders", o.id, { delSvc: d, dsV: DS_V }, true));
        }
        drawNoDs(l);
      };
      if (!DS_ON) {
        $("#dsGo").disabled = $("#dsRe").disabled = true;
        $("#dsBox").innerHTML = '<div class="card"><p class="muted">⛔ القسم ده متوقف مؤقتاً: قراية الكلام العربي من صور الريسيت طلعت بطيئة جداً ومش دقيقة. بنجرّب طريقة تانية.</p></div>';
        return;
      }
      $("#dsGo").onclick = () => go(false);
      $("#dsRe").onclick = () => go(true);
      return;
    }
    if (repView === "snap") {
      if ($("#snBox")) return;
      $("#view").innerHTML = segH + `<div class="card"><h3>🧾⏱️ تأخير تصوير الريسيت عن الطباعة</h3><p class="muted">بنقرا الساعة المطبوعة على الريسيت ونقارنها بوقت ما المندوب صوّره. شاشة الدكاترة بتقرا الريسيتات الجديدة لوحدها في الخلفية طول اليوم، فالتقرير بيبقى جاهز — والزرار بيكمّل أي ريسيت لسه ما اتقراش.</p>
      <div class="filters">${dayPickHTML("snDay", snDay)}<select id="snN" style="flex:0 0 auto"><option value="1">اليوم ده بس</option><option value="3">آخر 3 أيام</option><option value="7">آخر 7 أيام</option></select><button class="navy" id="snGo" style="flex:0 0 auto">🔍 اقرا الريسيتات</button><button class="sm" id="snRe" style="flex:0 0 auto">↻ إعادة قراية اللي ما اتقراش</button></div></div><div id="snBox"></div>`;
      bindSeg();
      $("#snN").value = snN;
      const go = async (re) => {
        snDay = $("#snDay").value || workDay();
        snN = $("#snN").value;
        const box = $("#snBox");
        box.innerHTML = '<p class="muted">بيحمّل الأوردرات…</p>';
        const t1 = +/* @__PURE__ */ new Date(snDay + "T05:00") + 864e5, t0 = t1 - +snN * 864e5;
        const lAll = await B.query("orders", [["tOut", ">=", t0 - 6 * 36e5]]).catch(() => []), shL = await B.query("shifts", [["start", ">=", t0 - 16 * 36e5]]).catch(() => []);
        snCtx = { lAll, shL };
        let l = lAll.filter((o) => o.tOut >= t0 && o.tOut < t1 && inBr(o) && !(o.voided && !o.canceled));
        const todo = l.filter((o) => o.prV !== PR_V || o.prT == null || re && !o.prT);
        let k = 0, stop = false;
        for (const o of todo) {
          k++;
          const bx = $("#snBox");
          if (bx) bx.innerHTML = `<p class="muted">بيقرا الريسيت ${k} من ${todo.length}… (أول مرة بتاخد وقت — تقدر تتنقل في البرنامج والقراية مكمّلة)</p>`;
          const r = await readPrintTime(o).catch(() => ({ prT: 0, why: "err" }));
          o.prT = r.prT;
          o.prWhy = r.why || "";
          o.prV = PR_V;
          fire(B.set("orders", o.id, { prT: r.prT, invT: r.invT || 0, prWhy: r.why || "", prV: PR_V }, true));
        }
        drawSnap(l);
      };
      $("#snGo").onclick = () => go(false);
      $("#snRe").onclick = () => go(true);
      return;
    }
    if (repView === "cmp") {
      if (cmpC && Date.now() - (cmpC._t || 0) > 12e4 && !$("#cmpBox")) cmpC = null;
      if ($("#cmpBox") && cmpC) {
        if (((_a2 = document.activeElement) == null ? void 0 : _a2.id) !== "cmpQ") drawCmp();
        return;
      }
      $("#view").innerHTML = segH + '<div id="cmpBox"><p class="muted" style="text-align:center">بيحمّل أوردرات آخر 90 يوم…</p></div>';
      bindSeg();
      ordersSince(Date.now() - 90 * 864e5).then((l) => {
        cmpC = l;
        cmpC._t = Date.now();
        drawCmp();
      });
      return;
    }
    if (repView === "cust") {
      if ($("#custBox") && custC) {
        if (((_b2 = document.activeElement) == null ? void 0 : _b2.id) !== "cuQ") drawCust();
        return;
      }
      $("#view").innerHTML = segH + '<div id="custBox"><p class="muted" style="text-align:center">بيحمّل أوردرات آخر 6 شهور…</p></div>';
      bindSeg();
      ordersSince(Date.now() - 183 * 864e5).then((l) => {
        custC = l;
        drawCust();
      });
      return;
    }
    if (repView === "att") {
      const rid = users.filter((u) => u.role === "rider" && (BR === "الكل" || u.branch === BR)).map((u) => u.id), sl = shifts.filter((x) => rid.includes(x.uid));
      $("#view").innerHTML = segH + `<div class="filters">${periodSel()}<button class="navy" id="attCsv" style="flex:0 0 auto">⬇️ تصدير Excel</button></div>` + attendanceHTML(sl, true);
      bindSeg();
      bindPer();
      $$("[data-attedit]").forEach((b) => b.onclick = () => {
        const [uid, day] = b.dataset.attedit.split("|");
        attEdit(uid, day, sl.filter((x) => x.uid === uid && workDayOf(x.start) === day));
      });
      $("#attCsv").onclick = () => {
        const rows = [["المندوب", "اليوم", "التاريخ", "الحضور", "الانصراف", "الساعات", "عدد الشيفتات", "تفاصيل الشيفتات"]];
        attRows(sl).forEach((r) => rows.push([r.name, r.wd, r.day, fmtT(r.in), r.out ? fmtT(r.out) : "شغال", r1(r.h), r.n, r.segs.sort((a2, b) => a2[0] - b[0]).map(([a2, b]) => `${fmtT(a2)} - ${b ? fmtT(b) : "شغال"}`).join(" | ")]));
        const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
        a.download = `حضور_المناديب_${P}.csv`;
        a.click();
      };
      return;
    }
    if (repView === "trip") {
      $("#view").innerHTML = segH + `<div class="filters">${periodSel()}</div>` + tripsHTML(orders.filter(inBr));
      bindSeg();
      bindPer();
      return;
    }
    if (repView === "wait") {
      $("#view").innerHTML = segH + '<div id="wrep"><p class="muted" style="text-align:center">جاري التحميل…</p></div>';
      bindSeg();
      drawWaitReport();
      return;
    }
    setTimeout(() => {
      const v = $("#view");
      if (v && !v.querySelector("[data-rv]")) {
        v.insertAdjacentHTML("afterbegin", segH);
        bindSeg();
      }
    }, 0);
    if (BR === "الكل") {
      $("#view").innerHTML = `<div class="card" style="text-align:center"><h3>🏆 الترتيب والمرتب بيتحسبوا لكل فرع لوحده</h3><p class="muted">اختار الفرع</p><div class="row">${BRANCHES.map((b) => `<button class="primary" data-pbr="${b}">فرع ${b}</button>`).join("")}</div></div>`;
      $$("[data-pbr]").forEach((b) => b.onclick = () => {
        $("#brSel").value = b.dataset.pbr;
        $("#brSel").onchange({ target: $("#brSel") });
      });
      return;
    }
    const rep = computeReport(users.filter((u) => u.role !== "rider" || BR === "الكل" || u.branch === BR), orders.filter(inBr), shifts, adj, ratesFor(BR), bio, speedAdj(periodPrints.filter(inBr)), { P, br: BR });
    const totSal = rep.reduce((s, r) => s + r.salary, 0);
    const open = openShifts;
    setTimeout(() => $$("[data-ft]").forEach((b) => b.onclick = () => {
      const x = ftR == null ? void 0 : ftR.find((q) => q.uid === b.dataset.ft);
      if (!x) return;
      const mm = modal(ftTrips(x) + '<button class="big navy" id="ftPv" style="margin-top:10px">👁️ شاشته زي ما هيشوفها</button>');
      $("#ftPv", mm).onclick = () => {
        const now = Date.now(), t = x.tl[0];
        modal(`<h3>👁️ معاينة شاشة ${esc(x.name)}</h3>${t ? ftGo({ st: now - 15 * 6e4, due: now + 21 * 6e4, n: 2 }, now) + '<p class="muted" style="text-align:center;margin:4px 0 10px;font-size:12.5px">مثال لعداد الطلعة</p>' : ""}${ftBoard(ftR.map(ftPack), x.uid, ftSlim(x.tl))}`);
      };
    }), 0);
    const hdOn = BR === "الحدايق" && pay2On(P, BR) && ME.role === "admin";
    if (hdOn) setTimeout(() => $$("[data-hd]").forEach((b) => b.onclick = () => {
      const x = rep.find((q) => q.uid === b.dataset.hd);
      if (x) modal(hdOrders(x, orders.filter(inBr)) + board2(rep.filter((r) => r.hours > 0), x.uid, hdSlim(x, orders.filter(inBr))));
    }), 0);
    let ftR = null;
    if (BR === "فيصل" && P >= FT.from && ME.role === "admin") try {
      ftR = payF(rep, orders.filter(inBr), shifts, adj, periodPrints.filter(inBr));
    } catch (e) {
      console.warn("ft", e);
    }
    $("#view").innerHTML = `<div class="filters">${periodSel()}</div>${ftR ? ftCard(ftR) : ""}${hdOn ? hdCard(rep) : ""}
    <div class="card"><h3>الترتيب — ${periodLabel(P)}</h3><div class="tblwrap"><table>
      <tr><th>المركز</th><th>المندوب</th><th>أوردر</th><th>نقط</th><th>ساعات</th><th>نقطة/ساعة</th><th>⚠️ منطقة</th><th>⏰ تأخير</th><th>متوسط المشوار</th>${pay2On(P, BR) ? BR === "الحدايق" ? "<th>فلوس المناطق</th><th>متوسط الساعة</th>" : "<th>النقط + السرعة</th><th>الطلعة</th><th>سعر الساعة</th>" : "<th>سعر الساعة</th>"}<th>المرتب</th><th></th></tr>
      ${rep.map((r) => {
      var _a3;
      return `<tr><td><b>${(_a3 = r.rank) != null ? _a3 : "—"}</b></td><td>${esc(r.name)}</td><td>${r.orders}${r.voided ? ` <span class="pill r">${r.voided}-</span>` : ""}</td><td>${r.pts}</td>
      <td title="التطبيق ${r1(r.appH)} س / تعديلات ${r1(r.adjH)}">${r.hasBio ? `⏱ <b>${r1(r.hours)}</b>` : `<span class="muted">~${r1(r.hours)}</span>`}${r.adjH ? ` <span class="muted">(${r.adjH > 0 ? "+" : ""}${r1(r.adjH)})</span>` : ""}</td><td><b>${r2(r.score)}</b></td><td>${r.flags ? `<span class="pill o">${r.flags}</span>` : "—"}</td><td>${r.lateN ? `<span class="pill r">${r.lateN}× · ${r.lateMin} د</span>` : "—"}</td><td>${r.avgDel != null ? r.avgDel + " د" : "—"}</td>${r.v2 === "h" ? `<td>${money(r.zc)}${r.floorAdd ? ` <span class="muted">+${r.floorAdd} ضمان</span>` : ""}</td>` : r.v2 === "f" ? `<td>${r.low ? `<span class="muted">بره الترتيب</span>` : r.k1 ? `${r.p1} + ${r.p2} <span class="muted">(${r.k1}، ${r.k2})</span>` : "—"}</td><td><button class="sm" data-tl="${r.uid}">${gTxt(r.gain)}</button></td>` : ""}<td>${r.rate || "—"}</td><td><b>${r.salary.toLocaleString("en-US")}</b></td>
      <td><button class="sm" data-bio="${r.uid}">⏱ البصمة</button> <button class="sm" data-adj="${r.uid}">± ساعات</button></td></tr>`;
    }).join("")}
      <tr><td colspan="${pay2On(P, BR) ? BR === "الحدايق" ? 11 : 12 : 10}"><b>الإجمالي</b></td><td><b>${totSal.toLocaleString("en-US")}</b></td><td></td></tr></table></div>
      <p class="muted">⏱ = ساعات البصمة (المعتمدة في المرتب). ~ = ساعات التطبيق (تقريبي) — لحد ما تدخل البصمة. النقط = الأوردرات اللي اتسلّمت ومش ملغية. ${pay2On(P, BR) ? BR === "الحدايق" ? `المرتب = الساعات × ${PAY2.base} + فلوس المناطق (سعر في الميعاد أو بعد الميعاد)، ومتوسط الساعة مايقلش عن ${PAY2.floor} ج.` : `سعر الساعة = مركز النقط + مركز السرعة. اللي ساعاته أقل من ${PAY2.minH} في الفترة ${PAY2.low} ج ثابت (قبل آخر الفترة الحد بيتحسب بنسبة الأيام اللي عدت).` : `الترتيب بـ (النقط ÷ الساعات). المرتب = الساعات × سعر ساعة المركز. اللي بعد المركز ${(CFG.rates || []).length} بياخد آخر سعر.`}</p>
      <div class="row"><button class="primary" id="pub">📢 نشر الترتيب للمناديب</button><button class="navy" id="csv">⬇️ تصدير Excel (CSV)</button></div></div>
    ${pay2On(P, BR) ? "" : `<div class="card">`}${pay2On(P, BR) ? "" : arrBoard({ rows: rep }) || '<h3>⚡ منافسة سرعة الطلعة</h3><p class="muted">لسه مفيش طلعات كاملة (رايح وراجع) في الفترة دي</p>'}${pay2On(P, BR) ? "" : "</div>"}
    ${FAISAL === "old40" && BR === "فيصل" && P >= PAY2_FROM ? `<div class="card"><h3>🔒 سرعة الطلعات (ظاهرة لك إنت بس)</h3><div class="mini" style="gap:6px;flex-wrap:wrap">${rep.filter((r) => {
      var _a3;
      return (_a3 = r.tl) == null ? void 0 : _a3.length;
    }).sort((a, b) => {
      var _a3, _b3;
      return ((_a3 = b.gain) != null ? _a3 : -99) - ((_b3 = a.gain) != null ? _b3 : -99);
    }).map((r) => `<button class="sm" data-tl="${r.uid}">${esc(r.name)}: ${gTxt(r.gain)}</button>`).join("") || '<span class="muted">لسه مفيش طلعات</span>'}</div></div>` : ""}
    ${(() => {
      const ol = orders.filter(inBr), cl = ol.filter((o) => o.status === "canceled" || o.canceled), late = cl.filter((o) => canKind(o.canReason) === "late");
      const rr = rep.filter((r) => r.lateMin > 0).map((r) => ({ ...r, cost: Math.round(r.lateMin * (r.rate || 0) / 60) })).sort((a, b) => b.cost - a.cost || b.lateMin - a.lateMin);
      const tc = rr.reduce((x, r) => x + r.cost, 0), tm = rr.reduce((x, r) => x + r.lateMin, 0), lateV = sumOf(late, "amount");
      const byR = Object.entries(cl.reduce((g, o) => {
        const k = CAN_REASONS[canKind(o.canReason)] || canReasonTxt(o.canReason);
        (g[k] || (g[k] = [])).push(o);
        return g;
      }, {})).sort((a, b) => b[1].length - a[1].length);
      const far = ol.filter((o) => o.farDel && !o.voided);
      return `<div class="card"><h3>💸 المهدور من التأخير — ${periodLabel(P)}</h3>
        <div class="stats"><div><b style="color:var(--bad)">${tc.toLocaleString("en-US")} ج</b><span>تكلفة دقايق التأخير (بسعر ساعة كل مندوب)</span></div><div><b>${tm} د</b><span>دقايق تأخير</span></div><div><b style="color:var(--bad)">${late.length}</b><span>أوردر اتلغى عشان اتأخرنا</span></div><div><b style="color:var(--bad)">${money(lateV)} ج</b><span>قيمة الأوردرات دي</span></div></div>
        ${rr.length ? `<div class="tblwrap" style="margin-top:8px"><table><tr><th>المندوب</th><th>مرات التأخير</th><th>دقايق</th><th>سعر الساعة</th><th>التكلفة</th></tr>${rr.map((r) => `<tr><td>${esc(r.name)}</td><td>${r.lateN}</td><td>${r.lateMin}</td><td>${r.rate}</td><td><b>${r.cost.toLocaleString("en-US")} ج</b></td></tr>`).join("")}</table></div>` : '<p class="muted">مفيش تأخيرات في الفترة دي 👌</p>'}
        ${cl.length ? `<h4 style="margin:10px 0 4px">✖ الإلغاءات (${cl.length})</h4><div class="mini">${byR.map(([k, l]) => `<span class="pill">${esc(k)}: ${l.length} · ${money(sumOf(l, "amount"))} ج</span>`).join("")}</div>` : ""}
        ${far.length ? `<h4 style="margin:10px 0 4px">📍 اتسلّم بعيد عن مكان العميل (${far.length})</h4>${far.sort((a, b) => b.farDel - a.farDel).slice(0, 15).map((o) => `<div class="muted">${esc(o.name)} · ${esc(o.zone)} · ${fmtD(o.tOut)} ${fmtT(o.tDel || o.tOut)} — على بعد <b>${o.farDel} م</b></div>`).join("")}` : ""}
        <p class="muted" style="font-size:12px">التكلفة = دقايق التأخير × سعر ساعة المندوب في المرتب. التأخير = التسليم أو الرجوع أبطأ من الطبيعي للمنطقة + السماح.</p></div>`;
    })()}
    <div class="card"><h3>🔁 العميل اللي اتأخرنا عليه رجع تاني؟</h3><p class="muted">بيقارن العملا اللي أوردرهم اتأخر باللي وصلهم في وقته: مين طلب تاني في خلال 30 يوم (آخر 90 يوم).</p><div id="churnBox"><button class="navy" id="churnGo">احسب</button></div></div>
    ${open.length ? `<div class="card"><h3>شيفتات مفتوحة دلوقتي</h3>${open.map((s) => `<div class="order"><div class="info"><b>${esc(s.name)}</b><div class="muted">من ${fmtD(s.start)} ${fmtT(s.start)} — ${r1(shiftHours(s))} س</div></div><button class="sm" data-close="${s.id}">قفل الشيفت</button></div>`).join("")}</div>` : ""}
    <div class="card"><h3>تعديلات الساعات (${adj.length})</h3>${adj.sort((a, b) => b.ts - a.ts).map((a) => `<div class="order"><div class="info"><b>${esc(a.name)}</b> <span class="pill ${a.hours < 0 ? "r" : "g"}">${a.hours > 0 ? "+" : ""}${a.hours} س</span><div class="muted">${esc(a.reason)} · ${fmtD(a.ts)}</div></div><button class="sm" data-dadj="${a.id}">مسح</button></div>`).join("") || '<p class="muted">مفيش</p>'}</div>
    <div class="card"><h3>الشيفتات في الفترة (${shifts.length})</h3><div class="tblwrap"><table><tr><th>المندوب</th><th>اليوم</th><th>من</th><th>لـ</th><th>ساعات</th><th></th></tr>
      ${shifts.sort((a, b) => b.start - a.start).map((s) => `<tr><td>${esc(s.name)}</td><td>${fmtD(s.start)}</td><td>${fmtT(s.start)}</td><td>${s.end ? fmtT(s.end) : '<span class="pill g">شغال</span>'}</td><td>${r1(shiftHours(s))}</td><td><button class="sm" data-esh="${s.id}">تعديل</button></td></tr>`).join("")}</table></div></div>`;
    bindPer();
    $("#churnGo").onclick = async () => {
      $("#churnBox").innerHTML = '<p class="muted">بيحسب…</p>';
      const now = Date.now(), D = 864e5;
      const all = (await ordersSince(now - 90 * D)).filter((o) => inBr(o) && o.phone && !o.voided && o.tDel);
      const LG = computeLegs(all), byP = {};
      all.forEach((o) => {
        var _a3;
        return (byP[_a3 = o.phone] || (byP[_a3] = [])).push(o);
      });
      Object.values(byP).forEach((l) => l.sort((a, b) => a.tOut - b.tOut));
      const base = all.filter((o) => o.tOut < now - 30 * D), isL = (o) => {
        var _a3;
        return (((_a3 = LG[o.id]) == null ? void 0 : _a3.delLate) || 0) > 0 || (o.tDel - o.tOut) / 6e4 > 40;
      };
      const back = (o) => byP[o.phone].some((x) => x.tOut > o.tOut && x.tOut <= o.tOut + 30 * D);
      const L2 = base.filter(isL), N = base.filter((o) => !isL(o)), lr = L2.length ? L2.filter(back).length / L2.length : 0, nr = N.length ? N.filter(back).length / N.length : 0;
      const avg = all.length ? sumOf(all, "amount") / all.length : 0, lost = Math.max(0, (nr - lr) * L2.length);
      $("#churnBox").innerHTML = base.length < 40 ? `<p class="muted">لسه البيانات قليلة (${base.length} أوردر عدّى عليهم 30 يوم). النتيجة هتبقى دقيقة لما يبقى فيه شهر كامل شغل على الأقل.</p>` + (base.length ? "" : "") : `<div class="stats"><div><b>${Math.round(nr * 100)}%</b><span>رجعوا طلبوا (وصلهم في وقته) — ${N.length}</span></div><div><b style="color:var(--bad)">${Math.round(lr * 100)}%</b><span>رجعوا طلبوا (اتأخرنا عليهم) — ${L2.length}</span></div><div><b style="color:var(--bad)">~${Math.round(lost)}</b><span>عميل ممكن يكون ضاع بسبب التأخير</span></div><div><b style="color:var(--bad)">~${money(Math.round(lost * avg))} ج</b><span>قيمة أوردرات ضاعت (متوسط الأوردر ${money(Math.round(avg))} ج)</span></div></div>`;
    };
    if ($("#prGo")) $("#prGo").onclick = async () => {
      $("#prBox").innerHTML = '<p class="muted">بيحمّل…</p>';
      const t0 = Date.now() - 7 * 864e5;
      const [pl, ol, pr] = await Promise.all([B.query("printlog", [["ts", ">=", t0]]).catch(() => []), B.query("orders", [["tOut", ">=", t0]]).catch(() => []), B.query("prints", [["ts", ">=", t0]]).then((l) => l.filter((p) => !p.undone)).catch(() => [])]);
      const days = [.../* @__PURE__ */ new Set([...pl.map((p) => p.day || workDayOf(p.ts)), ...ol.map((o) => workDayOf(o.tOut))])].sort().reverse(), brs = BR === "الكل" ? BRANCHES : [BR];
      const miss = pr.filter((p) => p.auto && !p.taken && p.day !== workDay() && brs.includes(p.branch)).sort((a, b) => b.ts - a.ts);
      $("#prBox").innerHTML = !pl.length ? '<p class="muted">برنامج الطابعة لسه ما بعتش أي حاجة. أول ما يشتغل على جهاز الطابعة المقارنة هتظهر هنا.</p>' : `<div class="tblwrap"><table><tr><th>اليوم</th>${brs.map((b) => `<th>${b}: اتطبع</th><th>اتصوّر</th><th>الفرق</th>`).join("")}</tr>${days.map((d) => `<tr><td>${d}</td>${brs.map((b) => {
        const a = pl.filter((p) => (p.day || workDayOf(p.ts)) === d && p.branch === b && p.delivery === true).length, c = ol.filter((o) => workDayOf(o.tOut) === d && (o.branch || "فيصل") === b && !(o.voided && !o.canceled)).length, f = a - c;
        return `<td>${a}</td><td>${c}</td><td>${f > 0 ? `<b style="color:var(--bad)">${f} ناقص</b>` : f < 0 ? `<span class="muted">+${-f}</span>` : "✓"}</td>`;
      }).join("")}</tr>`).join("")}</table></div>
        ${miss.length ? `<h4 style="margin:10px 0 4px">🧾 فواتير توصيل اتطبعت ومحدش صوّرها (${miss.length})</h4>${miss.slice(0, 30).map((p) => `<div class="muted">${p.branch} · ${p.day} ${fmtT(p.ts)}${p.doc ? ` · ${esc(p.doc)}` : ""}</div>`).join("")}` : ""}
        <p class="muted" style="font-size:12px">"+" يعني اتصوّر أكتر من اللي الطابعة عرفت إنه توصيل (فاتورة مكتوبة بإيد أو الطابعة ما صنّفتهاش).</p>`;
    };
    $$("[data-tl]").forEach((b) => b.onclick = () => {
      const r = rep.find((x) => x.uid === b.dataset.tl);
      if (r) modal(`<h3>🛵 طلعات ${esc(r.name)}</h3>${(r.tl || []).map((t) => `${tripRow(t)}${t.why === "ok" ? `<button class="sm" data-tundo="${t.id}">↩️ رجّع في القرار</button>` : ""}`).join("") || '<p class="muted">مفيش طلعات</p>'}`).querySelectorAll("[data-tundo]").forEach((u) => u.onclick = () => {
        if (!confirm("ترجع في القرار؟ الطلعة هتتحسب تاني")) return;
        fire(B.del("adj", "trip_" + u.dataset.tundo));
        u.remove();
        toast("↩️ اترجع");
      });
    });
    $("#pub").onclick = () => {
      fire(B.set("board", P + "|" + BR, { period: P, ts: Date.now(), rows: rep.filter((r) => r.hours > 0 || r.orders).map((r) => ({ uid: r.uid, name: r.name, rank: r.rank, pts: r.pts, hours: r2(r.hours), score: r2(r.score), orders: r.orders, ...v2Row(r), ...ftOn(P, BR) && ftR ? (() => {
        const f = ftR.find((x) => x.uid === r.uid);
        if (!f) return {};
        const { uid, name, ...q } = ftPack(f);
        return { ft: q };
      })() : {} })) }));
      toast("اتنشر للمناديب 📢");
    };
    $("#csv").onclick = () => {
      const head = ["المركز", "المندوب", "الفرع", "أوردرات", "ملغي", "النقط", "ساعات الشيفت", "تعديلات", "صافي الساعات", "نقطة/ساعة", "عدد التأخيرات", "دقايق التأخير", "متوسط المشوار (د)", "مشكوك في المنطقة", "سعر الساعة", "المرتب"];
      const rows = rep.map((r) => {
        var _a3, _b3;
        return [(_a3 = r.rank) != null ? _a3 : "", r.name, r.branch || "", r.orders, r.voided, r.pts, r2(r.shiftH), r2(r.adjH), r2(r.hours), r2(r.score), r.lateN, r.lateMin, (_b3 = r.avgDel) != null ? _b3 : "", r.flags, r.rate, r.salary];
      });
      const csv = "\uFEFF" + [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = `مرتبات_المناديب_${P}.csv`;
      a.click();
    };
    $$("[data-bio]").forEach((b) => b.onclick = () => {
      const u = users.find((x) => x.id === b.dataset.bio), cur = bio[u.id];
      const v = prompt(`ساعات البصمة لـ ${u.name} في الفترة ${periodLabel(P)}؟
(اكتب إجمالي الساعات — سيبها فاضية علشان ترجع لساعات التطبيق)`, cur != null ? cur : "");
      if (v === null) return;
      const id = P + "|" + u.id;
      if (v.trim() === "") {
        fire(B.del("bio", id));
        return;
      }
      const h = parseFloat(toEn(v));
      if (!(h >= 0)) return toast("رقم مش مظبوط");
      fire(B.set("bio", id, { uid: u.id, name: u.name, period: P, hours: h, by: ME.name, ts: Date.now() }));
      toast(`اتسجّل: ${u.name} ${h} ساعة بصمة`);
    });
    $$("[data-adj]").forEach((b) => b.onclick = () => {
      const u = users.find((x) => x.id === b.dataset.adj);
      const m = modal(`<h3>تعديل ساعات — ${esc(u.name)}</h3><label>عدد الساعات (بالسالب للخصم، مثال: -1.5)</label><input id="ah" type="number" step="0.25" value="-0.5" dir="ltr"><label>السبب</label><input id="ar" value="وقت شخصي"><button class="primary" style="width:100%;margin-top:10px" id="ago">حفظ</button>`);
      $("#ago", m).onclick = () => {
        const hh = parseFloat($("#ah", m).value);
        if (!hh) return;
        fire(B.add("adj", { uid: u.id, name: u.name, hours: hh, reason: $("#ar", m).value, period: P, ts: Date.now() }));
        m.remove();
      };
    });
    $$("[data-dadj]").forEach((b) => b.onclick = () => confirm("مسح التعديل ده؟") && fire(B.del("adj", b.dataset.dadj)));
    const editTimes = (s, all) => {
      const d = new Date(s.start);
      const toHM = (ms) => {
        const x = new Date(ms);
        return `${pad(x.getHours())}:${pad(x.getMinutes())}`;
      };
      const m = modal(`<h3>شيفت ${esc(s.name)} — ${fmtD(s.start)}</h3><div class="row"><div><label>من</label><input type="time" id="t1" value="${toHM(s.start)}"></div><div><label>لـ</label><input type="time" id="t2" value="${s.end ? toHM(s.end) : toHM(Date.now())}"></div></div>
      <p class="muted">لو وقت النهاية أصغر من البداية هيتحسب اليوم اللي بعده.</p><button class="primary" style="width:100%" id="tgo">حفظ</button>${all ? '<button class="bad" style="width:100%;margin-top:8px" id="tdel">مسح الشيفت</button>' : ""}`);
      $("#tgo", m).onclick = () => {
        const [h1, m1] = $("#t1", m).value.split(":").map(Number), [h2, m2] = $("#t2", m).value.split(":").map(Number);
        const st = new Date(d);
        st.setHours(h1, m1, 0, 0);
        const en = new Date(d);
        en.setHours(h2, m2, 0, 0);
        if (en <= st) en.setDate(en.getDate() + 1);
        fire(B.set("shifts", s.id, { start: +st, end: +en, open: false }, true));
        m.remove();
      };
      if (all) $("#tdel", m).onclick = () => {
        if (confirm("مسح الشيفت نهائي؟")) {
          fire(B.del("shifts", s.id));
          m.remove();
        }
      };
    };
    $$("[data-close]").forEach((b) => b.onclick = () => editTimes(open.find((s) => s.id === b.dataset.close), false));
    $$("[data-esh]").forEach((b) => b.onclick = () => editTimes(shifts.find((s) => s.id === b.dataset.esh), true));
  }
  function accRows() {
    return riders().map((u) => {
      const l = unsettled.filter((o) => o.uid === u.id && !o.voided);
      const done = l.filter((o) => o.status !== "out"), pend = l.filter((o) => o.status === "out");
      const cash = done.filter(isCash).sort((a, b) => a.tOut - b.tOut), paid = done.filter((o) => o.pay === "paid"), rets = done.filter((o) => +o.ret > 0 && isCash(o));
      const cashSum = sumDue(cash), ret = sumOf(cash, "ret"), hl = hands.filter((h) => h.uid === u.id), handed = sumOf(hl.filter((h) => h.confirmed !== "no"), "amount");
      return { u, done, pend, cash, paid, rets, cashSum, ret, hl, handed, due: cashSum - ret - handed, paidSum: sumOf(paid, "amount") };
    }).filter((r) => r.done.length || r.pend.length || r.hl.length);
  }
  function drawAcc() {
    built = "acc";
    const rows = accRows(), grand = rows.reduce((s, r) => s + r.due, 0);
    $("#view").innerHTML = dayPickHTML("aAccDay", "") + `<div id="aAccDayB"></div><div class="card"><h3>📋 ملخص اليوم للواتساب</h3><div class="row"><input type="date" id="sd" value="${new Date(Date.now() - 5 * 36e5).toLocaleDateString("en-CA")}"><button class="primary" id="sgo2">اعمل الملخص</button></div><p class="muted">اليوم بيتحسب من 5 الصبح لـ 5 الصبح اللي بعده.</p></div>
    <div class="card"><h3>💰 عهدة المناديب دلوقتي (اللي لسه ما اتقفلش)</h3><div class="tblwrap"><table>
      <tr><th>المندوب</th><th>أوردرات</th><th>كاش</th><th>مرتجع</th><th>سلّم للدكتور</th><th>المطلوب</th><th>خالص</th><th>لسه معاه</th><th></th></tr>
      ${rows.map((r) => `<tr><td>${esc(r.u.name)}</td><td>${r.done.length}</td><td>${money(r.cashSum)}</td><td>${money(r.ret)}</td><td>${r.handed ? money(r.handed) + (r.hl.some((h) => !h.confirmed) ? ' <span class="pill o">مستني تأكيد</span>' : r.hl.some((h) => h.confirmed === "no") ? ' <span class="pill r">مشكلة</span>' : " ✓") : "—"}</td><td><b>${money(r.due)}</b></td><td>${money(r.paidSum)}</td><td>${r.pend.length ? `${r.pend.length} (${money(sumOf(r.pend.filter(isCash), "amount"))})` : "—"}</td><td>${r.done.length ? `<button class="sm primary" data-set="${r.u.id}">تقفيل</button>` : ""}</td></tr>`).join("") || '<tr><td colspan="9" class="muted">مفيش فلوس مع حد</td></tr>'}
      </table></div><div class="grand">${money(grand)}</div>
      <div class="acc-grid">${rows.map((r) => `<div class="acc-col"><h4>${esc(r.u.name)}</h4>
        ${r.cash.map((o) => `<div class="l"><span>${money(o.amount)}</span><span class="muted">${esc(o.zone)}</span></div>`).join("")}
        ${r.rets.map((o) => `<div class="l" style="color:var(--bad)"><span>مرتجع ${money(o.ret)}</span><span class="muted">${esc(o.zone)}</span></div>`).join("")}
        ${r.hl.map((h) => `<div class="l" style="color:var(--navy)"><span>سلّم ${money(h.amount)}</span><span class="muted">${fmtT(h.ts)}${h.confirmed === "ok" ? " ✓" : ""}</span></div>`).join("")}
        ${r.paid.map((o) => `<div class="l" style="color:var(--ok)"><span>خالص ${money(o.amount)}</span><span class="muted">${esc(o.cust || "")}</span></div>`).join("")}
        <div class="l tot"><span>المطلوب</span><span>${money(r.due)}</span></div></div>`).join("")}</div>
      <div class="row" style="margin-top:10px"><button class="navy" id="accCsv">⬇️ تصدير Excel زي الشيت</button></div></div>
      <div class="filters">${periodSel()}</div>
      <div class="card"><h3>التقفيلات اللي فاتت</h3><div class="tblwrap"><table><tr><th>التاريخ</th><th>المندوب</th><th>أوردرات</th><th>المطلوب</th><th>اتسلّم</th><th>الفرق</th><th>استلم</th></tr>
      ${setts.sort((a, b) => b.ts - a.ts).map((x) => `<tr><td>${fmtD(x.ts)} ${fmtT(x.ts)}</td><td>${esc(x.name)}</td><td>${x.count}</td><td>${money(x.due)}</td><td>${money(x.received)}</td><td>${x.diff ? `<span class="pill ${x.diff < 0 ? "r" : "g"}">${x.diff < 0 ? "عجز" : "زيادة"} ${money(Math.abs(x.diff))}</span>` : "✓"}</td><td>${esc(x.by || "")}</td></tr>`).join("") || '<tr><td colspan="7" class="muted">مفيش</td></tr>'}</table></div></div>`;
    bindPer();
    $("#sgo2").onclick = () => daySummary($("#sd").value);
    $$("[data-set]").forEach((b) => b.onclick = () => {
      const r = rows.find((x) => x.u.id === b.dataset.set);
      const m = modal(`<h3>تقفيل حساب ${esc(r.u.name)}</h3><p>${r.done.length} أوردر · كاش ${money(r.cashSum)} − مرتجع ${money(r.ret)}${r.handed ? ` − سلّم للدكتور ${money(r.handed)}` : ""}</p><div class="grand">المطلوب ${money(r.due)} ج</div>
        ${r.pend.length ? `<p class="muted">⚠️ في ${r.pend.length} أوردر لسه معاه مش داخلين في التقفيل ده</p>` : ""}
        <label>المبلغ اللي استلمته فعلاً</label><input id="rc" type="number" inputmode="decimal" dir="ltr" value="${r2(r.due)}"><p id="df" class="muted"></p>
        <label>ملاحظة</label><input id="nt"><button class="primary" style="width:100%;margin-top:10px" id="sgo">تأكيد التقفيل</button>`);
      const upd = () => {
        const d = r2((parseFloat($("#rc", m).value) || 0) - r.due);
        $("#df", m).innerHTML = d ? `<span class="late">${d < 0 ? "عجز" : "زيادة"} ${money(Math.abs(d))} ج</span>` : '<span class="okt">مظبوط ✓</span>';
      };
      $("#rc", m).oninput = upd;
      upd();
      $("#sgo", m).onclick = () => {
        const received = parseFloat($("#rc", m).value) || 0, sid = B.newId(), now = Date.now();
        fire(B.set("settlements", sid, { uid: r.u.id, name: r.u.name, ts: now, period: periodOf(now), count: r.done.length, cash: r.cashSum, ret: r.ret, handed: r.handed, paid: r.paidSum, due: r2(r.due), received, diff: r2(received - r.due), note: $("#nt", m).value.trim(), by: ME.name, orderIds: r.done.map((o) => o.id) }));
        r.done.forEach((o) => fire(B.set("orders", o.id, { settled: true, settleId: sid }, true)));
        r.hl.forEach((h) => fire(B.set("handovers", h.id, { settled: true, settleId: sid }, true)));
        m.remove();
        toast(`اتقفل حساب ${r.u.name} ✅`);
      };
    });
    $("#accCsv").onclick = () => {
      const n = Math.max(0, ...rows.map((r) => r.cash.length)), lines = [rows.map((r) => r.u.name)];
      for (let i = 0; i < n; i++) lines.push(rows.map((r) => r.cash[i] ? r2(+r.cash[i].amount) : ""));
      lines.push(rows.map((r) => r.cashSum));
      lines.push(rows.map((r) => r.ret ? -r.ret : ""));
      lines.push(rows.map((r) => r2(r.due)));
      lines.push([]);
      lines.push(["الإجمالي المطلوب", r2(grand)]);
      lines.push([]);
      lines.push(["خالص", "العميل", "المندوب"]);
      rows.forEach((r) => r.paid.forEach((o) => lines.push([+o.amount, o.cust || "", r.u.name])));
      const lab = ["", ...Array(n).fill(""), "كاش", "مرتجع", "المطلوب"];
      const csv = "\uFEFF" + lines.map((l, i) => [i <= n + 3 ? lab[i] || "" : "", ...l].map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = `تسليم_الدليفري_${(/* @__PURE__ */ new Date()).toLocaleDateString("en-CA")}.csv`;
      a.click();
    };
    {
      const i = $("#aAccDay");
      const go = (d) => {
        const box = $("#aAccDayB");
        if (!d) {
          box.innerHTML = "";
          return;
        }
        box.innerHTML = '<p class="muted">بيحمّل…</p>';
        dayAccData(d, BR !== "الكل" ? [["branch", "==", BR]] : []).then((x) => {
          box.innerHTML = `<div class="card"><h3>📅 حساب يوم ${d}</h3>${dayAccGrid(x)}<button class="sm" id="aAccClr" style="margin-top:8px">✕ اقفل</button></div>`;
          fillThumbs(box);
          $("#aAccClr").onclick = () => {
            i.value = "";
            go("");
          };
        });
      };
      i.onchange = () => go(i.value);
    }
  }
  async function daySummary(ds) {
    const t0 = +/* @__PURE__ */ new Date(ds + "T05:00"), t1 = t0 + 864e5;
    const ps = [.../* @__PURE__ */ new Set([periodOf(t0), periodOf(t1 - 1)])];
    const O = [], S = [];
    for (const p of ps) {
      O.push(...await ordersOfPeriod(p));
      S.push(...await B.query("shifts", [["period", "==", p]]).catch(() => []));
    }
    const day = O.filter((o) => o.tOut >= t0 && o.tOut < t1), LG = computeLegs(O);
    const dname = new Date(t0).toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "numeric" });
    const lines = [`📋 *ملخص المناديب — ${dname}*`, BRAND, ""];
    let tO = 0, tP = 0, tC = 0, tL = 0, tLm = 0, nMix = 0, nOff = 0, nFlag = 0;
    riders().forEach((u) => {
      const my = day.filter((o) => o.uid === u.id), ok = my.filter((o) => !o.voided && o.status !== "out" && o.status !== "canceled");
      const hrs = hoursOf(S.filter((s) => s.uid === u.id && s.start >= t0 && s.start < t1));
      if (!my.length && !hrs) return;
      const pts = sumOf(ok, "pts"), cash = sumDue(ok.filter(isCash)) - sumOf(ok.filter(isCash), "ret");
      const lt = ok.map((o) => LG[o.id]).filter((x) => x && (x.delLate || x.retLate)), ltm = lt.reduce((a, x) => a + (x.delLate || 0) + (x.retLate || 0), 0);
      const fast = ok.filter((o) => {
        var _a2;
        return (_a2 = LG[o.id]) == null ? void 0 : _a2.fast;
      }).length, mixRuns = new Set(ok.filter((o) => mixedRun(o, O)).map((o) => o.tRet || "cur")).size, off = ok.filter((o) => offlineAlone(o, O)).length, fl = ok.filter((o) => {
        var _a2;
        return (_a2 = zoneCheck(o)) == null ? void 0 : _a2.flag;
      }).length, vd = my.filter((o) => o.voided).length;
      tO += ok.length;
      tP += pts;
      tC += cash;
      tL += lt.length;
      tLm += ltm;
      nMix += mixRuns;
      nOff += off;
      nFlag += fl;
      lines.push(`🛵 *${u.name}*: ${ok.length} أوردر · ${pts} نقطة · ${r1(hrs)} س${hrs >= 0.25 ? ` · ${r2(pts / hrs)} ن/س` : ""}`);
      lines.push(`   💵 كاش صافي ${money(cash)} ج${my.some((o) => o.status === "out") ? ` · لسه معاه ${my.filter((o) => o.status === "out").length}` : ""}`);
      const w = [fast ? `⚡ ${fast} تسليم في ثواني (مشكوك)` : "", lt.length ? `⏰ ${lt.length} تأخير (${ltm} د)` : "", mixRuns ? `🧭 ${mixRuns} طلعة خلط اتجاهات` : "", off ? `افلاين لوحده ${off}` : "", fl ? `⚠️ ${fl} منطقة مشكوك فيها` : "", vd ? `⛔ ${vd} مخالفة` : ""].filter(Boolean);
      lines.push("   " + (w.length ? w.join(" · ") : "✅ مفيش ملاحظات"));
    });
    lines.push("", `*الإجمالي*: ${tO} أوردر · ${tP} نقطة · كاش ${money(tC)} ج`, `⏰ تأخيرات: ${tL} (${tLm} د)${nMix ? ` · 🧭 خلط اتجاهات: ${nMix}` : ""}${nOff ? ` · افلاين لوحده: ${nOff}` : ""}${nFlag ? ` · مناطق مشكوك فيها: ${nFlag}` : ""}`);
    const txt = lines.join("\n");
    const m = modal(`<h3>ملخص ${esc(dname)}</h3><textarea id="stx" style="min-height:300px">${esc(txt)}</textarea>
      <div class="row" style="margin-top:8px"><button class="navy" id="scp">📋 نسخ</button><button id="swa" style="background:#25D366;color:#fff">واتساب</button></div>`);
    $("#swa", m).onclick = () => window.open("https://api.whatsapp.com/send?text=" + encodeURIComponent($("#stx", m).value), "_blank");
    $("#scp", m).onclick = async () => {
      try {
        await navigator.clipboard.writeText($("#stx", m).value);
        toast("اتنسخ ✅");
      } catch (e) {
        $("#stx", m).select();
        document.execCommand("copy");
        toast("اتنسخ ✅");
      }
    };
  }
  function drawSettings() {
    built = "settings";
    const zonesTxt = (b) => zoneGroups(b).map(([p, ns]) => `${p}: ${ns.join("، ")}`).join("\n");
    $("#view").innerHTML = `
    <details class="card"><summary><b>🔑 تغيير الباسورد بتاعي</b></summary>
      <label>الباسورد الحالي</label><input id="cpOld" type="password" dir="ltr" autocomplete="current-password">
      <div class="row"><div><label>الباسورد الجديد</label><input id="cpNew" type="password" dir="ltr" autocomplete="new-password"></div><div><label>اكتبه تاني</label><input id="cpNew2" type="password" dir="ltr" autocomplete="new-password"></div></div>
      <p id="cpErr" style="color:var(--bad);margin:6px 0"></p><button class="navy" id="cpGo">غيّر الباسورد</button></details>
    <div class="card"><h3>المناديب والحسابات</h3><div id="ulist"></div>
      <details><summary><b>➕ إضافة مندوب</b></summary>
      <label>الاسم</label><input id="nn"><div class="row"><div><label>اسم المستخدم (إنجليزي)</label><input id="nu" dir="ltr" autocapitalize="off"></div><div><label>الباسورد</label><input id="np" dir="ltr"></div></div>
      <label>رقم الموبايل (بيربطه بكوده في بى كونكت)</label><input id="nph" dir="ltr" inputmode="tel" maxlength="16" placeholder="01xxxxxxxxx">
      <div class="row"><div><label>الفرع</label><select id="nb">${[...BRANCHES, "الكل"].map((b) => `<option>${b}</option>`).join("")}</select></div><div><label>الصلاحية</label><select id="nr"><option value="rider">مندوب</option><option value="staff">دكتور (مراجعة الريسيتات)</option><option value="admin">مدير</option></select></div></div>
      <p id="nerr" style="color:var(--bad)"></p><button class="primary" style="width:100%" id="nadd">إضافة</button></details></div>
    <div class="card"><h3>🧭 اتجاهات المناطق</h3><p class="muted">كل سطر: اسم الاتجاه: المناطق مفصولة بـ ، — الطلعة اللي فيها أكتر من اتجاه بيوصل عنها تنبيه. المناطق اللي مش في أي اتجاه (زي افلاين) مش بتتراجع. التوزيع ده مبدئي من عندي — راجعه.</p><textarea id="dt">${esc(Object.entries(CFG.dirs || DEFAULT_DIRS).map(([k, l]) => `${k}: ${l.join("، ")}`).join("\n"))}</textarea><button class="navy" style="margin-top:8px" id="dsave">حفظ الاتجاهات</button><p class="muted" id="dmiss"></p></div>
    <div class="card"><h3>🔔 الجرس التلقائي من السيرفر</h3><p class="muted">بيخلّي السيرفر يبص كل دقيقة على الأوردرات المستنية ويرنّ على المناديب حتى لو كل الأجهزة مقفولة.</p><div id="botSt" class="muted">...</div><button class="navy" style="margin-top:8px" id="botOn">تشغيل / إعادة تشغيل</button></div>
    <div class="card"><h3>🖨️ العدّ التلقائي من طابعة الأوردرات</h3><p class="muted">برنامج صغير على كمبيوتر الصيدلية: كل ما فاتورة تطلع من طابعة الدليفري، العدد "في الصيدلية" يزيد لوحده من غير زرار.</p>
      ${BRANCHES.map((b) => {
      var _a2, _b2, _c, _d;
      return `<div class="order"><div class="info"><b>فرع ${b}</b><div class="muted">${((_a2 = CFG.autoPrint) == null ? void 0 : _a2[b]) ? "✅ التلقائي شغّال — زرار الدكاترة مستخبي" : "الدكاترة بيدوسوا الزرار بإيدهم"}</div></div><button class="sm navy" data-dlp="${b}">⬇️ نزّل البرنامج</button><button class="sm ${((_b2 = CFG.autoPrint) == null ? void 0 : _b2[b]) ? "bad" : "ok"}" data-ap="${b}">${((_c = CFG.autoPrint) == null ? void 0 : _c[b]) ? "رجّع الزرار" : "شغّل التلقائي"}</button></div>
        <label style="display:flex;gap:8px;align-items:center;margin:-4px 0 8px;font-size:14px"><input type="checkbox" data-pall="${b}" ${((_d = CFG.printAll) == null ? void 0 : _d[b]) ? "checked" : ""} style="width:auto"> فرع ${b}: عدّ <b>كل</b> فاتورة بتتطبع على الطابعة دي (لما الطابعة مخصوصة للتوصيل والبرنامج مش قادر يقرا الفاتورة)</label>`;
    }).join("")}
      <p class="muted" style="margin-top:6px">⚙️ البرنامج بيقرا الفاتورة: لو فيها <b>"توصيل منزلي"</b> أو <b>"خدمة التوصيل"</b> تتعد، وفواتير الكاونتر لأ. قبل ما تدوس "شغّل التلقائي" البرنامج بيسجّل بس من غير ما يعد — راجع السجل ده الأول.</p>
      <div class="card" style="background:#f6f8fb;margin:6px 0 0"><b>📋 سجل الطابعة النهارده</b><div id="apLog" style="margin-top:6px;max-height:260px;overflow:auto"></div></div></div>
    <div class="card"><h3>📊 ملخص الأسبوع</h3><p class="muted">بيوصلك إشعار كل سبت الساعة 10 الصبح بملخص الأسبوع (لازم تكون مفعّل 🔔 التنبيهات من تبويب اللايف).</p><button class="sm" id="wkNow">ابعتلي الملخص دلوقتي (تجربة)</button></div>
    <div class="card"><h3>✈️ التقرير على تليجرام</h3><div id="tgSt" class="muted">...</div>
      <details style="margin-top:6px"><summary><b>إزاي أربطه (مرة واحدة)</b></summary><ol style="margin:6px 0;padding-inline-start:20px;line-height:1.9">
        <li>افتح تليجرام وابحث عن <b>BotFather</b> (عليه علامة زرقا ✔️) ودوس «ابدأ».</li>
        <li>ابعتله <code>/newbot</code>، وبعدين اكتب اسم للبوت (مثلًا: تقارير البدراوي)، وبعدين اسم بالإنجليزي آخره bot (مثلًا: elbadrawy_reports_bot).</li>
        <li>هيبعتلك <b>كود طويل</b> — انسخه وحطه هنا تحت ودوس «حفظ الكود».</li>
        <li>افتح البوت بتاعك (اللينك اللي BotFather بعته) ودوس «ابدأ»، وبعدين ارجع هنا ودوس «اربط».</li></ol></details>
      <input id="tgTok" type="password" dir="ltr" placeholder="الكود من BotFather" autocomplete="off"><div class="row" style="margin-top:8px"><button class="sm navy" id="tgSet">حفظ الكود</button><button class="sm" id="tgLink">🔗 اربط</button><button class="sm" id="tgTest">ابعت تقرير تجربة</button></div></div>
    <div class="card"><h3>⚡ نقط السرعة</h3><p class="muted">المندوب اللي بيصوّر الأوردر خلال <b>${speedCfg().fast}</b> د من الطباعة ياخد <b>+${speedCfg().bonus}</b>. والمندوب اللي كان قاعد في الصيدلية والأوردر استنى أكتر من <b>${speedCfg().late}</b> د يتخصم <b>${speedCfg().pen}</b>.</p>
      <div class="row"><div><label>استلام سريع (د)</label><input id="spF" type="number" value="${speedCfg().fast}"></div><div><label>نقط المكافأة</label><input id="spB" type="number" value="${speedCfg().bonus}"></div><div><label>تأخير (د)</label><input id="spL" type="number" value="${speedCfg().late}"></div><div><label>نقط الخصم</label><input id="spP" type="number" value="${speedCfg().pen}"></div></div>
      <label style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" id="spOn" style="width:auto" ${speedCfg().on ? "checked" : ""}> مفعّلة</label><button class="navy" style="margin-top:8px" id="spSave">حفظ</button></div>
    <div class="card"><h3>📲 رسالة "الأوردر في الطريق" للعملاء</h3><p class="muted">بتتبعت من الدكاترة لكل عميل لما المندوب يخرج. لكل فرع رسالته.</p>
      ${BRANCHES.map((b) => `<label>فرع ${b}</label><textarea data-wam="${b}" style="min-height:220px">${esc(waText2(b))}</textarea>`).join("")}<button class="navy" style="margin-top:8px" id="wasave">حفظ الرسايل</button></div>
    <div class="card"><h3>نقط المناطق</h3><p class="muted">كل سطر: النقط: المناطق مفصولة بـ ، — التعديل بيأثر على الأوردرات الجديدة بس.</p>${BRANCHES.map((b) => `<label>فرع ${b}</label><textarea data-zt="${b}" style="min-height:130px">${esc(zonesTxt(b))}</textarea>`).join("")}<button class="navy" style="margin-top:8px" id="zsave">حفظ المناطق</button></div>
    ${(TFIX == null ? void 0 : TFIX.z) ? `<div class="card"><h3>⏱️ وقت الطلعة المفروض — فرع فيصل</h3><p class="muted">بالدقايق، رايح وراجع بأوردر واحد. ثابت لحد ما تغيّره إنت.</p>
      <div class="tblwrap"><table><tr><th>المنطقة</th><th>هادي</th><th>زحمة 2 لـ 9 م</th></tr>${Object.entries(TFIX.z).sort((a, b) => b[1].p - a[1].p).map(([k, f]) => `<tr><td><b>${esc(k.split("|")[1])}</b></td><td><input data-fxq="${esc(k)}" type="number" inputmode="numeric" min="5" max="150" value="${f.q}" style="width:64px;padding:4px;margin:0;text-align:center;font-weight:700"></td><td><input data-fxp="${esc(k)}" type="number" inputmode="numeric" min="5" max="150" value="${f.p}" style="width:64px;padding:4px;margin:0;text-align:center;font-weight:700"></td></tr>`).join("")}</table></div><button class="navy" style="margin-top:8px" id="fxsave">حفظ الأوقات</button></div>` : ""}
    <div class="card"><h3>سعر الساعة حسب المركز</h3><p class="muted">من 1 يناير 2027 الحدايق على النظام الجديد: ${PAY2.base} ج للساعة + المناطق. بالترتيب من المركز الأول، مفصولين بفاصلة — آخر رقم بيتطبق على أي مركز بعده</p>${BRANCHES.map((b) => `<label>فرع ${b}</label><input data-rtb="${b}" dir="ltr" value="${ratesFor(b).join(", ")}">`).join("")}<button class="navy" style="margin-top:8px" id="rsave">حفظ</button></div>
    <div class="card"><h3>تنظيف صور الريسيت</h3><p class="muted">الصور بتاخد مساحة على السيرفر المجاني. امسح صور الفترات القديمة بعد ما تقفل المرتبات (الأوردرات والنقط بتفضل).</p><div class="row">${`<select id="cp">${periodsBack(12).slice(2).map((p) => `<option value="${p}">${periodLabel(p)}</option>`).join("")}</select>`}<button class="bad" id="cgo">مسح صور الفترة</button></div></div>`;
    const drawU = () => {
      $("#ulist").innerHTML = users.sort((a, b) => a.role > b.role ? 1 : -1).map((u) => `<div class="order"><div class="info"><b>${esc(u.name)}</b> <span class="pill">${{ admin: "مدير", staff: "دكتور", rider: "مندوب", bot: "سيرفر" }[u.role] || u.role}</span> ${u.active ? "" : '<span class="pill r">موقوف</span>'}${u.qc ? '<span class="pill o">⚠️ متابعة الأخطاء</span>' : ""}${u.lim ? '<span class="pill">👁️ أخطاء وصور بس</span>' : ""}<div class="muted" dir="ltr" style="text-align:right">${esc(u.username)} · ${esc(u.branch || "")}${u.role === "rider" ? ` · ${u.mob ? esc(u.mob) : "⚠️ من غير موبايل"}` : ""}</div></div>
      ${u.id !== ME.uid ? `${u.role === "rider" ? `<button class="sm" data-mob="${u.id}">📱 الموبايل</button><button class="sm" data-wipe="${u.id}" title="مسح بيانات التجارب">🧹 صفّر</button>` : ""}${u.role === "staff" ? `<button class="sm" data-qc="${u.id}">${u.qc ? "شيل الأخطاء" : "⚠️ الأخطاء"}</button><button class="sm" data-lim="${u.id}">${u.lim ? "رجّعه كامل" : "👁️ أخطاء وصور بس"}</button>` : ""}<button class="sm" data-br="${u.id}">الفرع</button><button class="sm ${u.active ? "bad" : "ok"}" data-act="${u.id}">${u.active ? "إيقاف" : "تفعيل"}</button>` : ""}</div>`).join("");
      $$("[data-lim]").forEach((b) => b.onclick = () => {
        const u = users.find((x) => x.id === b.dataset.lim);
        fire(B.set("users", u.id, u.lim ? { lim: false } : { lim: true, qc: true }, true));
        toast(u.lim ? `${u.name} رجع يشوف كل حاجة` : `${u.name} هيشوف الأخطاء وكل الصور بس 👁️`);
      });
      $$("[data-qc]").forEach((b) => b.onclick = () => {
        const u = users.find((x) => x.id === b.dataset.qc);
        fire(B.set("users", u.id, { qc: !u.qc }, true));
        toast(u.qc ? `${u.name} مش هيشوف بلاغات الأخطاء` : `${u.name} هيتابع بلاغات الأخطاء ⚠️`);
      });
      $$("[data-act]").forEach((b) => b.onclick = () => {
        const u = users.find((x) => x.id === b.dataset.act);
        fire(B.set("users", u.id, { active: !u.active }, true));
      });
      $$("[data-mob]").forEach((b) => b.onclick = () => {
        const u = users.find((x) => x.id === b.dataset.mob);
        if (!u) return;
        const m = modal(`<h3>📱 موبايل ${esc(u.name)}</h3><p class="muted">نفس الرقم المتسجل على كوده في بى كونكت.</p><input id="mbI" dir="ltr" inputmode="tel" maxlength="16" placeholder="01xxxxxxxxx" value="${esc(u.mob || "")}"><p id="mbE" style="color:var(--bad);margin:6px 0"></p><button class="primary" style="width:100%" id="mbS">احفظ</button>`);
        $("#mbS", m).onclick = () => {
          const v = normMob($("#mbI", m).value);
          if (!v) return $("#mbE", m).textContent = "الرقم لازم يبقى 11 رقم ويبدأ بـ 01";
          fire(B.set("users", u.id, { mob: v }, true));
          m.remove();
          toast("اتحفظ ✅");
        };
      });
      $$("[data-wipe]").forEach((b) => b.onclick = () => {
        const u = users.find((x) => x.id === b.dataset.wipe);
        if (!u) return;
        const m = modal(`<h3>🧹 تصفير بيانات ${esc(u.name)}</h3><p class="muted">بيمسح أوردراته وصورها ولينكات التتبع والشيفتات والفلوس اللي سلّمها والرسايل والمخالفات والبلاغات. الحساب والإعدادات مش بيتلمسوا.</p>
          <div class="seg" style="margin:8px 0"><button data-wr="today" class="on">النهارده بس</button><button data-wr="all">كل بياناته</button></div><div id="wcnt" class="muted">بيعد…</div>
          <button class="big" style="background:var(--bad);color:#fff;box-shadow:none;margin-top:10px" id="wgo" disabled>امسح</button>`);
        let range = "today", plan = null;
        const inR = (ms) => range === "all" || workDayOf(ms || 0) === workDay();
        const scan = async () => {
          $("#wcnt", m).textContent = "بيعد…";
          $("#wgo", m).disabled = true;
          const q = (c, f) => B.query(c, [[f, "==", u.id]]).catch(() => []);
          const [o, sh, h, ms, v, is, pr] = await Promise.all([q("orders", "uid"), q("shifts", "uid"), q("handovers", "uid"), q("messages", "uid"), q("violations", "uid"), q("issues", "uid"), q("prints", "takenUid")]);
          plan = { orders: o.filter((x) => inR(x.tOut)), shifts: sh.filter((x) => inR(x.start)), handovers: h.filter((x) => inR(x.ts)), messages: ms.filter((x) => inR(x.ts)), violations: v.filter((x) => inR(x.start || x.ts)), issues: is.filter((x) => inR(x.ts)), prints: pr.filter((x) => inR(x.ts)) };
          const n = Object.values(plan).reduce((a, l) => a + l.length, 0);
          $("#wcnt", m).innerHTML = n ? `هيتمسح: <b>${plan.orders.length}</b> أوردر · ${plan.shifts.length} شيفت · ${plan.handovers.length} تسليم فلوس · ${plan.messages.length} رسالة · ${plan.violations.length} مخالفة · ${plan.issues.length} بلاغ · ${plan.prints.length} طباعة` : "مفيش بيانات تتمسح";
          $("#wgo", m).disabled = !n;
        };
        $$("[data-wr]", m).forEach((x) => x.onclick = () => {
          range = x.dataset.wr;
          $$("[data-wr]", m).forEach((y) => y.classList.toggle("on", y === x));
          scan();
        });
        scan();
        $("#wgo", m).onclick = async () => {
          if (!plan || !confirm(`متأكد؟ المسح نهائي ومش هيرجع — بيانات ${u.name}${range === "today" ? " بتاعة النهارده" : " كلها"}`)) return;
          $("#wgo", m).disabled = true;
          $("#wgo", m).textContent = "بيمسح…";
          const jobs = [];
          plan.orders.forEach((o) => {
            jobs.push(B.del("orders", o.id), B.del("photos", o.id));
            if (o.track) jobs.push(B.del("track", o.track));
          });
          ["shifts", "handovers", "messages", "violations", "issues", "prints"].forEach((c) => plan[c].forEach((x) => jobs.push(B.del(c, x.id))));
          if (range === "all") jobs.push(B.del("live", u.id), B.del("queue", u.id));
          const res = await Promise.allSettled(jobs), bad = res.filter((r) => r.status === "rejected").length;
          m.remove();
          toast(bad ? `اتمسح، بس ${bad} حاجة ما اتمسحتش` : `اتصفّرت بيانات ${u.name} ✅`);
          render(true);
        };
      });
      $$("[data-br]").forEach((b) => b.onclick = () => {
        const u = users.find((x) => x.id === b.dataset.br);
        const BR2 = u.role === "staff" ? [...BRANCHES, "الكل"] : BRANCHES;
        const nb = BR2[(BR2.indexOf(u.branch) + 1) % BR2.length];
        fire(B.set("users", u.id, { branch: nb }, true));
        toast(`${u.name} ← فرع ${nb}`);
      });
    };
    drawU();
    settingsUsersHook = drawU;
    $("#nadd").onclick = async () => {
      const n = $("#nn").value.trim(), u = cleanUser($("#nu").value), p = cleanPass($("#np").value);
      if (!n || !u) return $("#nerr").textContent = "اكتب الاسم واسم المستخدم";
      const mob = normMob($("#nph").value);
      if (!mob && ($("#nr").value === "rider" || $("#nph").value.trim())) return $("#nerr").textContent = "اكتب رقم الموبايل صح: 11 رقم ويبدأ بـ 01";
      $("#nadd").disabled = true;
      $("#nerr").textContent = "";
      try {
        const uid = await B.adminCreate(u, p);
        await B.set("users", uid, { name: n, username: u, role: $("#nr").value, branch: $("#nb").value, active: true, ...mob ? { mob } : {}, createdAt: Date.now() });
        toast(`اتضاف ${n} ✅ — يدخل بـ ${u}`);
        $("#nn").value = $("#nu").value = $("#np").value = $("#nph").value = "";
      } catch (e) {
        $("#nerr").textContent = authMsg(e);
      }
      $("#nadd").disabled = false;
    };
    const showMiss = () => {
      const d = CFG.dirs || DEFAULT_DIRS, all = Object.values(d).flat();
      const miss = (CFG.zones || []).map((z) => z.n).filter((n) => !all.includes(n) && !NO_GEO_ZONES.includes(n));
      $("#dmiss").textContent = miss.length ? "مناطق مش في أي اتجاه: " + miss.join("، ") : "✓ كل المناطق متوزعة";
    };
    showMiss();
    $("#dsave").onclick = () => {
      const dirs = {};
      let bad = "";
      $("#dt").value.split("\n").map((l) => l.trim()).filter(Boolean).forEach((l) => {
        const i = l.indexOf(":");
        if (i < 1) {
          bad = l;
          return;
        }
        dirs[l.slice(0, i).trim()] = l.slice(i + 1).split(/[،,]/).map((x) => x.trim()).filter(Boolean);
      });
      if (bad) return toast("السطر ده مش مفهوم: " + bad);
      fire(B.set("config", "main", { dirs }, "fields"));
      CFG.dirs = dirs;
      showMiss();
      toast("اتحفظت الاتجاهات ✅");
    };
    const botSt = async () => {
      try {
        const r = await (await fetch(PUSH_URL + "/status")).json();
        $("#botSt").innerHTML = r.bot ? `<span class="okt">✓ شغّال</span> · آخر فحص ${r.lastCron ? fmtT(r.lastCron) : "—"}${r.lastErr ? ` · <span class="late">${esc(r.lastErr)}</span>` : ""}` : '<span class="late">مش متشغّل</span>';
      } catch (e) {
        $("#botSt").textContent = "مش قادر يوصل للسيرفر";
      }
    };
    if (PUSH_URL) botSt();
    else $("#botSt").textContent = "السيرفر مش متوصّل";
    $("#botOn").onclick = async () => {
      const b = $("#botOn");
      b.disabled = true;
      b.textContent = "جاري التشغيل…";
      try {
        const pass = [...crypto.getRandomValues(new Uint8Array(24))].map((x) => x.toString(16).padStart(2, "0")).join(""), uname = "pushbot" + Date.now().toString(36);
        const { uid, refresh } = await B.botCreate(uname, pass);
        await B.set("users", uid, { name: "🤖 سيرفر الجرس", username: uname, role: "bot", branch: "الكل", active: true, createdAt: Date.now() });
        const token = await B.idToken();
        const r = await (await fetch(PUSH_URL + "/setbot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, refresh, botUid: uid }) })).json();
        if (!r.ok) throw new Error(r.error || "فشل");
        toast("الجرس التلقائي اشتغل ✅");
        botSt();
      } catch (e) {
        toast("مشكلة: " + (e.message || e));
      }
      b.disabled = false;
      b.textContent = "تشغيل / إعادة تشغيل";
    };
    const tgCall = async (body) => {
      const token = await B.idToken();
      return (await fetch(PUSH_URL + "/tg", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, ...body }) })).json();
    };
    const tgShow = (r) => {
      var _a2;
      $("#tgSt").innerHTML = (r == null ? void 0 : r.name) ? `بوت: <b dir="ltr">@${esc(r.name)}</b> · ${((_a2 = r.chats) == null ? void 0 : _a2.length) ? `<span class="okt">✓ مربوط بـ ${r.chats.map((c) => esc(c.name)).join("، ")}</span>` : '<span class="late">لسه مش مربوط — دوس «ابدأ» في البوت وبعدين «اربط»</span>'}` : "مش مربوط";
    };
    if (PUSH_URL && B.mode !== "local") tgCall({ action: "status" }).then((r) => r.ok ? tgShow(r) : $("#tgSt").textContent = "مش مربوط").catch(() => {
    });
    else $("#tgSt").textContent = "مش متاح هنا";
    $("#tgSet").onclick = async () => {
      const v = $("#tgTok").value.trim();
      if (!v) return toast("حط الكود الأول");
      const r = await tgCall({ action: "set", botToken: v }).catch((e) => ({ error: e.message }));
      if (r.ok) {
        $("#tgTok").value = "";
        toast("اتحفظ ✅ — دلوقتي افتح البوت ودوس «ابدأ» وبعدين «اربط»");
        tgShow({ name: r.name, chats: [] });
      } else toast("مشكلة: " + r.error);
    };
    $("#tgLink").onclick = async () => {
      const r = await tgCall({ action: "link" }).catch((e) => ({ error: e.message }));
      if (r.ok) {
        tgShow({ name: (await tgCall({ action: "status" })).name, chats: r.chats });
        toast(r.chats.length ? "اتربط ✅ — هتلاقي رسالة في تليجرام" : "مش لاقي حد — افتح البوت ودوس «ابدأ» الأول");
      } else toast("مشكلة: " + r.error);
    };
    $("#tgTest").onclick = async () => {
      try {
        const token = await B.idToken();
        const r = await (await fetch(PUSH_URL + "/weekly", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })).json();
        toast(r.ok ? `اتبعت ✅ (تليجرام: ${r.tgSent || 0})` : "مشكلة: " + r.error);
      } catch (e) {
        toast("مشكلة: " + e.message);
      }
    };
    $("#spSave").onclick = () => {
      const speed = { on: $("#spOn").checked, fast: +$("#spF").value || 5, bonus: +$("#spB").value || 0, late: +$("#spL").value || 10, pen: +$("#spP").value || 0 };
      fire(B.set("config", "main", { speed }, true));
      CFG.speed = speed;
      toast("اتحفظ ✅");
      drawSettings();
    };
    $("#wkNow").onclick = async () => {
      try {
        const token = await B.idToken();
        const r = await (await fetch(PUSH_URL + "/weekly", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })).json();
        toast(r.ok ? `اتبعت (${r.sent} جهاز): ${r.body}` : "مشكلة: " + r.error);
      } catch (e) {
        toast("مشكلة: " + e.message);
      }
    };
    $$("[data-pall]").forEach((c) => c.onchange = () => {
      const printAll = { ...CFG.printAll || {}, [c.dataset.pall]: c.checked };
      fire(B.set("config", "main", { printAll }, true));
      CFG.printAll = printAll;
      toast(c.checked ? "كل فاتورة هتتعد ✓" : "هيعد فواتير التوصيل بس");
    });
    $$("[data-ap]").forEach((b) => b.onclick = () => {
      var _a2;
      const autoPrint = { ...CFG.autoPrint || {}, [b.dataset.ap]: !((_a2 = CFG.autoPrint) == null ? void 0 : _a2[b.dataset.ap]) };
      fire(B.set("config", "main", { autoPrint }, true));
      CFG.autoPrint = autoPrint;
      drawSettings();
    });
    if (PRINTER_ON) B.query("printlog", [["day", "==", workDay()]]).then((l) => {
      const el = $("#apLog");
      if (!el) return;
      l.sort((a, b) => b.ts - a.ts);
      const n = l.length, dv = l.filter((x) => x.delivery === true).length, ct = l.filter((x) => x.delivery === false).length, un = l.filter((x) => x.delivery == null).length;
      el.innerHTML = n ? `<div style="margin-bottom:6px">إجمالي ${n} طباعة: <b class="okt">🛵 توصيل ${dv}</b> · 🏪 كاونتر ${ct} · <b class="${un ? "late" : ""}">❓ مش مقروءة ${un}</b></div>` + l.slice(0, 40).map((x) => `<div class="muted" style="border-top:1px solid var(--line);padding:3px 0">${fmtT(x.ts)} · ${x.delivery === true ? "🛵 توصيل" : x.delivery === false ? "🏪 كاونتر" : "❓ مش مقروءة"}${x.counted ? ' · <b class="okt">اتعدّت</b>' : ""} · فرع ${esc(x.branch)} · ${esc(x.doc || "—")}${x.note ? " · " + esc(x.note) : ""}</div>`).join("") : '<span class="muted">لسه مفيش طباعة اتسجّلت</span>';
    }).catch(() => {
      const el = $("#apLog");
      if (el) el.textContent = "—";
    });
    $$("[data-dlp]").forEach((b) => b.onclick = async () => {
      const br = b.dataset.dlp;
      b.disabled = true;
      try {
        const ps = (await (await fetch("printer/setup.ps1?v=" + Date.now())).text()).replace("__BRANCH__", br);
        const bat = ["@echo off", 'set "BATFILE=%~f0"', `powershell -NoProfile -STA -ExecutionPolicy Bypass -Command "$s=[IO.File]::ReadAllText($env:BATFILE,[Text.Encoding]::UTF8); $i=$s.IndexOf('#'+'PSSTART'); iex $s.Substring($i)"`, "exit /b", "", ps].join("\r\n").replace(/\r?\n/g, "\r\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([bat], { type: "application/octet-stream" }));
        a.download = `elbadrawy-printer-${br === "فيصل" ? "faisal" : br === "الحدايق" ? "hadayek" : "branch"}.bat`;
        a.click();
        toast("اتنزّل ✅ — ابعته لكمبيوتر الصيدلية");
      } catch (e) {
        toast("مشكلة: " + (e.message || e));
      }
      b.disabled = false;
    });
    $("#wasave").onclick = () => {
      const waMsg2 = {};
      $$("[data-wam]").forEach((t) => waMsg2[t.dataset.wam] = t.value.trim());
      fire(B.set("config", "main", { waMsg2 }, true));
      CFG.waMsg2 = waMsg2;
      toast("اتحفظت الرسايل ✅");
    };
    $("#zsave").onclick = () => {
      const zones = [];
      const seen = /* @__PURE__ */ new Set();
      let bad = "";
      $$("[data-zt]").forEach((ta) => {
        const br = ta.dataset.zt;
        ta.value.split("\n").map((l) => l.trim()).filter(Boolean).forEach((l) => {
          const m = l.match(/^(\d+(?:\.\d+)?)\s*[:：\-]\s*(.+)$/);
          if (!m) {
            bad = l;
            return;
          }
          m[2].split(/[،,]/).map((s) => s.trim()).filter(Boolean).forEach((n) => {
            if (!seen.has(n)) {
              seen.add(n);
              zones.push({ n, p: +m[1], ...br === "فيصل" ? {} : { b: br } });
            }
          });
        });
      });
      if (bad) return toast("السطر ده مش مفهوم: " + bad);
      fire(B.set("config", "main", { zones }, true));
      toast(`اتحفظ ${zones.length} منطقة ✅`);
    };
    if ($("#fxsave")) $("#fxsave").onclick = async () => {
      const z = {};
      let bad = "";
      Object.entries(TFIX.z).forEach(([k, f]) => {
        var _a2, _b2;
        const q = Math.round(+((_a2 = $$("[data-fxq]").find((x) => x.dataset.fxq === k)) == null ? void 0 : _a2.value)), p = Math.round(+((_b2 = $$("[data-fxp]").find((x) => x.dataset.fxp === k)) == null ? void 0 : _b2.value));
        if (!(q >= 5 && q <= 150 && p >= 5 && p <= 150)) bad = bad || k.split("|")[1];
        z[k] = { ...f, q, p };
      });
      if (bad) return toast(`راجع وقت «${bad}»: لازم من 5 لـ 150 دقيقة`);
      const fix = { ...TFIX, z, at: Date.now(), by: ME.name || "" };
      try {
        await B.set("config", "times", { fix }, "fields");
        TFIX = fix;
        toast("اتحفظت الأوقات ✅");
      } catch (e) {
        toast("ما اتحفظش: " + (e.message || e));
      }
    };
    $("#rsave").onclick = () => {
      const rb = {};
      $$("[data-rtb]").forEach((i) => {
        const v = toEn(i.value).split(/[,،\s]+/).map(Number).filter((x) => x > 0);
        if (v.length) rb[i.dataset.rtb] = v;
      });
      if (!rb["فيصل"]) return;
      fire(B.set("config", "main", { rates: rb["فيصل"], ratesBr: rb }, true));
      toast("اتحفظ ✅");
    };
    $("#cgo").onclick = async () => {
      const p = $("#cp").value;
      if (!confirm(`مسح كل صور الريسيت لفترة ${periodLabel(p)}؟ مش هينفع ترجع.`)) return;
      const l = await B.query("photos", [["period", "==", p]]);
      for (const x of l) await B.del("photos", x.id);
      toast(`اتمسح ${l.length} صورة`);
    };
  }
  const origRender = render;
  render = function(force) {
    if (tab === "settings" && built === "settings" && !force) {
      settingsUsersHook && settingsUsersHook();
      return;
    }
    origRender(force);
  };
  render(true);
}
boot();
