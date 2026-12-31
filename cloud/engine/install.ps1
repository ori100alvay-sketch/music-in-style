# Music in Style: the separation engine on a new Windows computer. Everything goes into one folder, MusicInStyle\stems-pro in the
# home folder, where the app looks for it. No administrator rights. Run it again after a stop: it goes on from there.
# MS_DIR: another folder (for a test). MS_AT: the commit that the engine files are taken from.
& {
  $ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $at = if ($env:MS_AT) { $env:MS_AT } else { 'd317801a32862b91262fede63d3cb6950d2e24da' }
  $raw = "https://raw.githubusercontent.com/ori100alvay-sketch/music-in-style/$at/cloud/engine"
  $hf = 'https://huggingface.co'
  $p = if ($env:MS_DIR) { $env:MS_DIR } else { Join-Path $HOME 'MusicInStyle\stems-pro' }
  $t = Join-Path $p 'setup'; $m = Join-Path $p 'models'; $py = Join-Path $p '.venv\Scripts\python.exe'

  function Show-Step($n, $s) { Write-Host ''; Write-Host "[$n/7] $s" -ForegroundColor Cyan }
  function Assert-Exit($what) { if ($LASTEXITCODE -ne 0) { throw "$what (code $LASTEXITCODE)" } }
  # a file, whole or not at all: it goes on from where it stopped, and its fingerprint is checked
  function Get-Part($url, $to, $sha) {
    if (Test-Path $to) { if ((Get-FileHash $to).Hash -eq $sha) { return } }
    & curl.exe -fL --retry 8 --retry-delay 3 -C - -# -o "$to.part" $url
    if ($LASTEXITCODE -ne 0) { $global:LASTEXITCODE = 0; if (-not (Test-Path "$to.part")) { throw "Download failed: $url" } }
    if ((Get-FileHash "$to.part").Hash -ne $sha) { Remove-Item "$to.part" -Force; throw "The download was cut or damaged: $url" }
    Move-Item "$to.part" $to -Force
  }

  try {
    if (-not $env:MS_DIR -and (Test-Path (Join-Path $HOME 'Desktop\music-in-stil\stems-pro\models\sw_fp16.onnx'))) { Write-Host 'This computer already has the engine. Nothing to do.' -ForegroundColor Green; return }
    if (-not [Environment]::Is64BitOperatingSystem) { throw 'A 64-bit Windows is needed' }
    $drive = (Get-Item $HOME).PSDrive
    if ($drive.Free -lt 12GB) { throw "12 GB of free space are needed on drive $($drive.Name), and there are $([math]::Round($drive.Free / 1GB, 1))" }
    New-Item -ItemType Directory -Force $p, $t, $m | Out-Null
    # uv keeps its Python and its downloads inside our folder too
    $env:UV_PYTHON_INSTALL_DIR = Join-Path $p 'python'; $env:UV_CACHE_DIR = Join-Path $t 'cache'; $env:UV_LINK_MODE = 'copy'; $env:PYTHONUTF8 = '1'
    $env:UV_PYTHON_PREFERENCE = 'only-managed'

    Show-Step 1 'The program files'
    foreach ($f in 'engine.py', 'site_job.py', 'chords.py', 'sheet.py', 'library.py', 'get_words_model.py', 'export_roformer.py', 'check.py', 'requirements.txt', 'README.md') { Invoke-WebRequest -UseBasicParsing "$raw/$f" -OutFile (Join-Path $p $f) }
    Get-Part "$raw/models/chords.onnx" (Join-Path $m 'chords.onnx') '8CB3E02AEC699C717091EDC41008E4221085F84F7569A2D7E723BF376666EEB9'

    Show-Step 2 'Python and its parts (a few minutes)'
    $uv = Join-Path $t 'uv.exe'
    if (-not (Test-Path $uv)) {
      $u = 'https://github.com/astral-sh/uv/releases/latest/download/uv-x86_64-pc-windows-msvc.zip'
      Invoke-WebRequest -UseBasicParsing "$u.sha256" -OutFile "$t\uv.sha"
      Get-Part $u "$t\uv.zip" ((Get-Content "$t\uv.sha" -Raw).Trim() -split '\s+')[0].ToUpper()
      Expand-Archive "$t\uv.zip" $t -Force
    }
    if (-not (Test-Path $py)) { & $uv venv --python 3.13 (Join-Path $p '.venv'); Assert-Exit 'Python could not be installed' }
    & $uv pip install --python $py -r (Join-Path $p 'requirements.txt'); Assert-Exit 'The parts of Python could not be installed'

    Show-Step 3 'The voice networks (about 850 MB)'
    $nets = @(
      @('voice.onnx', '1151', "$hf/pcunwa/BS-Roformer-Resurrection/resolve/8fc1a62f765e3e738db8394d7e87e379acc4c675/BS-Roformer-Resurrection.ckpt", '9DBFE5CB572E4ED32A15EC727D7BD06C8D7ABA97509E6FDA5BC008BB1E0B2DD5'),
      @('ep.onnx', '1336', "$hf/Eddycrack864/audio-separator-models/resolve/56fc5c59fe52faeeb3f964067640ce3580b31b09/roformers/model_bs_roformer_ep_317_sdr_12.9755.ckpt", '5B84F37E8D444C8CB30C79D77F613A41C05868FF9C9AC6C7049C00AEFAE115AA'))
    $need = @($nets | Where-Object { -not (Test-Path (Join-Path $m $_[0])) })
    foreach ($n in $need) { Get-Part $n[2] "$t\$($n[0]).ckpt" $n[3] }

    Show-Step 4 'Preparing the voice networks (a few minutes)'
    if ($need.Count) {
      $tp = Join-Path $t 'env\Scripts\python.exe'
      if (-not (Test-Path $tp)) { & $uv venv --python 3.13 (Join-Path $t 'env'); Assert-Exit 'A second Python could not be made' }
      & $uv pip install --python $tp torch==2.16.0 onnx numpy==2.5.5; Assert-Exit 'The parts for the voice networks could not be installed'
      foreach ($n in $need) {
        & $tp -W ignore (Join-Path $p 'export_roformer.py') "$t\$($n[0]).ckpt" "$t\$($n[0])" $n[1]; Assert-Exit "$($n[0]) could not be made"
        Move-Item "$t\$($n[0])" (Join-Path $m $n[0]) -Force
      }
    }

    Show-Step 5 'Hebrew words (1.6 GB)'
    New-Item -ItemType Directory -Force (Join-Path $m 'words') | Out-Null
    Get-Part "$hf/ivrit-ai/whisper-large-v3-turbo-ct2/resolve/72ad623a37947395efcc3933132353790e5a12f5/model.bin" (Join-Path $m 'words\model.bin') 'DB2A2265AA012C16C7DB9EDDA3D699C99F984EFDD3F2E22A72A8CE7E9720F3A2'
    & $py (Join-Path $p 'get_words_model.py'); Assert-Exit 'The words network could not be downloaded'

    Show-Step 6 'The separation network (350 MB)'  # last: the app takes the engine as ready when this file is there
    Get-Part "$hf/Ryan5453/unblend/resolve/30b749fd691312b1e4b3f8fe79df0b51cde836cd/bs_roformer_sw_fp16.onnx" (Join-Path $m 'sw_fp16.onnx') '560EF7646B40C0ED4AE958CAACBA4FCDC17F08649F8FD56034E5895A7E26ECAE'

    Show-Step 7 'Checking the engine and its speed on this computer (a few minutes)'
    $line = & $py (Join-Path $p 'check.py') | Where-Object { $_ -like 'R *' } | Select-Object -Last 1
    $r = $line.Substring(2) | ConvertFrom-Json
    $c = Get-CimInstance Win32_Processor | Select-Object -First 1; $g = Get-CimInstance Win32_VideoController
    $ram = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB)
    $txt = @("Music in Style - big computer", "Processor: $($c.Name.Trim()), $($c.NumberOfCores) cores", "Memory: $ram GB",
      "Graphics: $(($g | ForEach-Object { $_.Name }) -join ' + ')", "Engine: $line") -join "`r`n"
    [IO.File]::WriteAllText((Join-Path $p 'result.txt'), $txt, (New-Object Text.UTF8Encoding $true))
    if ($r.ok) { Remove-Item $t -Recurse -Force -Confirm:$false }  # only the folder this script made for its downloads
    Write-Host ''; Write-Host $txt
    try { Set-Clipboard $txt; $clip = $true } catch { $clip = $false }
    Write-Host ''
    if ($r.ok) { Write-Host "READY. One song of 4 minutes: about $($r.song) minutes." -ForegroundColor Green } else { Write-Host "NOT READY: $($r.why)" -ForegroundColor Yellow }
    if ($clip) { Write-Host 'The lines above are copied. Paste them to Claude (Ctrl+V).' }
  } catch {
    Write-Host ''; Write-Host "STOPPED: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host 'Run the same line again: it goes on from here. If it stops again, send Claude a picture of this window.'
  }
}
