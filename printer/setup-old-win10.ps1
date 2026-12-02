#PSSTART
# برنامج عدّاد الطباعة — صيدليات خالد البدراوي
# كل ما الفاتورة تطلع من طابعة الأوردرات، العدد "في الصيدلية" يزيد لوحده في تطبيق المناديب.
$ErrorActionPreference = 'Stop'
$KEY = '__KEY__'
$BRANCH = '__BRANCH__'
$URL = '__URL__'
$Dir = Join-Path $env:ProgramData 'ElbadrawyPrint'
$Task = 'ElbadrawyPrintCounter'

# لازم يشتغل كمسؤول (Administrator)
$me = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
if (-not $me.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  Start-Process -FilePath $env:BATFILE -Verb RunAs
  exit
}

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

function Say($text, $icon = 'Information') {
  [void][System.Windows.Forms.MessageBox]::Show([string]$text, 'صيدليات خالد البدراوي', [System.Windows.Forms.MessageBoxButtons]::OK, [System.Windows.Forms.MessageBoxIcon]$icon, [System.Windows.Forms.MessageBoxDefaultButton]::Button1, [System.Windows.Forms.MessageBoxOptions]'RightAlign, RtlReading')
}

function Post($obj) {
  $json = $obj | ConvertTo-Json -Compress
  $bytes = [Text.Encoding]::UTF8.GetBytes($json)
  return Invoke-RestMethod -Uri "$URL/print" -Method Post -Body $bytes -ContentType 'application/json; charset=utf-8' -TimeoutSec 15
}

# ---------- برنامج المراقبة (بيتنسخ على الجهاز ويشتغل لوحده مع الويندوز) ----------
$Watcher = @'
$ErrorActionPreference = 'Continue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$Dir = $PSScriptRoot
$cfg = [IO.File]::ReadAllText((Join-Path $Dir 'config.json'), [Text.Encoding]::UTF8) | ConvertFrom-Json
$log = Join-Path $Dir 'log.txt'
$pend = Join-Path $Dir 'pending.txt'
function Log($m) {
  try {
    if ((Test-Path $log) -and (Get-Item $log).Length -gt 1MB) { Move-Item $log "$log.old" -Force }
    [IO.File]::AppendAllText($log, ('{0:yyyy-MM-dd HH:mm:ss} {1}' -f (Get-Date), $m) + "`r`n", [Text.Encoding]::UTF8)
  } catch { }
}
function Send($obj) {
  $bytes = [Text.Encoding]::UTF8.GetBytes(($obj | ConvertTo-Json -Compress))
  $r = Invoke-RestMethod -Uri ($cfg.url + '/print') -Method Post -Body $bytes -ContentType 'application/json; charset=utf-8' -TimeoutSec 15
  return $r
}
function Flush {
  if (-not (Test-Path $pend)) { return }
  $lines = @([IO.File]::ReadAllLines($pend, [Text.Encoding]::UTF8) | Where-Object { $_ })
  if ($lines.Count -eq 0) { return }
  $left = @()
  foreach ($l in $lines) {
    try { $o = $l | ConvertFrom-Json; $null = Send $o; Log ('sent later: ' + $o.doc) } catch { $left += $l }
  }
  if ($left.Count) { [IO.File]::WriteAllLines($pend, [string[]]$left, [Text.Encoding]::UTF8) } else { Remove-Item $pend -Force }
}
# قراءة محتوى الفاتورة من ملف الطباعة علشان نعرف هي "توصيل منزلي" ولا كاونتر
$spool = Join-Path $env:SystemRoot 'System32\spool\PRINTERS'
try { $d = (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Print\Printers' -ErrorAction Stop).DefaultSpoolDirectory; if ($d) { $spool = $d } } catch { }
$KW = @('توصيل منزل', 'توصيل منزلى', 'خدمة التوصيل', 'خدمةالتوصيل')
$MARK = @('الإجمالي', 'الاجمالي', 'المطلوب', 'الصافي', 'طريقة الدفع', 'KHALED', 'ELBADRAWY')
function Classify($job) {
  $res = @{ delivery = $null; readable = $false }
  $f = Get-ChildItem -Path $spool -Filter ('*' + ('{0:D5}' -f [int]$job) + '.SPL') -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $f) { $res.note = 'no spool file'; return $res }
  try {
    $bytes = [IO.File]::ReadAllBytes($f.FullName)
    $txt = [Text.Encoding]::Unicode.GetString($bytes) + ' ' + [Text.Encoding]::GetEncoding(1256).GetString($bytes)
    $txt = $txt -replace '[\x00-\x1f]', ''
    $sp = $txt -replace '\s', ''
    foreach ($m in $MARK) { if ($txt.Contains($m) -or $sp.Contains(($m -replace '\s', ''))) { $res.readable = $true; break } }
    foreach ($k in $KW) { if ($sp.Contains(($k -replace '\s', ''))) { $res.delivery = $true; $res.readable = $true; break } }
    if ($res.readable -and -not $res.delivery) { $res.delivery = $false }
    $res.size = $bytes.Length
  } catch { $res.note = 'read error' }
  return $res
}
function CleanJobs {
  foreach ($pn in @($cfg.printers)) {
    try { Get-PrintJob -PrinterName $pn -ErrorAction Stop | Where-Object { $_.JobStatus -match 'Printed|Complete' -or $_.SubmittedTime -lt (Get-Date).AddMinutes(-15) } | ForEach-Object { Remove-PrintJob -InputObject $_ -ErrorAction SilentlyContinue } } catch { }
  }
}
$q = New-Object System.Diagnostics.Eventing.Reader.EventLogQuery('Microsoft-Windows-PrintService/Operational', [System.Diagnostics.Eventing.Reader.PathType]::LogName, '*[System[(EventID=307)]]')
$w = New-Object System.Diagnostics.Eventing.Reader.EventLogWatcher($q)
Register-ObjectEvent -InputObject $w -EventName EventRecordWritten -SourceIdentifier 'ElbPrint' | Out-Null
$w.Enabled = $true
Log ('started — branch ' + $cfg.branch + ' — printers: ' + ($cfg.printers -join ', '))
while ($true) {
  $e = Wait-Event -SourceIdentifier 'ElbPrint' -Timeout 60
  if ($e) {
    Remove-Event -EventIdentifier $e.EventIdentifier
    try {
      $rec = $e.SourceEventArgs.EventRecord
      if ($rec) {
        $p = $rec.Properties
        $job = [string]$p[0].Value; $doc = [string]$p[1].Value; $printer = [string]$p[4].Value; $pages = [string]$p[7].Value
        $ok = $true
        if (@($cfg.printers).Count -gt 0 -and -not (@($cfg.printers) -contains $printer)) { $ok = $false }
        if ($ok -and $cfg.filter -and ($doc -notlike ('*' + $cfg.filter + '*'))) { $ok = $false; Log ('skip (filter): ' + $doc) }
        if ($ok) {
          $c = Classify $job
          $obj = @{ key = $cfg.key; branch = $cfg.branch; job = $job; doc = $doc; printer = $printer; pages = $pages; pc = $env:COMPUTERNAME; ts = [DateTimeOffset]::Now.ToUnixTimeMilliseconds(); delivery = $c.delivery; readable = $c.readable; note = $c.note; size = $c.size }
          CleanJobs
          try { $r = Send $obj; Log ('print: ' + $doc + ' @ ' + $printer + ' -> ' + ($r | ConvertTo-Json -Compress)) }
          catch { [IO.File]::AppendAllText($pend, ($obj | ConvertTo-Json -Compress) + "`r`n", [Text.Encoding]::UTF8); Log ('offline, saved: ' + $doc + ' — ' + $_) }
        }
      }
    } catch { Log ('error: ' + $_) }
  }
  Flush
}
'@

# ---------- شاشة التثبيت ----------
$installed = Test-Path (Join-Path $Dir 'watcher.ps1')
$printers = @()
try { $printers = @(Get-Printer | Select-Object -ExpandProperty Name) } catch { $printers = @(Get-CimInstance Win32_Printer | Select-Object -ExpandProperty Name) }

$f = New-Object System.Windows.Forms.Form
$f.Text = 'عدّاد طباعة الأوردرات — فرع ' + $BRANCH
$f.RightToLeft = 'Yes'; $f.RightToLeftLayout = $true
$f.Size = New-Object System.Drawing.Size(520, 560); $f.StartPosition = 'CenterScreen'
$f.Font = New-Object System.Drawing.Font('Segoe UI', 11); $f.FormBorderStyle = 'FixedDialog'; $f.MaximizeBox = $false

$l1 = New-Object System.Windows.Forms.Label
$l1.Text = "1) علّم على طابعة الأوردرات (اللي بتطبع فواتير الدليفري):"
$l1.Location = New-Object System.Drawing.Point(15, 15); $l1.Size = New-Object System.Drawing.Size(470, 25)
$f.Controls.Add($l1)

$lst = New-Object System.Windows.Forms.CheckedListBox
$lst.Location = New-Object System.Drawing.Point(15, 45); $lst.Size = New-Object System.Drawing.Size(470, 180); $lst.CheckOnClick = $true
$old = $null; if ($installed) { try { $old = [IO.File]::ReadAllText((Join-Path $Dir 'config.json'), [Text.Encoding]::UTF8) | ConvertFrom-Json } catch { } }
foreach ($p in $printers) {
  $i = $lst.Items.Add($p)
  if ($old) { if (@($old.printers) -contains $p) { $lst.SetItemChecked($i, $true) } }
  elseif ($p -match 'pos|receipt|thermal|xp-|80mm|tm-|rongta|xprinter|epson tm') { $lst.SetItemChecked($i, $true) }
}
$f.Controls.Add($lst)

$l2 = New-Object System.Windows.Forms.Label
$l2.Text = "2) (اختياري) كلمة لازم تكون في اسم الفاتورة — سيبها فاضية لو مش متأكد:"
$l2.Location = New-Object System.Drawing.Point(15, 235); $l2.Size = New-Object System.Drawing.Size(470, 25)
$f.Controls.Add($l2)
$tb = New-Object System.Windows.Forms.TextBox
$tb.Location = New-Object System.Drawing.Point(15, 262); $tb.Size = New-Object System.Drawing.Size(470, 28)
if ($old -and $old.filter) { $tb.Text = $old.filter }
$f.Controls.Add($tb)

$st = New-Object System.Windows.Forms.Label
$st.Location = New-Object System.Drawing.Point(15, 300); $st.Size = New-Object System.Drawing.Size(470, 60)
$st.Text = if ($installed) { '✅ البرنامج متثبّت وشغّال على الجهاز ده. تقدر تعدّل الطابعة وتدوس "حفظ".' } else { 'بعد التثبيت البرنامج بيشتغل لوحده مع الويندوز ومش بيظهر.' }
$f.Controls.Add($st)

$bOk = New-Object System.Windows.Forms.Button
$bOk.Text = if ($installed) { 'حفظ' } else { 'تثبيت' }
$bOk.Location = New-Object System.Drawing.Point(330, 370); $bOk.Size = New-Object System.Drawing.Size(155, 45)
$bOk.BackColor = [System.Drawing.Color]::FromArgb(243, 154, 34); $bOk.ForeColor = 'White'; $bOk.FlatStyle = 'Flat'
$f.Controls.Add($bOk)

$bTest = New-Object System.Windows.Forms.Button
$bTest.Text = 'تجربة الاتصال'
$bTest.Location = New-Object System.Drawing.Point(170, 370); $bTest.Size = New-Object System.Drawing.Size(155, 45)
$f.Controls.Add($bTest)

$bDel = New-Object System.Windows.Forms.Button
$bDel.Text = 'إلغاء التثبيت'
$bDel.Location = New-Object System.Drawing.Point(15, 370); $bDel.Size = New-Object System.Drawing.Size(150, 45); $bDel.Enabled = $installed
$f.Controls.Add($bDel)

$bLog = New-Object System.Windows.Forms.Button
$bLog.Text = 'آخر الطباعات اللي اتسجّلت'
$bLog.Location = New-Object System.Drawing.Point(15, 425); $bLog.Size = New-Object System.Drawing.Size(470, 38); $bLog.Enabled = $installed
$f.Controls.Add($bLog)

$bTest.Add_Click({
  try { $r = Post @{ key = $KEY; branch = $BRANCH; test = $true }; if ($r.ok) { Say ('✅ الاتصال تمام — فرع ' + $r.branch) } else { Say ('❌ ' + ($r | ConvertTo-Json)) 'Error' } }
  catch { Say ('❌ مفيش اتصال بالسيرفر: ' + $_.Exception.Message) 'Error' }
})

$bOk.Add_Click({
  $sel = @($lst.CheckedItems | ForEach-Object { [string]$_ })
  if ($sel.Count -eq 0) { Say 'علّم على طابعة واحدة على الأقل' 'Warning'; return }
  try {
    # تشغيل سجل الطباعة في الويندوز
    & wevtutil.exe sl 'Microsoft-Windows-PrintService/Operational' /e:true | Out-Null
    New-Item -ItemType Directory -Force -Path $Dir | Out-Null
    foreach ($pn in $sel) { try { Set-Printer -Name $pn -KeepPrintedJobs $true } catch { } }
    $cfg = @{ key = $KEY; branch = $BRANCH; url = $URL; printers = $sel; filter = $tb.Text.Trim() } | ConvertTo-Json
    [IO.File]::WriteAllText((Join-Path $Dir 'config.json'), $cfg, (New-Object Text.UTF8Encoding($false)))
    [IO.File]::WriteAllText((Join-Path $Dir 'watcher.ps1'), $Watcher, (New-Object Text.UTF8Encoding($true)))
    $ps = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
    $arg = '-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + (Join-Path $Dir 'watcher.ps1') + '"'
    try { Stop-ScheduledTask -TaskName $Task -ErrorAction SilentlyContinue } catch { }
    $act = New-ScheduledTaskAction -Execute $ps -Argument $arg
    $trg = New-ScheduledTaskTrigger -AtStartup
    $prc = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
    $set = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 99 -RestartInterval (New-TimeSpan -Minutes 1) -StartWhenAvailable
    Register-ScheduledTask -TaskName $Task -Action $act -Trigger $trg -Principal $prc -Settings $set -Force | Out-Null
    Start-ScheduledTask -TaskName $Task
    Say ("✅ تم التثبيت!`n`nالطابعة: " + ($sel -join '، ') + "`n`nجرّب دلوقتي اطبع أوردر وشوف العدد 'في الصيدلية' زاد في التطبيق.")
    $f.Close()
  } catch { Say ('❌ حصلت مشكلة: ' + $_.Exception.Message) 'Error' }
})

$bDel.Add_Click({
  try {
    try { Stop-ScheduledTask -TaskName $Task -ErrorAction SilentlyContinue } catch { }
    Unregister-ScheduledTask -TaskName $Task -Confirm:$false -ErrorAction SilentlyContinue
    Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -like '*ElbadrawyPrint*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    try { $oc = [IO.File]::ReadAllText((Join-Path $Dir 'config.json'), [Text.Encoding]::UTF8) | ConvertFrom-Json; foreach ($pn in @($oc.printers)) { try { Set-Printer -Name $pn -KeepPrintedJobs $false } catch { } } } catch { }
    Remove-Item -Recurse -Force $Dir -ErrorAction SilentlyContinue
    Say '✅ اتشال البرنامج من الجهاز.'
    $f.Close()
  } catch { Say ('❌ ' + $_.Exception.Message) 'Error' }
})

$bLog.Add_Click({
  $lf = Join-Path $Dir 'log.txt'
  if (Test-Path $lf) { $t = (Get-Content $lf -Encoding UTF8 -Tail 25) -join "`n"; Say $t } else { Say 'لسه مفيش طباعة اتسجّلت.' }
})

[void]$f.ShowDialog()
