# printer watcher update: adds the invoice number (24 Dec 2026)
$ErrorActionPreference = 'Stop'
$Dir = Join-Path $env:ProgramData 'ElbadrawyPrint'; $T = 'ElbadrawyPrintBridge'; $wp = Join-Path $Dir 'watcher.ps1'; $bk = Join-Path $Dir 'watcher.bak_1224.ps1'
$u8 = New-Object Text.UTF8Encoding($true)
$cs = @'
using System; using System.Collections.Generic; using System.Text;
public class ElbInv {
  static readonly string[] K = new string[] { "0nnnwwnwnn","1wnnwnnnnw","2nnwwnnnnw","3wnwwnnnnn","4nnnwwnnnw","5wnnwwnnnn","6nnwwwnnnn","7nnnwnnwnw","8wnnwnnwnn","9nnwwnnwnn","-nwnnnnwnw","*nwnnwnwnn",
    "Awnnnnwnnw","Bnnwnnwnnw","Cwnwnnwnnn","Dnnnnwwnnw","Ewnnnwwnnn","Fnnwnwwnnn","Gnnnnnwwnw","Hwnnnnwwnn","Innwnnwwnn","Jnnnnwwwnn","Kwnnnnnnww","Lnnwnnnnww","Mwnwnnnnwn","Nnnnnwnnww","Ownnnwnnwn","Pnnwnwnnwn","Qnnnnnnwww","Rwnnnnnwwn","Snnwnnnwwn","Tnnnnwnwwn","Uwwnnnnnnw","Vnwwnnnnnw","Wwwwnnnnnn","Xnwnnwnnnw","Ywwnnwnnnn","Znwwnwnnnn" };
  static char One(List<int> r, int i) {
    int[] s = new int[9]; for (int k = 0; k < 9; k++) s[k] = r[i + k];
    Array.Sort(s); if (s[5] >= s[6]) return '?';
    char[] c = new char[9]; for (int k = 0; k < 9; k++) c[k] = r[i + k] >= s[6] ? 'w' : 'n';
    string p = new string(c); foreach (string q in K) if (string.CompareOrdinal(q, 1, p, 0, 9) == 0) return q[0];
    return '?';
  }
  static string Line(byte[] b, int o, int n) {
    List<int> r = new List<int>(); int run = 0; bool on = false;
    for (int x = 0; x < n * 8; x++) { bool v = (b[o + x / 8] & (0x80 >> (x % 8))) != 0;
      if (v == on) run++; else { if (on || r.Count > 0) r.Add(run); on = v; run = 1; } }
    if (on) r.Add(run);
    if (r.Count < 50) return "";
    for (int st = 0; st + 9 <= r.Count && st < 6; st += 2) {
      if (One(r, st) != '*') continue;
      StringBuilder t = new StringBuilder(); bool end = false; int i = st + 10;
      for (; i + 9 <= r.Count; i += 10) { char c = One(r, i); if (c == '*') { end = true; break; } if (c == '?') return ""; t.Append(c); }
      if (!end) { int left = r.Count - i; if (left < 2 || r[i + 1] * 2 < r[i] * 3 || (left > 2 && r[i + 1] <= r[i + 2]) || (left > 4 && r[i + 4] <= r[i + 3])) return ""; }
      string s = t.ToString(); int d = s.LastIndexOf('-'); string num = s.Substring(d + 1);
      if (num.Length < 4 || num.Length > 9) return ""; foreach (char c in num) if (c < '0' || c > '9') return "";
      return num;
    }
    return "";
  }
  public static string Read(byte[] b) {
    Dictionary<string, int> h = new Dictionary<string, int>(); int i = 0; string best = ""; int bn = 0;
    while (i + 7 < b.Length) {
      if (b[i] == 0x1b && b[i+1] == 0x48 && b[i+2] == 0x4a && b[i+3] == 0x42 && b[i+4] == 0x4c && b[i+5] == 0x4b) {
        int n = b[i + 6]; if (i + 7 + n > b.Length) break;
        string s = Line(b, i + 7, n); if (s != "") { int c = h.ContainsKey(s) ? h[s] + 1 : 1; h[s] = c; if (c > bn) { bn = c; best = s; } }
        i += 7 + n;
      } else i++;
    }
    return (bn >= 5 && h.Count == 1) ? best : "";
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
if ($s.Contains('ElbInv')) { 'already updated'; exit }
$rep = @(
 @('function Classify($job) {', "`$inv = `$false; try { Add-Type -TypeDefinition ([IO.File]::ReadAllText((Join-Path `$Dir 'inv.cs'))); `$inv = `$true } catch { Log ('inv: ' + `$_) }`r`nfunction Classify(`$job) {"),
 @("delivery = 'null'; note = '' }", "delivery = 'null'; note = ''; inv = '' }"),
 @('$b = [IO.File]::ReadAllBytes($f.FullName)', '$b = [IO.File]::ReadAllBytes($f.FullName); if ($inv) { try { $r.inv = [ElbInv]::Read($b) } catch { } }'),
 @('note = $c.note })', 'note = $c.note; inv = $c.inv })'),
 @("' delivery=' + `$c.delivery", "' inv=' + `$c.inv + ' delivery=' + `$c.delivery"),
 @("',`"note`":' + (J `$j.note) + '}'", "',`"note`":' + (J `$j.note) + ',`"inv`":' + (J `$j.inv) + '}'")
)
foreach ($p in $rep) { $n = ([regex]::Matches($s, [regex]::Escape($p[0]))).Count; if ($n -ne 1) { "STOP: pattern found $n times: " + $p[0]; exit }; $s = $s.Replace($p[0], $p[1]) }
$err = $null; [void][System.Management.Automation.PSParser]::Tokenize($s, [ref]$err)
if ($err.Count) { 'STOP: syntax ' + $err[0].Message; exit }
Add-Type -TypeDefinition $cs
$f = @(Get-ChildItem C:\elbt\*.SPL -ErrorAction SilentlyContinue)
if ($f.Count) { $v = [ElbInv]::Read([IO.File]::ReadAllBytes($f[0].FullName)); "sample = $v"; if ($v -ne '987654') { 'STOP: sample mismatch'; exit } }
if (-not (Test-Path $bk)) { Copy-Item $wp $bk }
[IO.File]::WriteAllText((Join-Path $Dir 'inv.cs'), $cs, $u8)
[IO.File]::WriteAllText($wp, $s, $u8)
$r = Restart-W
if ($r) { 'UPDATED OK: ' + $r } else { Copy-Item $bk $wp -Force; $r = Restart-W; 'FAILED, old version restored: ' + $r }
Get-Content (Join-Path $Dir 'log.txt') -Encoding UTF8 | Select-Object -Last 4
