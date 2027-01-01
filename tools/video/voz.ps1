# Lee un JSON [{f, t}] y guarda cada frase en un WAV con una voz española de Windows. No envía nada fuera del equipo.
param([string]$Lista,[string]$Destino,[string]$Voz='Microsoft Pablo',[double]$Ritmo=1.0)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$espera=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$s=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$s.Voice=[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.DisplayName -eq $Voz } | Select-Object -First 1
$s.Options.SpeakingRate=$Ritmo
$frases=Get-Content -Raw -Encoding UTF8 $Lista | ConvertFrom-Json
foreach($x in $frases){
  $t=$espera.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null,@($s.SynthesizeTextToStreamAsync($x.t))); $r=$t.Result
  $n=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($r); $f=[IO.File]::Create((Join-Path $Destino $x.f)); $n.CopyTo($f); $f.Close()
}
