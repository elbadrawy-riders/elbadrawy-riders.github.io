#PSSTART
# برنامج ربط طابعة الأوردرات — صيدليات خالد البدراوي
# بيشتغل على ويندوز 7 وما بعده (PowerShell 2.0). مش بيتصل بالنت خالص:
# بيراقب الطباعة على الجهاز، وشاشة الدكاترة (كروم) بتقرا منه وتزوّد عداد "في الصيدلية".
$ErrorActionPreference = 'Stop'
$BRANCH = '__BRANCH__'
$PORT = 47123
$Dir = Join-Path $env:ProgramData 'ElbadrawyPrint'
$Task = 'ElbadrawyPrintBridge'

$me = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
if (-not $me.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  Start-Process -FilePath $env:BATFILE -Verb RunAs
  exit
}
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()

# أوامر الويندوز: رسالة خطأ منها (زي "المهمة مش موجودة") مش لازم توقّف التثبيت
function Nat([scriptblock]$sb) { $o = $ErrorActionPreference; $ErrorActionPreference = 'Continue'; $global:LASTEXITCODE = 0; try { & $sb 2>&1 | Out-Null } catch { }; $ErrorActionPreference = $o; return $global:LASTEXITCODE }
function Say($text, $icon) {
  if (-not $icon) { $icon = 'Information' }
  [void][System.Windows.Forms.MessageBox]::Show([string]$text, 'صيدليات خالد البدراوي', [System.Windows.Forms.MessageBoxButtons]::OK, [System.Windows.Forms.MessageBoxIcon]$icon, [System.Windows.Forms.MessageBoxDefaultButton]::Button1, [System.Windows.Forms.MessageBoxOptions]'RightAlign, RtlReading')
}

# ---------- قراءة رقم الفاتورة من الباركود (24 Dec 2026) ----------
$InvCs = @'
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

# ---------- برنامج المراقبة (PowerShell 2.0) ----------
$Watcher = @'
$ErrorActionPreference = 'Continue'
$Dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$cfg = @{}
foreach ($l in [IO.File]::ReadAllLines((Join-Path $Dir 'config.txt'), [Text.Encoding]::UTF8)) { $i = $l.IndexOf('='); if ($i -gt 0) { $cfg[$l.Substring(0, $i)] = $l.Substring($i + 1) } }
$printers = @($cfg['printers'] -split '\|' | Where-Object { $_ })
$port = [int]$cfg['port']
$log = Join-Path $Dir 'log.txt'
function Log($m) { try { if ((Test-Path $log) -and (Get-Item $log).Length -gt 1MB) { Move-Item $log ($log + '.old') -Force }; [IO.File]::AppendAllText($log, ((Get-Date).ToString('yyyy-MM-dd HH:mm:ss') + ' ' + $m + "`r`n"), [Text.Encoding]::UTF8) } catch { } }
function J($s) { if ($s -eq $null) { return 'null' }; $o = '"'; foreach ($c in ([string]$s).ToCharArray()) { $n = [int]$c; if ($c -eq '"') { $o += '\"' } elseif ($c -eq '\') { $o += '\\' } elseif ($n -lt 32) { $o += ('\u{0:x4}' -f $n) } else { $o += $c } }; return $o + '"' }

$spool = Join-Path $env:SystemRoot 'System32\spool\PRINTERS'
try { $d = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Print\Printers').DefaultSpoolDirectory; if ($d) { $spool = $d } } catch { }
$KW = @('توصيلمنزل', 'خدمةالتوصيل')
$MARK = @('الإجمالي', 'الاجمالي', 'المطلوب', 'الصافي', 'طريقةالدفع', 'KHALED', 'ELBADRAWY')
$inv = $false; try { Add-Type -TypeDefinition ([IO.File]::ReadAllText((Join-Path $Dir 'inv.cs'))); $inv = $true } catch { Log ('inv: ' + $_) }
function Classify($job) {
  $r = @{ delivery = 'null'; note = ''; inv = '' }
  $f = Get-ChildItem -Path $spool -Filter ('*' + ('{0:D5}' -f [int]$job) + '.SPL') -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $f) { $r.note = 'no spool file'; return $r }
  try {
    $b = [IO.File]::ReadAllBytes($f.FullName); if ($inv) { try { $r.inv = [ElbInv]::Read($b) } catch { } }
    $t = ([Text.Encoding]::Unicode.GetString($b) + ' ' + [Text.Encoding]::GetEncoding(1256).GetString($b)) -replace '\s', ''
    $readable = $false; foreach ($m in $MARK) { if ($t.Contains($m)) { $readable = $true } }
    foreach ($k in $KW) { if ($t.Contains($k)) { $r.delivery = 'true' } }
    if ($r.delivery -eq 'null' -and $readable) { $r.delivery = 'false' }
  } catch { $r.note = 'read error' }
  return $r
}
function CleanJobs { try { Get-WmiObject Win32_PrintJob | Where-Object { $n = $_.Name; ($printers | Where-Object { $n -like ($_ + ',*') }) -and ($_.JobStatus -match 'Printed|Complete') } | ForEach-Object { $_.Delete() } } catch { } }

$jobs = New-Object System.Collections.ArrayList
$seq = 0
$epoch = New-Object DateTime(1970, 1, 1, 0, 0, 0, [DateTimeKind]::Utc)

Add-Type -AssemblyName System.Core
$q = New-Object System.Diagnostics.Eventing.Reader.EventLogQuery('Microsoft-Windows-PrintService/Operational', [System.Diagnostics.Eventing.Reader.PathType]::LogName, '*[System[(EventID=307)]]')
$w = New-Object System.Diagnostics.Eventing.Reader.EventLogWatcher($q)
Register-ObjectEvent -InputObject $w -EventName EventRecordWritten -SourceIdentifier 'ElbPrint' | Out-Null
$w.Enabled = $true

$http = New-Object System.Net.HttpListener
$http.Prefixes.Add('http://+:' + $port + '/')
$http.Start()
Log ('started — branch ' + $cfg['branch'] + ' — printers: ' + ($printers -join ', ') + ' — port ' + $port)
$ctxTask = $http.BeginGetContext($null, $null)

while ($true) {
  # 1) طباعات جديدة
  $e = Wait-Event -SourceIdentifier 'ElbPrint' -Timeout 1
  if ($e) {
    Remove-Event -EventIdentifier $e.EventIdentifier
    try {
      $rec = $e.SourceEventArgs.EventRecord
      if ($rec) {
        $p = $rec.Properties; $job = [string]$p[0].Value; $doc = [string]$p[1].Value; $printer = [string]$p[4].Value
        if ($printers.Count -eq 0 -or $printers -contains $printer) {
          $c = Classify $job
          if ($cfg['filter'] -and $doc -notlike ('*' + $cfg['filter'] + '*')) { $c.delivery = 'false' }
          $seq++
          $ts = [long]([DateTime]::UtcNow - $epoch).TotalMilliseconds
          [void]$jobs.Add(@{ id = $seq; rid = [string]$rec.RecordId; ts = $ts; doc = $doc; printer = $printer; delivery = $c.delivery; note = $c.note; inv = $c.inv })
          if ($jobs.Count -gt 200) { $jobs.RemoveAt(0) }
          Log ('print #' + $seq + ': ' + $doc + ' @ ' + $printer + ' inv=' + $c.inv + ' delivery=' + $c.delivery + ' ' + $c.note)
          CleanJobs
        }
      }
    } catch { Log ('error: ' + $_) }
  }
  # 2) طلبات شاشة الدكاترة
  while ($ctxTask.IsCompleted) {
    try {
      $ctx = $http.EndGetContext($ctxTask)
      $req = $ctx.Request; $res = $ctx.Response
      $origin = $req.Headers['Origin']; if (-not $origin) { $origin = '*' }
      $res.AddHeader('Access-Control-Allow-Origin', $origin)
      $res.AddHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
      $res.AddHeader('Access-Control-Allow-Headers', '*')
      $res.AddHeader('Access-Control-Allow-Private-Network', 'true')
      $res.AddHeader('Cache-Control', 'no-store')
      $body = ''
      if ($req.HttpMethod -ne 'OPTIONS') {
        $after = 0; try { $after = [int]$req.QueryString['after'] } catch { }
        $items = @()
        foreach ($j in $jobs) { if ($j.id -gt $after) { $items += ('{"id":' + $j.id + ',"rid":' + (J $j.rid) + ',"ts":' + $j.ts + ',"doc":' + (J $j.doc) + ',"printer":' + (J $j.printer) + ',"delivery":' + $j.delivery + ',"note":' + (J $j.note) + ',"inv":' + (J $j.inv) + '}') } }
        $body = '{"ok":true,"branch":' + (J $cfg['branch']) + ',"pc":' + (J $env:COMPUTERNAME) + ',"last":' + $seq + ',"printers":' + (J ($printers -join '، ')) + ',"jobs":[' + ($items -join ',') + ']}'
        $res.ContentType = 'application/json; charset=utf-8'
      }
      $buf = [Text.Encoding]::UTF8.GetBytes($body)
      $res.ContentLength64 = $buf.Length
      if ($buf.Length) { $res.OutputStream.Write($buf, 0, $buf.Length) }
      $res.Close()
    } catch { Log ('http error: ' + $_) }
    $ctxTask = $http.BeginGetContext($null, $null)
  }
}
'@

# ---------- شاشة التثبيت ----------
$installed = Test-Path (Join-Path $Dir 'watcher.ps1')
$old = @{}
if ($installed) { try { foreach ($l in [IO.File]::ReadAllLines((Join-Path $Dir 'config.txt'), [Text.Encoding]::UTF8)) { $i = $l.IndexOf('='); if ($i -gt 0) { $old[$l.Substring(0, $i)] = $l.Substring($i + 1) } } } catch { } }
$oldPrinters = @(); if ($old['printers']) { $oldPrinters = @($old['printers'] -split '\|') }
$printers = @(Get-WmiObject Win32_Printer | ForEach-Object { $_.Name })

$f = New-Object System.Windows.Forms.Form
$f.Text = 'ربط طابعة الأوردرات — فرع ' + $BRANCH
$f.RightToLeft = 'Yes'; $f.RightToLeftLayout = $true
$f.Size = New-Object System.Drawing.Size(520, 500); $f.StartPosition = 'CenterScreen'
$f.Font = New-Object System.Drawing.Font('Tahoma', 10); $f.FormBorderStyle = 'FixedDialog'; $f.MaximizeBox = $false

$l1 = New-Object System.Windows.Forms.Label
$l1.Text = '1) علّم على طابعة الأوردرات (اللي بتطبع فواتير الدليفري):'
$l1.Location = New-Object System.Drawing.Point(15, 15); $l1.Size = New-Object System.Drawing.Size(470, 22)
$f.Controls.Add($l1)
$lst = New-Object System.Windows.Forms.CheckedListBox
$lst.Location = New-Object System.Drawing.Point(15, 42); $lst.Size = New-Object System.Drawing.Size(470, 170); $lst.CheckOnClick = $true
foreach ($p in $printers) { $i = $lst.Items.Add($p); if (($oldPrinters -contains $p) -or ((-not $installed) -and ($p -match 'pos|receipt|thermal|xp-|80|tm-|rongta|xprinter'))) { $lst.SetItemChecked($i, $true) } }
$f.Controls.Add($lst)

$l2 = New-Object System.Windows.Forms.Label
$l2.Text = '2) (اختياري) كلمة لازم تكون في اسم الفاتورة — سيبها فاضية لو مش متأكد:'
$l2.Location = New-Object System.Drawing.Point(15, 222); $l2.Size = New-Object System.Drawing.Size(470, 22)
$f.Controls.Add($l2)
$tb = New-Object System.Windows.Forms.TextBox
$tb.Location = New-Object System.Drawing.Point(15, 248); $tb.Size = New-Object System.Drawing.Size(470, 26)
if ($old['filter']) { $tb.Text = $old['filter'] }
$f.Controls.Add($tb)

$st = New-Object System.Windows.Forms.Label
$st.Location = New-Object System.Drawing.Point(15, 285); $st.Size = New-Object System.Drawing.Size(470, 55)
if ($installed) { $st.Text = 'البرنامج متثبّت على الجهاز ده. تقدر تغيّر الطابعة وتدوس حفظ.' } else { $st.Text = 'بعد التثبيت البرنامج بيشتغل لوحده مع الويندوز ومش بيظهر. شاشة الدكاترة في كروم على نفس الجهاز هي اللي بتقرا منه.' }
$f.Controls.Add($st)

$bOk = New-Object System.Windows.Forms.Button
if ($installed) { $bOk.Text = 'حفظ' } else { $bOk.Text = 'تثبيت' }
$bOk.Location = New-Object System.Drawing.Point(330, 350); $bOk.Size = New-Object System.Drawing.Size(155, 42)
$bOk.BackColor = [System.Drawing.Color]::FromArgb(243, 154, 34); $bOk.ForeColor = [System.Drawing.Color]::White
$f.Controls.Add($bOk)
$bDel = New-Object System.Windows.Forms.Button
$bDel.Text = 'إلغاء التثبيت'
$bDel.Location = New-Object System.Drawing.Point(15, 350); $bDel.Size = New-Object System.Drawing.Size(150, 42); $bDel.Enabled = $installed
$f.Controls.Add($bDel)
$bLog = New-Object System.Windows.Forms.Button
$bLog.Text = 'آخر الطباعات اللي اتسجّلت'
$bLog.Location = New-Object System.Drawing.Point(15, 402); $bLog.Size = New-Object System.Drawing.Size(470, 36); $bLog.Enabled = $installed
$f.Controls.Add($bLog)

$bOk.Add_Click({
  $sel = @($lst.CheckedItems | ForEach-Object { [string]$_ })
  if ($sel.Count -eq 0) { Say 'علّم على طابعة واحدة على الأقل' 'Warning'; return }
  try {
    Nat { & wevtutil.exe sl 'Microsoft-Windows-PrintService/Operational' /e:true }
    foreach ($p in $sel) { Nat { & rundll32.exe printui.dll,PrintUIEntry /Xs /n "$p" attributes +KeepPrintedJobs } }
    New-Item -ItemType Directory -Force -Path $Dir | Out-Null
    $cfg = "branch=$BRANCH`r`nport=$PORT`r`nprinters=" + ($sel -join '|') + "`r`nfilter=" + $tb.Text.Trim()
    [IO.File]::WriteAllText((Join-Path $Dir 'config.txt'), $cfg, (New-Object Text.UTF8Encoding($false)))
    [IO.File]::WriteAllText((Join-Path $Dir 'inv.cs'), $InvCs, (New-Object Text.UTF8Encoding($true)))
    [IO.File]::WriteAllText((Join-Path $Dir 'watcher.ps1'), $Watcher, (New-Object Text.UTF8Encoding($true)))
    Nat { & netsh.exe http add urlacl ("url=http://+:" + $PORT + "/") user=Everyone }
    Nat { & netsh.exe advfirewall firewall delete rule name=ElbadrawyPrint }
    Nat { & netsh.exe advfirewall firewall add rule name=ElbadrawyPrint dir=in action=allow protocol=TCP ("localport=" + $PORT) }
    $ps = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
    $wp = Join-Path $Dir 'watcher.ps1'
    # ملف تشغيل صغير — علشان أمر المهمة يبقى من غير علامات تنصيص (ويندوز 7 بيلخبطها)
    $run = Join-Path $Dir 'run.cmd'
    [IO.File]::WriteAllText($run, "@echo off`r`n`"$ps`" -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$wp`"`r`n", (New-Object Text.ASCIIEncoding))
    $runS = $run; try { $fso = New-Object -ComObject Scripting.FileSystemObject; $runS = $fso.GetFile($run).ShortPath } catch { }
    Nat { & schtasks.exe /End /TN $Task }
    Get-WmiObject Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -like '*ElbadrawyPrint*' } | ForEach-Object { $_.Terminate() | Out-Null }
    $o = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
    $out = cmd.exe /c "schtasks /Create /F /TN $Task /RU SYSTEM /RL HIGHEST /SC ONSTART /TR $runS 2>&1"; $code = $LASTEXITCODE
    $ErrorActionPreference = $o
    if ($code -eq 0) { Nat { & schtasks.exe /Run /TN $Task } | Out-Null; Remove-ItemProperty -Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run' -Name $Task -ErrorAction SilentlyContinue }
    else {
      # بديل: يشتغل مع فتح الويندوز من قايمة بدء التشغيل، ويشتغل دلوقتي على طول
      Set-ItemProperty -Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run' -Name $Task -Value ('"' + $ps + '" -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $wp + '"')
      Start-Process -FilePath $ps -ArgumentList @('-NoProfile', '-WindowStyle', 'Hidden', '-ExecutionPolicy', 'Bypass', '-File', ('"' + $wp + '"')) -WindowStyle Hidden
      try { [IO.File]::AppendAllText((Join-Path $Dir 'log.txt'), ('schtasks: ' + (($out | Out-String).Trim()) + "`r`n")) } catch { }
    }
    $ok = $false
    for ($k = 0; $k -lt 10 -and -not $ok; $k++) { Start-Sleep -Seconds 2; try { $wc = New-Object Net.WebClient; $r = $wc.DownloadString('http://127.0.0.1:' + $PORT + '/jobs?after=0'); $ok = $r.Contains('"ok":true') } catch { } }
    if ($ok) { Say ("تم التثبيت وشغّال ✅`n`nالطابعة: " + ($sel -join '، ') + "`n`nافتح شاشة الدكاترة في كروم على الجهاز ده — هيظهر فوق: متوصّل بالطابعة.") }
    else { Say "اتثبّت، بس لسه مش بيرد. اعمل ريستارت للجهاز وبعدين افتح شاشة الدكاترة." 'Warning' }
    $f.Close()
  } catch { Say ('حصلت مشكلة: ' + $_.Exception.Message) 'Error' }
})
$bDel.Add_Click({
  try {
    Nat { & schtasks.exe /End /TN $Task }
    Nat { & schtasks.exe /Delete /F /TN $Task }
    Remove-ItemProperty -Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run' -Name $Task -ErrorAction SilentlyContinue
    Get-WmiObject Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -like '*ElbadrawyPrint*' } | ForEach-Object { $_.Terminate() | Out-Null }
    foreach ($p in $oldPrinters) { Nat { & rundll32.exe printui.dll,PrintUIEntry /Xs /n "$p" attributes -KeepPrintedJobs } }
    Nat { & netsh.exe advfirewall firewall delete rule name=ElbadrawyPrint }
    Remove-Item -Recurse -Force $Dir -ErrorAction SilentlyContinue
    Say 'اتشال البرنامج من الجهاز.'
    $f.Close()
  } catch { Say ('مشكلة: ' + $_.Exception.Message) 'Error' }
})
$bLog.Add_Click({
  $lf = Join-Path $Dir 'log.txt'
  if (Test-Path $lf) { $t = (Get-Content $lf -Encoding UTF8 | Select-Object -Last 25) -join "`n"; Say $t } else { Say 'لسه مفيش طباعة اتسجّلت.' }
})
[void]$f.ShowDialog()
