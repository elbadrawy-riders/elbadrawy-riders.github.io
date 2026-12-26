# Faisal printer PC, 26 Dec 2026: keep the picture of the last printed receipts for the customer's tracking page
$ErrorActionPreference = 'Stop'
$Dir = Join-Path $env:ProgramData 'ElbadrawyPrint'; $T = 'ElbadrawyPrintBridge'; $wp = Join-Path $Dir 'watcher.ps1'; $bk = Join-Path $Dir 'watcher.bak_1226b.ps1'
$u8 = New-Object Text.UTF8Encoding($true)
$cs = @'
using System; using System.Collections.Generic; using System.IO; using System.IO.Compression;
// 26 Dec 2026: the printed receipt picture (black / white PNG, base64). Any doubt = empty text, nothing else depends on it
public class ElbPng {
  public static string Make(byte[] b) {
    List<int> at = new List<int>(); int W = 0, i = 0; // offset of each line, -1 = blank line
    while (i + 2 < b.Length) {
      if (i + 7 < b.Length && b[i] == 0x1b && b[i+1] == 0x48 && b[i+2] == 0x4a && b[i+3] == 0x42 && b[i+4] == 0x4c && b[i+5] == 0x4b) {
        int n = b[i + 6]; if (i + 7 + n > b.Length) break; if (n > W) W = n; at.Add(i + 6); i += 7 + n;
      } else if (b[i] == 0x1b && b[i+1] == 0x4a) { for (int k = 0; k < b[i+2]; k++) at.Add(-1); i += 3; }
      else i++;
      if (at.Count > 6000) return "";
    }
    if (W < 40 || W > 80) return "";
    int a = -1, z = -1; for (int y = 0; y < at.Count; y++) if (Ink(b, at[y])) { if (a < 0) a = y; z = y; }
    if (a < 0) return ""; int H = z - a + 1 + 24; if (H < 300 || H > 5000) return "";
    byte[] raw = new byte[H * (W + 1)];
    for (int y = 0; y < H; y++) { int p = y * (W + 1) + 1; for (int k = 0; k < W; k++) raw[p + k] = 255; int s = a + y - 12;
      if (s >= a && s <= z && at[s] >= 0) { int n = b[at[s]]; for (int k = 0; k < n; k++) raw[p + k] = (byte)(255 - b[at[s] + 1 + k]); } }
    MemoryStream c = new MemoryStream(); c.WriteByte(0x78); c.WriteByte(0x9c);
    using (DeflateStream f = new DeflateStream(c, CompressionMode.Compress, true)) f.Write(raw, 0, raw.Length);
    uint A = 1, B = 0; foreach (byte v in raw) { A = (A + v) % 65521; B = (B + A) % 65521; } U(c, (B << 16) | A);
    MemoryStream o = new MemoryStream(); byte[] sig = new byte[] { 0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10 }; o.Write(sig, 0, 8);
    MemoryStream h = new MemoryStream(); U(h, (uint)(W * 8)); U(h, (uint)H); h.WriteByte(1); for (int k = 0; k < 4; k++) h.WriteByte(0);
    Chunk(o, "IHDR", h.ToArray()); Chunk(o, "IDAT", c.ToArray()); Chunk(o, "IEND", new byte[0]);
    byte[] q = o.ToArray(); return q.Length > 90000 ? "" : Convert.ToBase64String(q);
  }
  static void U(Stream s, uint v) { s.WriteByte((byte)(v >> 24)); s.WriteByte((byte)(v >> 16)); s.WriteByte((byte)(v >> 8)); s.WriteByte((byte)v); }
  static void Chunk(Stream s, string t, byte[] d) { U(s, (uint)d.Length); byte[] x = new byte[d.Length + 4]; for (int k = 0; k < 4; k++) x[k] = (byte)t[k]; Array.Copy(d, 0, x, 4, d.Length); s.Write(x, 0, x.Length);
    uint c = 0xffffffff; foreach (byte v in x) { c ^= v; for (int k = 0; k < 8; k++) c = (c & 1) != 0 ? 0xedb88320 ^ (c >> 1) : c >> 1; } U(s, c ^ 0xffffffff); }
  static bool Ink(byte[] b, int o) { if (o < 0) return false; int n = b[o]; for (int k = 1; k <= n; k++) if (b[o + k] != 0) return true; return false; }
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
if ($s.Contains('ElbPng')) { 'already updated'; return }
Add-Type -TypeDefinition $cs
if ([ElbPng]::Make((New-Object byte[] 5000)) -ne '') { 'STOP: picture self test'; return }
$rep = @(
 @('$val = $false; try { Add-Type', '$png = $false; try { Add-Type -TypeDefinition ([IO.File]::ReadAllText((Join-Path $Dir ''png.cs''))); $png = $true } catch { Log (''png: '' + $_) }; $val = $false; try { Add-Type'),
 @("ck = ''; sg = '' }", "ck = ''; sg = ''; am = ''; im = '' }"),
 @('$p = $v[1]; if (', '$p = $v[1]; $r.am = $v[0]; if ('),
 @('$t = ([Text.Encoding]::Unicode.GetString($b)', 'if ($png -and $b.Length -lt 400000) { try { $r.im = [ElbPng]::Make($b) } catch { } }; $t = ([Text.Encoding]::Unicode.GetString($b)'),
 @('ck = $c.ck })', 'ck = $c.ck; am = $c.am; im = $c.im }); if ($jobs.Count -gt 30) { $jobs[$jobs.Count - 31].im = '''' }'),
 @("(J `$j.ck) + '}'", "(J `$j.ck) + ',`"am`":' + (J `$j.am) + ',`"im`":' + `$(if (`$j.im) { 'true' } else { 'false' }) + '}'"),
 @('$res.ContentType = ''application/json; charset=utf-8''', '$iq = $req.QueryString[''img'']; if ($iq) { $ib = ''''; if ($req.IsLocal) { foreach ($j in $jobs) { if ([string]$j.id -eq $iq) { $ib = $j.im } } }; $body = ''{"ok":true,"img":"'' + $ib + ''"}'' }; $res.ContentType = ''application/json; charset=utf-8''')
)
foreach ($p in $rep) { $n = ([regex]::Matches($s, [regex]::Escape($p[0]))).Count; if ($n -ne 1) { "STOP: pattern found $n times: " + $p[0]; return }; $s = $s.Replace($p[0], $p[1]) }
$err = $null; [void][System.Management.Automation.PSParser]::Tokenize($s, [ref]$err)
if ($err.Count) { 'STOP: syntax ' + $err[0].Message; return }
[IO.File]::WriteAllText((Join-Path $Dir 'png.cs'), $cs, $u8)
Copy-Item $wp $bk -Force
[IO.File]::WriteAllText($wp, $s, $u8)
$r = Restart-W
if ($r) { 'UPDATED OK: ' + $r } else { Copy-Item $bk $wp -Force; $r = Restart-W; 'FAILED, old version restored: ' + $r }
Get-Content (Join-Path $Dir 'log.txt') -Encoding UTF8 | Select-Object -Last 2
