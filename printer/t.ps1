$ErrorActionPreference='Continue'
[void][Reflection.Assembly]::LoadWithPartialName('CrystalDecisions.CrystalReports.Engine')
[void][Reflection.Assembly]::LoadWithPartialName('CrystalDecisions.Shared')
$r=New-Object CrystalDecisions.CrystalReports.Engine.ReportDocument; $r.Load('C:\elbt\a.rpt')
$t=New-Object Data.DataTable 'command'
foreach($f in $r.Database.Tables.Item(0).Fields){ $vt=[string]$f.ValueType; $ty=[string]; if($vt -match 'Number|Currency|Int'){$ty=[double]} elseif($vt -match 'Date'){$ty=[datetime]}; [void]$t.Columns.Add($f.Name,$ty) }
foreach($n in 1..2){ $row=$t.NewRow(); foreach($c in $t.Columns){ if($c.DataType -eq [double]){$row[$c.ColumnName]=10+$n} elseif($c.DataType -eq [datetime]){$row[$c.ColumnName]=Get-Date} else {$row[$c.ColumnName]='ITEM'+$n} }; $t.Rows.Add($row) }
$r.SetDataSource([Data.DataTable]$t)
foreach($p in $r.DataDefinition.ParameterFields){ $vt=[string]$p.ValueType; $n=$p.Name; $v='x'
 if($n -eq 'bill_No'){$v='987654'} ; if($vt -match 'Number|Currency|Int'){ $v=77; if($n -eq 'bill_No'){$v=987654} } elseif($vt -match 'Bool'){$v=$false} elseif($vt -match 'Date'){$v=Get-Date} elseif($n -ne 'bill_No'){$v='P'+$n.Substring(0,[Math]::Min(4,$n.Length))}
 try{$r.SetParameterValue($n,$v)}catch{"param $n $vt " + $_.Exception.Message}
 if($n -match 'bill|Deliv'){"$n = $vt"} }
$r.DataDefinition.FormulaFields | % { if($_.Name -match 'bar'){ 'F '+$_.Name+' = '+$_.Text } }
$pr=Get-WmiObject Win32_Printer | ? { $_.Name -match 'BIXOLON' } | Select -First 1
"printer: $($pr.Name) state=$($pr.PrinterState) proc=$($pr.PrintProcessor) dt=$($pr.PrintJobDataType) port=$($pr.PortName) driver=$($pr.DriverName) direct=$($pr.Direct) keep=$($pr.KeepPrintedJobs)"
$x=$pr.Pause().ReturnValue; Start-Sleep 1
$pr=Get-WmiObject Win32_Printer | ? { $_.Name -match 'BIXOLON' } | Select -First 1
"pause=$x state=$($pr.PrinterState)"
if($x -eq 0 -and ($pr.PrinterState -band 1)){
 try{ $r.PrintOptions.PrinterName=$pr.Name; $r.PrintToPrinter(1,$false,0,0); Start-Sleep 4
  copy C:\Windows\System32\spool\PRINTERS\* C:\elbt\ -Force
 }catch{$_.Exception.Message}
 $c=$pr.CancelAllJobs().ReturnValue; Start-Sleep 2
 $left=@(Get-WmiObject Win32_PrintJob).Count
 if($left -eq 0){ $u=$pr.Resume().ReturnValue; "cancel=$c left=$left resume=$u" } else { "!! jobs left $left - printer still paused" }
}
ls C:\elbt | % { $_.Name + ' ' + $_.Length }
