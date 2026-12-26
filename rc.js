// 🧾 25 Dec 2026 (د. خالد): يقص ورقة الريسيت من الصورة ويفردها على أبيض — للعرض عند العميل بس، الصورة الأصلية محفوظة زي ما هي
export async function cleanReceipt(src) {
  const im = new Image(); im.src = src; await im.decode();
  const { max, min, hypot, abs, round } = Math, W = im.width, H = im.height, k = 210 / max(W, H), w = round(W * k), h = round(H * k), n = w * h;
  const cx2 = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return [c, c.getContext('2d', { willReadFrequently: true })]; };
  const [, g] = cx2(w, h); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
  const D = g.getImageData(0, 0, w, h).data, L = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const r = D[i * 4], q = D[i * 4 + 1], b = D[i * 4 + 2], a = max(r, q, b), z = min(r, q, b); L[i] = max(0, z - (a - z) * .6); }
  const run = (A, R, fn) => { const B = new Uint8Array(n), C = new Uint8Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = A[y * w + x]; for (let d = -R; d <= R; d++) { const X = x + d; if (X >= 0 && X < w) v = fn(v, A[y * w + X]); } B[y * w + x] = v; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = B[y * w + x]; for (let d = -R; d <= R; d++) { const Y = y + d; if (Y >= 0 && Y < h) v = fn(v, B[Y * w + x]); } C[y * w + x] = v; } return C; };
  const mx = (a, b) => a > b ? a : b, mn = (a, b) => a < b ? a : b;
  const E = run(run(L, 3, mx), 3, mn); // يشيل الكتابة ويسيب لون الورق
  const hs = new Float64Array(256); for (const v of E) hs[v]++;
  let sum = 0; for (let i = 0; i < 256; i++) sum += i * hs[i];
  let wb = 0, sb = 0, best = 0, th = 128; for (let i = 0; i < 256; i++) { wb += hs[i]; if (!wb || wb === n) continue; sb += i * hs[i]; const v = wb * (n - wb) * (sb / wb - (sum - sb) / (n - wb)) ** 2; if (v > best) { best = v; th = i; } }
  const inter = (a, b, c, d) => { const A = b[0] - a[0], B = b[1] - a[1], C = d[0] - c[0], F = d[1] - c[1], z = A * F - B * C; if (abs(z) < 1e-6) return null; const t = ((c[0] - a[0]) * F - (c[1] - a[1]) * C) / z; return [a[0] + t * A, a[1] + t * B, t]; };
  const ar = Q => abs(Q.reduce((s, p, i) => { const q = Q[(i + 1) % Q.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  let win = null, lo = null;
  for (const dt of [0, 12, 24, 36, -14, 48]) {
    const T = th + dt; if (T < 30 || T > 245) continue;
    let M = new Uint8Array(n); for (let i = 0; i < n; i++) M[i] = E[i] > T ? 1 : 0; M = run(run(M, 4, mn), 4, mx);
    const lab = new Int32Array(n), st = []; let id = 0, bl = 0, bs = 0; const push = q => { if (M[q] && !lab[q]) { lab[q] = id; st.push(q); } };
    for (let i = 0; i < n; i++) if (M[i] && !lab[i]) { id++; let s = 0, cx = 0, cy = 0; push(i); while (st.length) { const p = st.pop(), x = p % w, y = (p / w) | 0; s++; cx += x; cy += y; if (x > 0) push(p - 1); if (x < w - 1) push(p + 1); if (y > 0) push(p - w); if (y < h - 1) push(p + w); }
      const sc = s * (1 - hypot(cx / s / w - .5, cy / s / h - .5)); if (sc > bs) { bs = sc; bl = id; } }
    if (!bl) continue;
    const P = []; let area = 0; for (let y = 0; y < h; y++) { let a = -1, b = -1; for (let x = 0; x < w; x++) if (lab[y * w + x] === bl) { area++; if (a < 0) a = x; b = x; } if (a >= 0) P.push([a, y], [b + 1, y], [a, y + 1], [b + 1, y + 1]); }
    P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const hf = Q => { const R = []; for (const p of Q) { while (R.length > 1 && cr(R[R.length - 2], R[R.length - 1], p) <= 0) R.pop(); R.push(p); } R.pop(); return R; };
    const U = [...hf(P), ...hf([...P].reverse())];
    while (U.length > 4) { let bi = -1, ba = 1e9, bp = null; const m = U.length; for (let i = 0; i < m; i++) { const p = inter(U[(i - 1 + m) % m], U[i], U[(i + 2) % m], U[(i + 1) % m]); if (!p || p[2] < 1) continue; const s = ar([U[i], p, U[(i + 1) % m]]); if (p[0] < -w * .12 || p[0] > w * 1.12 || p[1] < -h * .12 || p[1] > h * 1.12) continue; if (s < ba) { ba = s; bi = i; bp = p; } } if (bi < 0) break; U[bi] = [bp[0], bp[1]]; U.splice((bi + 1) % U.length, 1); }
    if (U.length !== 4) continue;
    const fill = area / ar(U), A = area / n, sd = i => hypot(U[i][0] - U[(i + 1) % 4][0], U[i][1] - U[(i + 1) % 4][1]), e1 = sd(0) + sd(2), e2 = sd(1) + sd(3), asp = max(e1, e2) / min(e1, e2), xs = U.map(p => p[0]), ys = U.map(p => p[1]), bh = max(...ys) - min(...ys), bw = max(...xs) - min(...xs);
    if ((bw > bh && (asp > 2.1 || bh < h * .55)) || asp > 4.2) continue; // حتة من الورقة مش الورقة كلها
    if (A > .12 && fill > .6 && (!lo || (fill > lo.fill + .04 && A > lo.A * .5))) lo = { U, fill, A, lab, bl };
    let ang = 0; for (let i = 0; i < 4; i++) { const a = U[(i + 3) % 4], b = U[i], d = U[(i + 1) % 4], u = [a[0] - b[0], a[1] - b[1]], v = [d[0] - b[0], d[1] - b[1]]; ang = max(ang, abs(Math.acos((u[0] * v[0] + u[1] * v[1]) / (hypot(...u) * hypot(...v))) * 180 / Math.PI - 90)); }
    const sc = fill - ang / 90 * .35; if (A > .1 && fill > .84 && ang < 24 && (!win || sc > win.sc + .03)) win = { sc, U, fill, A, lab, bl };
  }
  if (!win) { if (!lo || lo.A > .93 || lo.A < .2 || lo.fill < .82) return null; let X0 = w, X1 = 0, Y0 = h, Y1 = 0; for (let i = 0; i < n; i++) if (lo.lab[i] === lo.bl) { const x = i % w, y = i / w | 0; X0 = mn(X0, x); X1 = mx(X1, x); Y0 = mn(Y0, y); Y1 = mx(Y1, y); } win = { ...lo, U: [[X0, Y0], [X1 + 1, Y0], [X1 + 1, Y1 + 1], [X0, Y1 + 1]] }; }
  let U = win.U; const mcx = U.reduce((s, p) => s + p[0], 0) / 4, mcy = U.reduce((s, p) => s + p[1], 0) / 4;
  U.sort((a, b) => Math.atan2(a[1] - mcy, a[0] - mcx) - Math.atan2(b[1] - mcy, b[0] - mcx)); let si = 0, sv = 1e9; U.forEach((p, i) => { if (p[0] + p[1] < sv) { sv = p[0] + p[1]; si = i; } }); U = [0, 1, 2, 3].map(i => U[(si + i) % 4]);
  const di = (a, b) => hypot(a[0] - b[0], a[1] - b[1]) / k; let ow = (di(U[0], U[1]) + di(U[3], U[2])) / 2, oh = (di(U[0], U[3]) + di(U[1], U[2])) / 2; const S = min(1.4, 1050 / max(ow, oh)); ow = round(ow * S); oh = round(oh * S);
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = U.map(p => [p[0] / k, p[1] / k]), dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, de = dx1 * dy2 - dx2 * dy1, G = (sx * dy2 - dx2 * sy) / de, K = (dx1 * sy - sx * dy1) / de, a = x1 - x0 + G * x1, b = x3 - x0 + K * x3, d = y1 - y0 + G * y1, e = y3 - y0 + K * y3;
  // مكان الورقة بالظبط (اللي بره يبقى أبيض)
  const m = Uint8Array.from(win.lab, v => v === win.bl ? 1 : 0), F = new Uint8Array(n);
  for (let y = 0; y < h; y++) { let p = -1, q = -1; for (let x = 0; x < w; x++) if (m[y * w + x]) { if (p < 0) p = x; q = x; } for (let x = p; p >= 0 && x <= q; x++) F[y * w + x] = 1; }
  for (let x = 0; x < w; x++) { let p = -1, q = -1; for (let y = 0; y < h; y++) if (m[y * w + x]) { if (p < 0) p = y; q = y; } for (let y = 0; y < h; y++) if (!(p >= 0 && y >= p && y <= q)) F[y * w + x] = 0; }
  // أمان: لو جزء من الكتابة بره القصّة، نعرض الصورة الأصلية بدل ما نضيّع سطر
  const inQ = (x, y) => { let c = 0; for (let i = 0; i < 4; i++) c += cr(U[i], U[(i + 1) % 4], [x, y]) >= 0 ? 1 : -1; return abs(c) === 4; };
  let ink = 0, kept = 0; for (let i = 0; i < n; i++) if (E[i] > th * .8 && E[i] - L[i] > E[i] * .22) { ink++; if (F[i] && inQ(i % w + .5, (i / w | 0) + .5)) kept++; }
  cleanReceipt.last = { ink: +(ink / n).toFixed(3), kept: +(kept / max(1, ink)).toFixed(2) }; if (kept < n * .012 || kept < ink * .8) return null;
  const PP = run(F, 1, mn), [, fg] = cx2(W, H); fg.drawImage(im, 0, 0); const I = fg.getImageData(0, 0, W, H).data, [o, og] = cx2(ow, oh), O = og.createImageData(ow, oh), R = O.data, PM = new Uint8Array(ow * oh);
  for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) { const u = (x + .5) / ow, v = (y + .5) / oh, z = G * u + K * v + 1, X = (a * u + b * v + x0) / z - .5, Y = (d * u + e * v + y0) / z - .5, i = (y * ow + x) * 4; R[i + 3] = 255; if (X < 0 || Y < 0 || X >= W - 1 || Y >= H - 1) { R[i] = 255; continue; }
    const xi = X | 0, yi = Y | 0, fx = X - xi, fy = Y - yi, p = (yi * W + xi) * 4, q = p + W * 4, px = t => min(I[t], I[t + 1], I[t + 2]); PM[y * ow + x] = PP[mn(h - 1, (Y * k) | 0) * w + mn(w - 1, (X * k) | 0)]; R[i] = (px(p) * (1 - fx) + px(p + 4) * fx) * (1 - fy) + (px(q) * (1 - fx) + px(q + 4) * fx) * fy; }
  // نوحّد الإضاءة: الضل يروح والورقة تبقى بيضا
  const bw = max(6, round(ow / 28)), bh = max(6, round(oh / 28)), B = new Float32Array(bw * bh);
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const v = []; for (let y = (j * oh / bh) | 0; y < ((j + 1) * oh / bh | 0); y += 2) for (let x = (i * ow / bw) | 0; x < ((i + 1) * ow / bw | 0); x += 2) if (PM[y * ow + x]) v.push(R[(y * ow + x) * 4]); v.sort((p, q) => p - q); B[j * bw + i] = v.length > 8 ? v[(v.length * .8) | 0] : 0; }
  const good = [...B].filter(Boolean).sort((p, q) => p - q), med = good[good.length >> 1] || 200; for (let i = 0; i < B.length; i++) B[i] = max(B[i] || med, med * .6);
  for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) { const q = y * ow + x, p = q * 4; if (!PM[q]) { R[p] = R[p + 1] = R[p + 2] = 255; continue; } const gx = mn(bw - 1.001, mx(0, x / ow * bw - .5)), gy = mn(bh - 1.001, mx(0, y / oh * bh - .5)), i0 = gx | 0, j0 = gy | 0, fx = gx - i0, fy = gy - j0, l = (B[j0 * bw + i0] * (1 - fx) + B[j0 * bw + i0 + 1] * fx) * (1 - fy) + (B[(j0 + 1) * bw + i0] * (1 - fx) + B[(j0 + 1) * bw + i0 + 1] * fx) * fy; R[p] = R[p + 1] = R[p + 2] = round(20 + 235 * mn(1, mx(0, (R[p] / l - .48) / .4))); }
  og.putImageData(O, 0, 0); return o.toDataURL('image/jpeg', .85);
}
// 🔄 26 Dec 2026 (د. خالد): لو المندوب صوّر الريسيت مقلوب أو بالجنب نعدله — الباركود دايمًا في آخر الريسيت، فمكانه بيقول الاتجاه. مش متأكدين = الصورة تفضل زي ما هي
export async function uprightReceipt(src) {
  const im = new Image(); im.src = src; await im.decode(); const s = 900 / Math.max(im.width, im.height), w = Math.round(im.width * s), h = Math.round(im.height * s), c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); const D = g.getImageData(0, 0, w, h).data, G = (x, y) => D[(y * w + x) * 4 + 1];
  const N = 12, bw = w / N | 0, bh = h / N | 0, X = new Float32Array(bw * bh), Y = new Float32Array(bw * bh);
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { let a = 0, b = 0; for (let y = j * N; y < j * N + N && y < h - 1; y++) for (let x = i * N; x < i * N + N && x < w - 1; x++) { a += Math.abs(G(x + 1, y) - G(x, y)); b += Math.abs(G(x, y + 1) - G(x, y)); } X[j * bw + i] = a / 144; Y[j * bw + i] = b / 144; }
  const find = (A, B, cw, ch) => { let k = { s: 0, x: .5, y: .5 }; for (let j = 0; j + ch <= bh; j++) for (let i = 0; i + cw <= bw; i++) { let q = 0; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const p = (j + y) * bw + i + x; q += A[p] - 1.6 * B[p]; } q /= cw * ch; if (q > k.s) k = { s: q, x: (i + cw / 2) / bw, y: (j + ch / 2) / bh }; } return k; };
  const H = find(X, Y, 12, 2), V = find(Y, X, 2, 12); let r = 0;
  if (H.s >= V.s) { if (H.s > 25 && H.s > V.s * 1.3 && H.y < .4) r = 180; } else if (V.s > 25 && V.s > H.s * 1.3) { if (V.x < .4) r = 270; else if (V.x > .6) r = 90; }
  uprightReceipt.last = { r, H, V }; if (!r) return src;
  const o = document.createElement('canvas'), t = r !== 180; o.width = t ? im.height : im.width; o.height = t ? im.width : im.height; const q = o.getContext('2d'); q.translate(o.width / 2, o.height / 2); q.rotate(r * Math.PI / 180); q.drawImage(im, -im.width / 2, -im.height / 2); return o.toDataURL('image/jpeg', .88);
}
