$ErrorActionPreference='Continue'
[void][Reflection.Assembly]::LoadWithPartialName('CrystalDecisions.CrystalReports.Engine')
"bits: " + [IntPtr]::Size*8
try { $r=New-Object CrystalDecisions.CrystalReports.Engine.ReportDocument; $r.Load('C:\elbt\a.rpt')
$r.Database.Tables | % { 'T ' + $_.Name + ' : ' + (($_.Fields | % { $_.Name }) -join ',') }
$r.ReportDefinition.ReportObjects | % { $_.Name+'|'+$_.Font.Name+'|'+$_.Font.Size+'|'+$_.Text+'|'+$_.DataSource.FormulaName }
} catch { $_.Exception.ToString() }
