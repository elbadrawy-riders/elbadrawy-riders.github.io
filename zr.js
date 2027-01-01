// 🔤 1 Jan 2027 (فكرة د. خالد): حرف المنطقة من خانة العنوان في ريسيت الحدايق. الخط ثابت من الطابعة، فالمقارنة بالشكل بالظبط — أي حاجة مش معروفة = من غير قراية
const DG = new Set('fcxcz1 kzxzlh 1vn06vl wzsa3i bnnzv7 nrie7j 12mrm8w 1u3e7x6 8br3pq 147yk68 hy6fnf 1l8xqu grbpcc a6abuc 1c0xki9 d1119e 2kkra3 7jo10n 1mxo049 19c9a5u'.split(' '));
const MP = Object.fromEntries('185h2a7=ط;ucmub3=ط;1yyexjo=ز;7ic3n5=ز;1f9gk72=ك;b7cn93=ك;xg8e30=أ;33fxuc=ص;1o11y05=ص;161qen2=ح;1ncxz2v=ح;uu0k14=د;19umn4y=د;1x6s3sy=و;1ipomsu=هـ;145hf16=هـ;wzzwf6=هـ;o29l0y=ع;gosq6n=ع;1rinbx7=م;qmw4ge=م;nej6pt=س;82dvto=ب;1eabe2b.4fd3ov=ل;1q53qpp.kasoln=ل;1jad2l7.4fd3ov=ل;2yl1fr.3hfh7m=أ;19umn4y.2yl1fr.1eabe2b.4fd3ov=د;tg7egc.1e22096=هـ;1rxdn5q.ccatob.ndgygs=ن;kflddk.ccatob.adscbg=ن;1nhfaei.ccatob.adscbg=ن;ew1xku.qrtsv3=مساكن الكهربا;14m8lud.1viup3j=مساكن الكهربا;1wb9zlr=اكتوبر'.split(';').map(s => s.split('=')));
const MK = new Set(['kaw0nm', '7kt63a', '14dwtc1']); // كلمة «منطقة»
// 1 Jan 2027: أشكال اتعلّمت من ريسيتات حقيقية (أ، هـ، أكتوبر، الاستثماري، مساكن الشباب)
MP['13ne0x4'] = 'أ'; MP.yxrs3s = 'هـ';
const LG = { '13ne0x4.18xvt6u': 'اكتوبر', 'xg8e30.18xvt6u': 'اكتوبر', 'lque9l.mjxvm3': 'اكتوبر', ksjbpb: 'اكتوبر', 'xg8e30.1i2wvoq.1xxaolu.1gl287r': 'الاستثماري', 'xg8e30.7wpbug.1j31b9r': 'مساكن الشباب' };
const H = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
export async function readZone(src) {
  const im = new Image(); im.src = src; await im.decode(); const W = im.width; if (W !== 1152 || im.height < 640) return '';
  const c = document.createElement('canvas'); c.width = W; c.height = 640; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, W, 640); g.drawImage(im, 0, 0);
  const D = g.getImageData(0, 0, W, 640).data, B = (x, y) => D[(y * W + x) * 4] < 128;
  const row = y => { let n = 0; for (let x = 200; x < 1000; x += 4) if (B(x, y)) n++; return n > 190; };
  let yt = 0; for (let y = 400; y < 560; y++) if (row(y)) { yt = y; break; } if (!yt) return ''; while (row(yt)) yt++;
  const edge = x => { let n = 0; for (let y = yt + 4; y < yt + 40; y++) if (B(x, y)) n++; return n > 34; };
  let xr = W - 1; for (let x = W - 1; x > 900; x--) if (edge(x)) { xr = x; break; } while (edge(xr)) xr--;
  const ws = []; let w = null, cur = null, gap = 0, n = 0; const end = () => { if (!cur) return; let a = 44, b = 0; cur.forEach(s => { const i = s.indexOf('1'), j = s.lastIndexOf('1'); if (i < a) a = i; if (j > b) b = j; }); w.push(H(cur.map(s => parseInt(s.slice(a, b + 1).padEnd(44, '0'), 2).toString(36)).join('.'))); cur = null; };
  for (let x = xr - 1; x > xr - 420 && n < 15; x--) { let s = ''; for (let y = yt + 2; y < yt + 46; y++) s += B(x, y) ? '1' : '0';
    if (s.includes('1')) { if (!cur) { if (!w || gap >= 8) { w = []; ws.push(w); } cur = []; n++; } cur.push(s); gap = 0; } else { end(); gap++; } }
  end(); let dig = false, mk = false;
  for (const wd of ws.slice(0, 7)) { const a = wd.slice(); let had = false; while (a.length && DG.has(a[0])) { a.shift(); had = true; } const s = a.join('.'); if (!s) { dig = true; continue; }
    const l = MP[s]; if (l && (wd === ws[0] || had || mk || (dig && l !== 'د' && l !== 'أ'))) return l; mk = MK.has(s); dig = false; }
  for (const wd of ws.slice(0, 8)) { const l = LG[wd.join('.')]; if (l) return l; }
  return '';
}
