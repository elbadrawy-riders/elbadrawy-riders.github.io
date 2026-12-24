# printer watcher: test reading of the receipt total, log only (24 Dec 2026)
$ErrorActionPreference = 'Stop'
$Dir = Join-Path $env:ProgramData 'ElbadrawyPrint'; $T = 'ElbadrawyPrintBridge'; $wp = Join-Path $Dir 'watcher.ps1'; $bk = Join-Path $Dir 'watcher.bak_val.ps1'
$u8 = New-Object Text.UTF8Encoding($true)
$cs = @'
using System; using System.Collections.Generic; using System.Text;
public class ElbVal {
  static readonly string[] T = new string[] { "058000FFFF0000FF0000FF00FF0000FF0F00000000FF00000000FF00000000FF00000000FF00000000FF00000000FF00000000FF00000000FF00000000FF00000000F0FF0000FF00FF0000FF0000FFFF000",
"06000FFFFFF000FFFFFFFF00FF0000FF0FF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FF0FF0000FF00FFFFFFFF000FFFFFF00",
"06000FFFFFF000FFFFFFFF00FFF00FFF0FFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFF0FFF00FFF00FFFFFFFF000FFFFFF00",
"062000FFFF0000FFFFFFFF00FFF00FFF0FFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFFFFF0000FFF0FFF00FFF00FFFFFFFF0000FFFF000",
"067004BFFB40007FEAAEF602FE1001EF28F700008F6CF300003FBEF000001FDFF000000FFFC000000FFFC000000FFFF000000FFEF000001FDCF300004FA8F700009F62FE1001FF106FFAAFF40004BFFB300",
"067004CFFB40007FFFFFF603FFE67FFF29FF5007FF6CFF1003FFBEFF0000FFDFFD0000FFEFFD0000FFFFFD0000FFFFFD0000FFEEFF0000FFDCFF1003FFA8FF5007FF62FFE77FFF106FFFFFF40004BFFB300",
"067008FFFF00000FFFFFF000FFFFFFFF00FF0000FF0FF800008FFFF800008FFFF800008FFFF800008FFFF800008FFFF800008FFFF800008FFFFC0000CF80FF0000FF00FFFFFFFF000FFFFFF00000FFFF800",
"071008FFFF00000FFFFFF000FFFFFFFF00FF0000FF00FF0000FF0FF800008FFFF800008FFFF800008FFFF800008FFFF800008FFFF800008FFFF800008FFFFF0000FF00FF0000FF00FF000000000F0000000",
"133000000FFFF000000FFFF0000FFFFFFFFFFFFFFFFFFFF00FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF",
"142000000FFFF0000FFFFFF0000FFFFFF00FFFFFFFFFFFF00FFFFFF0000FFFFFF0000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF000000FFFF",
"1630008FF300001CFFF30004FE5FF30006B10FF30001000FF30000000FF30000000FF30000000FF30000000FF30000000FF30000000FF30000000FF30000000FF30000000FF3000CCCCFFDCCCFFFFFFFFFF",
"166002CFF800007FFFF8000CFFEFF8000FE56FF8000A106FF80000006FF80000006FF80000006FF80000006FF80000006FF80000006FF80000006FF80000006FF80005559FFB555FFFFFFFFFFFFFFFFFFFF",
"258000FFFFFF00FF0000FF00FF0000FF0F00000000F000000000F000000000F000000000F0000000FF00000000FF0000000F000000000F0000000FF0000000F0000000FF00000000FF0000000FFFFFFFFFF",
"26000FFFFFF000FFFFFFFF00FF00000FFFF000000FF00000000FF00000000FF00000000F00000000FF00000000FF0000000FF000000FFF000000FFF000000FF0000000FF0000000FFFFFFFFFFFFFFFFFFFF",
"26000FFFFFF000FFFFFFFF0FFF0000FFFFFF0000FFF0000000FFF0000000FFF000000FFF00000FFFFF00000FFFFF0000FFFFF00000FFFF00000FFFF00000FFFFF00000FFF000000FFFFFFFFFFFFFFFFFFFF",
"265007DFFD7000CFEAAEFB08FB0001EF5CF300007F923000005F900000008F80000001FE1000000CF6000001CF9000003DF7000003FF5000001EF4000000DF30000008F80000000EFDCCCCCCCFFFFFFFFFF",
"26700FFFFF0000FFFFFFFF00FFFFFFFF0FFFF000FFFFF00000FFF0000000FFF0000000FFF000000FFF000000FFFF00000FFF0000000FFF00000FFFF00000FFF000000FFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
"269007CFFD7000BFFFFFFD05FFF87EFF7BFF6005FFB5891002FFD0000006FFA000001EFF400000CFFC00000BFFE10001BFFC10001EFFB00000AFFC000004FFE100000DFFDAAAAAAFFFFFFFFFFFFFFFFFFFF",
"36000FFFFFF000FFFFFFFF0FFF0000FFFFFF0000FFF0000000FFF000000FFFF000FFFFFF0000FFFFFF0000FFFFFF0000000FFFF0000000FFF0000000FFFFFF0000FFFFFF0000FFF0FFFFFFFF000FFFFFF00",
"366006CFFD7000CFEAAEFC07FB0000CF6BF300005FA22000005FA00000009F60000018FE10009FFF80000059BFFA00000000AF900000001FE45000000FFEF200001FFAFA00009FB1DFEAADFE2007CFFD910",
"369006CFFD7000AFFFFFFD05FFE77EFF6AFF3004FFA4580001FFA0000004FF7000368FFE10008FFF9000008FFFFB0000003AFF90000000EFE8880000CFFDFF2001FFF8FFE88DFFB0CFFFFFFE2007DFFD910",
"4670000000F00000000FF0000000FFF0000000FFF000000FFFF00000FF0FF0000FF00FF0000FF00FF0000FF00FF000FF000FF00FF0000FF00FFFFFFFFFFFFFFFFFFFF000000FF00000000FF00000000FF00",
"472000000FF8000000FFF8000008FFF800000CFFF80000FF0FF8000FF80FF8000FF80FF8008FF00FF800FF000FF80FF0000FF80FFFFFFFFFFFFFFFFFFFF000000FF80000000FF80000000FF80000000FF80",
"472000001EF20000009FF2000003FDF200000DD8F200006F48F20000EB08F20008F208F2002F8008F200BE0008F204F60008F20DD33339F53FFFFFFFFFF666666BF860000008F200000008F200000008F20",
"47700000DFF4000005FFF400000EFFF400007FAFF40000EF4FF40006F92FF4000EF22FF4008F902FF401FF102FF409F8002FF40FFA99AFFB9FFFFFFFFFFCCCCCDFFDC000002FF40000002FF40000002FF40",
"56700FFFFFFF000FFFFFFF00FFFFFFFF00FF00000000FFFFFF8000FFFFFFF00FFFFFFFFF0FFF0000FF000000008FF00000008FF00000008FFFF800008FF0FF0000FF00FFFFFFFF000FFFFFF00008FFFF000",
"5682FFFFFFFF24FDAAAAAA15F800000005F800000006F800000008F514530008FBFFFFD309FF966BFF25940000BF800000003FD00000000FF00000001FECF100005FBAFA0002DF41EFECCFF90009DFFB400",
"5702FFFFFFFF54FFFFFFFF55FF73333315FF40000006FF20000008FF48A95008FFFFFFFA09FFFEEFFF6AFF6008FFC0000000EFF0000000DFF3440000DFFEFE1003FFC9FFD89FFF60CFFFFFFA0009DFFC600",
"658000FFFF0000FF0000FFF0FF0000FFFF00000000FF000000000F00FFFF000F00FFFF000FFF0000FF0F00000000FF00000000FF00000000FF00000000FF00000000F0FF0000FF00FF0000FF0000FFFF000",
"660000FFFFF0000FFFFFFF00FF0000FFF0FF00000FFFF00000000FF0FFFFF00FFFFFFFFF0FFF0000FFFFFF0000FFFFF000000FFFF000000FFFF000000FFFF000000FF0FF0000FF00FFFFFFFF0000FFFFF00",
"665002AEFE80002EFBADFB00DF3000AF64FA00002519F40000000CF10464000EF3EFFFE40FFE8338FF3FF700006FBFF300000FFDF200000DFBF300000EF6F800002FD1FE1000CF705FFBADFB0003BFFD700",
"667000FFFF800008FFFFFF000FFFFFFF00FF8000CFFFF80000000FF80000000FF8FFFF800FFFFFFFF00FFFFFFFFF0FFF0000FFFFF800008FF8F800008FF0FF0000FFF0FFFFFFFF000FFFFFF00000FFFF800",
"6680019EFD80003EFFFFFC00DFFA6DFF54FFB004EC58FF4000000CFF0032000DFF3DFFE40EFFFFFFFF4FFFC21AFFBDFF4001FFFDFF2000CFFAFF3000DFF5FF9003FFD0EFF86DFF804FFFFFFD1002AEFD800",
"760FFFFFFFFFFFFFFFFFFFF00000000F00000000FF0000000FF00000000FF000000FFF0000000FFF0000000FFF000000FFF0000000FFF0000000FFF000000FF00000000FF00000000FF00000000FF000000",
"762FFFFFFFFFFFFFFFFFFFF0000000FFF000000FFF000000FFF0000000FFF000000FFF0000000FFF000000FFF0000000FFF0000000FFF0000000FFF000000FFF0000000FFF0000000FFF0000000FFF00000",
"766FFFFFFFFFFCCCCCCCCFF00000007F50000002FB0000000AF30000002FA0000000BF20000004FA0000000AF30000000FE00000005F80000000AF40000000EF00000001FE00000002FD00000004FB00000",
"767FFFFFFFFFFFFFFFFFFFFAAAAAAAEFF0000004FF8000000EFE1000006FF6000000EFD0000008FF5000000EFE0000007FF7000000EFF1000002FFC0000006FF90000009FF6000000BFF5000000DFF20000",
"767FFFFFFFFFFFFFFFFFFFFFFFFFFFFFF0000008FF800000FFF0000000FF8000000FFF8000000FFF0000000FFF000000FFF0000000FFF0000000FFF0000008FF00000008FF00000008FF00000008FF00000",
"867006DFFC6000BFC88CFA06FB0000CF5AF500008F89F500007F85FA0000BF40CF9339FA000BFFFFA001DF8338FE18F700007F8DF100002FDFF000000FDDF200003FC9F900009F81DFC88CFC1007DFFD700",
"867008FFFF8000FFFFFFFF00FFFFFFFF0FFC0000CFFFF800008FFFFF0000FFF0FFFFFFFF000FFFFFF000FFFFFFFF0FFF0000FFFFF800008FFFF800008FFFFF0000FFF0FFFFFFFF000FFFFFF00008FFFF800",
"869007DFFD7000DFFFFFFC06FFB33CFF6AFF3003FFAAFF2002FFA6FF4005FF61EFE77EFE001CFFFFC101DFFCCFFD19FF4005FF9EFD0000EFEFFD0000DFFEFE0000FFEAFFA33AFFA2EFFFFFFD1019DFFD910",
"965007DFFB3001CFDABFF508FA0003FE0DF200008F6FE000003FBFD000000FEFF000003FFBF50000AFF4FF512AEEF08FFFFE3FE00389711FC00000004F83710000CF38F80005FC01EFBABFE2001AEFE9100",
"967008FFFF00000FFFFFF000FFFFFFFF0FFC0000CF0FF800008FFFF800008FFFFF0000FFF0FFFFFFFFF00FFFFFFFF008FFFF8FF00000008FF8840000CF8FFF000FFF00FFFFFFF000FFFFFF800008FFFF000",
"968007CFFB5000BFFFFFF807FFE78FFF2CFF5007FF8FFF0001FFCFFF0000FFEDFF2002FFFAFFB12BFFF2FFFFFFFFF06FFFF7CFF0015610EFD0010002FFA8FF4009FF55FFE69FFE00BFFFFFF40008DFEA200" };
  class C { public int x0, y0, x1, y1, n; public char d; public double s; public int H { get { return y1 - y0 + 1; } } public int W { get { return x1 - x0 + 1; } } }
  public static bool Dbg; static int W, H; static byte[][] R;
  static bool P(int x, int y) { byte[] r = R[y]; int i = x >> 3; return i < r.Length && (r[i] & (0x80 >> (x & 7))) != 0; }
  static void Load(byte[] b) {
    List<byte[]> l = new List<byte[]>(); int i = 0; W = 0;
    while (i + 2 < b.Length) {
      if (i + 7 < b.Length && b[i] == 0x1b && b[i+1] == 0x48 && b[i+2] == 0x4a && b[i+3] == 0x42 && b[i+4] == 0x4c && b[i+5] == 0x4b) {
        int n = b[i + 6]; if (i + 7 + n > b.Length) break; byte[] r = new byte[n]; Array.Copy(b, i + 7, r, 0, n); l.Add(r); if (n * 8 > W) W = n * 8; i += 7 + n; }
      else if (i + 8 < b.Length && b[i] == 0x1d && b[i+1] == 0x76 && b[i+2] == 0x30 && b[i+3] < 4) {
        int n = b[i+4] + 256 * b[i+5], q = b[i+6] + 256 * b[i+7]; if (n < 1 || n > 200 || q < 1 || (long)i + 8 + (long)n * q > b.Length) { i++; continue; }
        for (int k = 0; k < q; k++) { byte[] r = new byte[n]; Array.Copy(b, i + 8 + k * n, r, 0, n); l.Add(r); } if (n * 8 > W) W = n * 8; i += 8 + n * q; }
      else if (b[i] == 0x1b && b[i+1] == 0x4a) { for (int k = 0; k < b[i+2]; k++) l.Add(new byte[0]); i += 3; }
      else i++;
    }
    R = l.ToArray(); H = R.Length;
  }
  static void Cls(C c, bool[] m, int mw) {
    double[] g = new double[160]; double fx = c.W / 10.0, fy = c.H / 16.0;
    for (int gy = 0; gy < 16; gy++) for (int gx = 0; gx < 10; gx++) {
      double a = 0, t = 0; double X0 = gx * fx, X1 = X0 + fx, Y0 = gy * fy, Y1 = Y0 + fy;
      for (int y = (int)Y0; y < Y1 && y < c.H; y++) for (int x = (int)X0; x < X1 && x < c.W; x++) {
        double w = (Math.Min(X1, x + 1) - Math.Max(X0, x)) * (Math.Min(Y1, y + 1) - Math.Max(Y0, y)); if (w <= 0) continue; t += w; if (m[y * mw + x]) a += w; }
      g[gy * 10 + gx] = t > 0 ? a / t * 15 : 0; }
    double b1 = 9e9, b2 = 9e9; char d1 = '?'; double ar = 100.0 * c.W / c.H;
    foreach (string t in T) { double e = 0; for (int k = 0; k < 160; k++) { double v = g[k] - Convert.ToInt32(t.Substring(3 + k, 1), 16); e += v * v; }
      e = Math.Sqrt(e / 160) + Math.Abs(ar - int.Parse(t.Substring(1, 2))) * 0.08;
      if (e < b1) { if (t[0] != d1) b2 = b1; b1 = e; d1 = t[0]; } else if (e < b2 && t[0] != d1) b2 = e; }
    c.d = d1; c.s = b1; if (b1 > 6.2 || b2 - b1 < 0.25) c.d = '?'; if (Dbg) Console.WriteLine(c.x0 + "," + c.y0 + " " + c.W + "x" + c.H + " " + d1 + " " + b1.ToString("0.0") + " " + b2.ToString("0.0"));
  }
  public static List<string> Runs(byte[] b) {
    Load(b); List<C> L = new List<C>(); bool[] seen = new bool[W * H]; int[] st = new int[W * H];
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { if (seen[y * W + x] || !P(x, y)) continue;
      int sp = 0; st[sp++] = y * W + x; seen[y * W + x] = true; C c = new C { x0 = x, x1 = x, y0 = y, y1 = y }; List<int> px = new List<int>();
      while (sp > 0) { int q = st[--sp], qx = q % W, qy = q / W; px.Add(q); if (qx < c.x0) c.x0 = qx; if (qx > c.x1) c.x1 = qx; if (qy < c.y0) c.y0 = qy; if (qy > c.y1) c.y1 = qy;
        for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { int nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; int z = ny * W + nx; if (!seen[z] && P(nx, ny)) { seen[z] = true; st[sp++] = z; } } }
      c.n = px.Count; if (c.H > 60 || c.W > 60) continue;
      if (c.H >= 10 && c.H <= 40 && c.W >= 3 && c.W <= c.H) { bool[] m = new bool[c.W * c.H]; foreach (int q in px) m[(q / W - c.y0) * c.W + (q % W - c.x0)] = true; Cls(c, m, c.W); L.Add(c); }
      else if (c.H >= 1 && c.H <= 5 && c.W >= 1 && c.W <= 5 && c.n >= 2) { c.d = '.'; L.Add(c); } }
    L.Sort(delegate(C p, C q) { return p.x0.CompareTo(q.x0); }); bool[] u = new bool[L.Count]; List<string> o = new List<string>();
    for (int i = 0; i < L.Count; i++) { if (u[i] || L[i].d == '.') continue; List<C> r = new List<C>(); r.Add(L[i]); u[i] = true; C last = L[i]; int h = L[i].H, bt = L[i].y1;
      for (int j = i + 1; j < L.Count; j++) { if (u[j]) continue; C c = L[j]; if (c.x0 - last.x1 > h * 0.55) break; if (c.x0 <= last.x0 || c.x0 < last.x1 - 1) continue;
        if (Math.Abs(c.y1 - bt) > 1 + h / 12) continue; if (c.d != '.' && Math.Abs(c.H - h) > 1 + h / 10) continue; r.Add(c); u[j] = true; last = c; }
      StringBuilder s = new StringBuilder(); double w = 0; foreach (C c in r) { s.Append(c.d); if (c.d != '.') w = Math.Max(w, c.s); }
      o.Add(s + "|" + r[0].x0 + "|" + r[0].y0 + "|" + h + "|" + last.x1 + "|" + w.ToString("0.0")); }
    return o;
  }
  static bool Clean(int x0, int y0, int h, int x1) { int g = Math.Max(4, h / 2); for (int y = y0; y < y0 + h && y < H; y++) for (int k = 1; k <= g; k++) { if (x0 - k >= 0 && P(x0 - k, y)) return false; if (x1 + k < W && P(x1 + k, y)) return false; } return true; }
  static bool Amt(string s) { int d = s.IndexOf('.'); return s.IndexOf('?') < 0 && d > 0 && d <= 5 && s.Length == d + 3 && s.IndexOf('.', d + 1) < 0; }
  public static string Kind(byte[] b) { int j = 0, g = 0, e = 0; for (int i = 0; i + 3 < b.Length; i++) { if (b[i] == 0x1b && b[i+1] == 0x48 && b[i+2] == 0x4a) j++; if (b[i] == 0x1d && b[i+1] == 0x76 && b[i+2] == 0x30) g++; if (b[i] == 0x1b && b[i+1] == 0x2a) e++; }
    Load(b); string h = BitConverter.ToString(b, 0, Math.Min(6, b.Length)).Replace("-", ""); return "J" + j + "G" + g + "E" + e + "W" + W + "H" + H + "B" + b.Length + "_" + h; }
  public static byte[] Norm(byte[] b) { Load(b); List<byte> o = new List<byte>(); foreach (byte[] r in R) { if (r.Length < 1 || r.Length > 255) continue; o.AddRange(new byte[] { 0x1b, 0x48, 0x4a, 0x42, 0x4c, 0x4b, (byte)r.Length }); o.AddRange(r); } o.Add(0); return o.ToArray(); }
  static string Hash(int x0, int x1, int y0, int y1) { int a = 99999, z = -1; for (int y = y0; y <= y1; y++) for (int x = x0; x < x1; x++) if (P(x, y)) { if (x < a) a = x; if (x > z) z = x; }
    if (z < 0) return ""; uint h = 2166136261; for (int y = y0; y <= y1; y++) for (int x = a; x <= z; x++) h = unchecked((h ^ (P(x, y) ? 1u : 2u)) * 16777619u); return h.ToString("x8") + "." + (z - a + 1) + "x" + (y1 - y0 + 1); }
  static List<string> Lines(int x0, int x1, int y0, int y1) { List<string> o = new List<string>(); int s = -1; for (int y = y0; y <= y1 + 1; y++) { int n = 0; if (y <= y1 && y < H) for (int x = x0; x < x1; x++) if (P(x, y)) n++; bool on = n > 0 && n < (x1 - x0) * 0.9;
      if (on && s < 0) s = y; if (!on && s >= 0) { if (y - s >= 6) { string h = Hash(x0, x1, s, y - 1); if (h != "") o.Add(h); } s = -1; } } return o; }
  public static string Sig(byte[] b) { Load(b); if (W == 0) return ""; int bar = -1, run = 0;
    for (int y = 0; y < H; y++) { int t = 0; bool p = false; for (int x = 0; x < W; x++) { bool v = P(x, y); if (v != p) { t++; p = v; } } if (t >= 70) { run++; if (run == 12) { bar = y - 11; } } else run = 0; }
    int vx = -1, vt = 0, vb = 0; for (int x = 1; x < W - 60; x++) { int r = 0, m = 0, e = 0; for (int y = 0; y < H; y++) { if (P(x, y)) { r++; if (r > m) { m = r; e = y; } } else r = 0; } if (m >= 50) { vx = x; vb = e; vt = e - m + 1; } }
    if (bar < 0) bar = H; string s = "p:"; if (vx > 0 && vb < bar) { List<string> q = Lines((int)(W * 0.476), (int)(W * 0.794), vb + 1, bar - 1); s += string.Join(",", q.ToArray()); s += " i:" + string.Join(",", Lines(vx + 1, W, vt, vb).ToArray()); }
    return s + (bar < H ? " b" : ""); }
  public static string Read(byte[] b) {
    string amt = "", ph = ""; int bh = 0, n = 0; List<string> seen = new List<string>();
    foreach (string r in Runs(b)) { string[] f = r.Split('|'); string s = f[0].Trim('.'); int h = int.Parse(f[3]);
      if (s.Length >= 11) { for (int k = 0; k + 11 <= s.Length; k++) { string q = s.Substring(k, 11); if (q.StartsWith("01") && "0125".IndexOf(q[2]) >= 0 && q.IndexOf('.') < 0 && q.IndexOf('?') < 0 && (s.Length == 11 || k + 11 == s.Length)) { if (ph != "" && ph != q) ph = "x"; else ph = q; } } }
      if (Amt(s)) { if (!Clean(int.Parse(f[1]), int.Parse(f[2]), h, int.Parse(f[4]))) { if (h >= bh) { bh = h; n = 9; amt = ""; } continue; } if (h > bh) { bh = h; n = 1; amt = s; } else if (h == bh && s != amt) n++; seen.Add(s); } }
    if (n != 1) amt = ""; else { int c = 0; foreach (string s in seen) if (s == amt) c++; if (c < 2) amt = ""; }
    if (ph == "x") ph = ""; return amt + "|" + ph;
  }
}
'@
function Restart-W {
  $o = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  schtasks.exe /End /TN $T 2>&1 | Out-Null
  Get-WmiObject Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -like '*ElbadrawyPrint*watcher.ps1*' } | ForEach-Object { [void]$_.Terminate() }
  Start-Sleep 2
  schtasks.exe /Run /TN $T 2>&1 | Out-Null
  $ErrorActionPreference = $o
  for ($k = 0; $k -lt 15; $k++) { Start-Sleep 2; try { $r = (New-Object Net.WebClient).DownloadString('http://127.0.0.1:47123/jobs?after=0'); if ($r.Contains('"ok":true')) { return $r } } catch { } }
  return ''
}
$s = [IO.File]::ReadAllText($wp, [Text.Encoding]::UTF8)
if ($s.Contains('ElbVal')) { 'already updated'; exit }
if (-not $s.Contains('ElbInv')) { 'STOP: run update-inv first'; exit }
$rep = @(
 @('function Classify($job) {', "`$val = `$false; try { Add-Type -TypeDefinition ([IO.File]::ReadAllText((Join-Path `$Dir 'val.cs'))); `$val = `$true } catch { Log ('val: ' + `$_) }`r`nfunction Classify(`$job) {"),
 @("inv = '' }", "inv = ''; val = '' }"),
 @('try { $r.inv = [ElbInv]::Read($b) } catch { } }', 'try { $r.inv = [ElbInv]::Read($b) } catch { } }; if ($val -and $b.Length -lt 400000) { try { $w = [Diagnostics.Stopwatch]::StartNew(); $v = [ElbVal]::Read($b).Split([char]124); $p = $v[1]; if ($p.Length -gt 4) { $p = $p.Substring($p.Length - 4) }; if (-not $r.inv -and $inv) { $r.inv = [ElbInv]::Read([ElbVal]::Norm($b)) }; $r.val = $v[0] + ''/'' + $p + '' k='' + [ElbVal]::Kind($b) + '' s='' + [ElbVal]::Sig($b) + '' ms='' + $w.ElapsedMilliseconds } catch { $r.val = ''err'' } }'),
 @("' inv=' + `$c.inv", "' inv=' + `$c.inv + ' val=' + `$c.val")
)
foreach ($p in $rep) { $n = ([regex]::Matches($s, [regex]::Escape($p[0]))).Count; if ($n -ne 1) { "STOP: pattern found $n times: " + $p[0]; exit }; $s = $s.Replace($p[0], $p[1]) }
$err = $null; [void][System.Management.Automation.PSParser]::Tokenize($s, [ref]$err)
if ($err.Count) { 'STOP: syntax ' + $err[0].Message; exit }
Add-Type -TypeDefinition $cs
$f = @(Get-ChildItem C:\elbt\*.SPL -ErrorAction SilentlyContinue)
if ($f.Count) { $v = [ElbVal]::Read([IO.File]::ReadAllBytes($f[0].FullName)); "sample = $v"; if ($v -ne '77.00|') { 'STOP: sample mismatch'; exit } }
if (-not (Test-Path $bk)) { Copy-Item $wp $bk }
[IO.File]::WriteAllText((Join-Path $Dir 'val.cs'), $cs, $u8)
[IO.File]::WriteAllText($wp, $s, $u8)
$r = Restart-W
if ($r) { 'UPDATED OK: ' + $r } else { Copy-Item $bk $wp -Force; $r = Restart-W; 'FAILED, old version restored: ' + $r }
Get-Content (Join-Path $Dir 'log.txt') -Encoding UTF8 | Select-Object -Last 4
