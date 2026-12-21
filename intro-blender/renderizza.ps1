<#
.SYNOPSIS
  Rigenera e renderizza l'intro cinematografica di ESPOSIZIONE (Blender 5.2+ + FFmpeg).

.EXAMPLE
  .\renderizza.ps1 -Anteprima      # costruisce il .blend e renderizza 8 fotogrammi chiave (960x540)
  .\renderizza.ps1 -Finale         # renderizza tutti i 216 fotogrammi 1080p, audio WAV e MP4 finali
  .\renderizza.ps1 -SoloAudio      # rigenera solo audio/esposizione_intro.wav e rimuxa l'MP4 se presente
#>
param(
  [switch]$Anteprima,
  [switch]$Finale,
  [switch]$SoloAudio,
  [int]$Samples = 36,
  [string]$BlenderExe = ""
)

$ErrorActionPreference = "Stop"
$Qui = Split-Path -Parent $MyInvocation.MyCommand.Path
$Blend = Join-Path $Qui "esposizione_intro.blend"
$ScriptScena = Join-Path $Qui "costruisci_scena.py"
$ScriptAudio = Join-Path $Qui "genera_audio.py"
$FramesDir = Join-Path $Qui "frames"
$PrevDir = Join-Path $Qui "anteprime"
$AudioWav = Join-Path $Qui "audio\esposizione_intro.wav"
$Mp4Out = Join-Path $Qui "esposizione_intro_1080p.mp4"
$Mp4Mute = Join-Path $Qui "esposizione_intro_1080p_muto.mp4"
$PosterOut = Join-Path $Qui "poster_finale_1080p.png"

if (-not $Anteprima -and -not $Finale -and -not $SoloAudio) {
  Write-Host "Specifica -Anteprima, -Finale oppure -SoloAudio." -ForegroundColor Yellow
  exit 1
}

if ([string]::IsNullOrWhiteSpace($BlenderExe)) {
  $candidati = @(
    "C:\Users\Utente\AppData\Local\Programs\Blender\5.2.4\blender.exe",
    "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"
  )
  foreach ($c in $candidati) {
    if (Test-Path $c) { $BlenderExe = $c; break }
  }
  if ([string]::IsNullOrWhiteSpace($BlenderExe)) {
    $cmd = Get-Command blender -ErrorAction SilentlyContinue
    if ($cmd) { $BlenderExe = $cmd.Source }
  }
}

if (-not (Test-Path $BlenderExe)) {
  throw "Blender non trovato. Passa il percorso con -BlenderExe."
}

$Ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue)?.Source
if (($Finale -or $SoloAudio) -and -not $Ffmpeg) {
  throw "FFmpeg non trovato nel PATH."
}

if ($SoloAudio) {
  Write-Host "==> Sintesi audio..." -ForegroundColor Cyan
  & $BlenderExe --background --python-exit-code 1 --python $ScriptAudio
  if (Test-Path $Mp4Mute) {
    Write-Host "==> Mux audio + video..." -ForegroundColor Cyan
    & $Ffmpeg -y -i $Mp4Mute -i $AudioWav -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $Mp4Out
  }
  exit 0
}

Write-Host "==> Costruzione scena Blender..." -ForegroundColor Cyan
& $BlenderExe --background --python-exit-code 1 --python $ScriptScena

if ($Anteprima) {
  New-Item -ItemType Directory -Force $PrevDir | Out-Null
  Write-Host "==> Render 8 fotogrammi chiave (1280x720 @ 40 samples)..." -ForegroundColor Cyan
  $expr = @"
import bpy, os, time
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'CUDA'
prefs.refresh_devices()
has_gpu = False
for d in prefs.devices:
    d.use = (d.type == 'CUDA')
    has_gpu = has_gpu or d.use
s = bpy.context.scene
s.cycles.device = 'GPU' if has_gpu else 'CPU'
s.render.resolution_x = 1280
s.render.resolution_y = 720
s.cycles.samples = 40
out_dir = r'$PrevDir'
for f in [18, 42, 62, 74, 90, 110, 140, 192]:
    s.frame_set(f)
    s.render.filepath = os.path.join(out_dir, f'prev_{f:03d}.png')
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    print(f'FRAME {f:03d}: {time.time()-t0:.2f}s', flush=True)
"@
  & $BlenderExe --background $Blend --python-exit-code 1 --python-expr $expr
  Write-Host "Anteprime salvate in: $PrevDir" -ForegroundColor Green
  exit 0
}

if ($Finale) {
  New-Item -ItemType Directory -Force $FramesDir | Out-Null
  Write-Host "==> Render animazione completa 1920x1080 @ $Samples samples (216 fotogrammi)..." -ForegroundColor Cyan
  $pattern = Join-Path $FramesDir "frame_####.png"
  $renderSetup = "import bpy; p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='CUDA'; p.refresh_devices(); [setattr(d,'use',d.type=='CUDA') for d in p.devices]; g=any(d.use for d in p.devices); s=bpy.context.scene; s.cycles.device='GPU' if g else 'CPU'; s.cycles.samples=$Samples; s.render.filepath=r'$pattern'; print('RENDER_DEVICE:', s.cycles.device, flush=True)"
  & $BlenderExe --background $Blend --python-exit-code 1 --python-expr $renderSetup --render-anim

  $framePoster = Join-Path $FramesDir "frame_0192.png"
  if (Test-Path $framePoster) {
    Copy-Item -Force $framePoster $PosterOut
  }

  Write-Host "==> Sintesi audio stereo 48 kHz..." -ForegroundColor Cyan
  & $BlenderExe --background --python-exit-code 1 --python $ScriptAudio

  Write-Host "==> Codifica MP4 H.264 (muto + master con audio)..." -ForegroundColor Cyan
  $seq = Join-Path $FramesDir "frame_%04d.png"
  & $Ffmpeg -y -framerate 24 -i $seq -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart $Mp4Mute
  & $Ffmpeg -y -i $Mp4Mute -i $AudioWav -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $Mp4Out

  Write-Host "Fatto! Video finale: $Mp4Out" -ForegroundColor Green
}
