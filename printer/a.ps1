# قراءة بس: عينة إيصال وهمية
$f=(ls C:\elbt\*.SPL | select -f 1).FullName
$b=[IO.File]::ReadAllBytes($f)
"len $($b.Length)"
($b[0..95] | % { '{0:x2}' -f $_ }) -join ' '
$s=[Text.Encoding]::GetEncoding(28591).GetString($b)
"EMF at: " + $s.IndexOf(' EMF') + "  digits ascii: " + $s.IndexOf('987654') + "  uni: " + $s.IndexOf("9`08`07`0") + "  gly: " + $s.IndexOf([string][char]28+[char]0+[char]27+[char]0+[char]26+[char]0)
"GSv0: " + ([regex]::Matches($s,[char]29+'v0')).Count + "  ESC*: " + ([regex]::Matches($s,[string][char]27+'\*')).Count
$ms=New-Object IO.MemoryStream; $z=New-Object IO.Compression.GZipStream($ms,[IO.Compression.CompressionMode]::Compress,$true); $z.Write($b,0,$b.Length); $z.Close()
$t=[Convert]::ToBase64String($ms.ToArray()); "b64 $($t.Length)"
$t | clip.exe
