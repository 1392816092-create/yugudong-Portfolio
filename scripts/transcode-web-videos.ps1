param(
  [string]$ProjectRoot = (Split-Path -Parent $PSScriptRoot),
  [string]$FfmpegPath = "",
  [string]$WatermarkFontPath = "C:\Windows\Fonts\msyh.ttc"
)

$ErrorActionPreference = "Stop"

if (-not $FfmpegPath) {
  $ffmpegCommand = Get-Command ffmpeg -ErrorAction SilentlyContinue
  if ($ffmpegCommand) {
    $FfmpegPath = $ffmpegCommand.Source
  } else {
    $wingetPackageRoot = Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Packages"
    $FfmpegPath = Get-ChildItem -LiteralPath $wingetPackageRoot -Recurse -File -Filter "ffmpeg.exe" |
      Where-Object { $_.FullName -match "Gyan\.FFmpeg" } |
      Select-Object -First 1 -ExpandProperty FullName
  }
}

if (-not $FfmpegPath -or -not (Test-Path -LiteralPath $FfmpegPath)) {
  throw "FFmpeg is not available. Install Gyan.FFmpeg before running this script."
}

if (-not (Test-Path -LiteralPath $WatermarkFontPath)) {
  throw "Watermark font is not available: $WatermarkFontPath"
}

# Keep the script compatible with Windows PowerShell's legacy source encoding.
$watermarkText = "{0}{1}" -f [char]0x571F, [char]0x4EBA
$escapedFontPath = $WatermarkFontPath.Replace("\", "/").Replace(":", "\:")
$watermarkFilter = @(
  "drawtext=fontfile='$escapedFontPath':text='$watermarkText':fontsize=h/15:fontcolor=white@0.18:shadowcolor=black@0.45:shadowx=2:shadowy=2:x=(w-tw)*(0.5+0.38*sin(t*0.33)):y=(h-th)*(0.5+0.32*cos(t*0.27))"
  "drawtext=fontfile='$escapedFontPath':text='$watermarkText':fontsize=h/24:fontcolor=white@0.72:box=1:boxcolor=black@0.24:boxborderw=10:shadowcolor=black@0.55:shadowx=2:shadowy=2:x=w-tw-w*0.035:y=h-th-h*0.035"
) -join ","

$contentPath = Join-Path $ProjectRoot "content\projects.json"
$sourceRoot = Split-Path -Parent $ProjectRoot
$outputRoot = Join-Path $ProjectRoot "public\media"
$projects = Get-Content -Raw -Encoding UTF8 -LiteralPath $contentPath | ConvertFrom-Json

foreach ($project in $projects) {
  if (-not $project.trailer) { continue }

  $folder = [Uri]::UnescapeDataString(($project.trailer -replace "^/media/", "" -replace "/trailer\.mp4$", ""))
  $source = Join-Path (Join-Path $sourceRoot $folder) "trailer.mp4"
  $outputDirectory = Join-Path $outputRoot $folder
  $output = Join-Path $outputDirectory "trailer.mp4"
  $renderingOutput = Join-Path $outputDirectory "trailer.rendering.mp4"

  if (-not (Test-Path -LiteralPath $source)) {
    throw "Missing source video: $source"
  }

  New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null
  Remove-Item -LiteralPath $renderingOutput -Force -ErrorAction SilentlyContinue
  Write-Host "Transcoding watermarked public video: $($project.title)"

  & $FfmpegPath `
    -hide_banner `
    -loglevel warning `
    -stats `
    -y `
    -i $source `
    -map "0:v:0" `
    -map "0:a?" `
    -vf $watermarkFilter `
    -c:v h264_nvenc `
    -preset p5 `
    -tune hq `
    -rc vbr `
    -cq 22 `
    -b:v 3500k `
    -maxrate 4000k `
    -bufsize 8000k `
    -spatial-aq 1 `
    -temporal-aq 1 `
    -pix_fmt yuv420p `
    -c:a aac `
    -b:a 128k `
    -ac 2 `
    -movflags +faststart `
    $renderingOutput

  if ($LASTEXITCODE -ne 0) {
    Remove-Item -LiteralPath $renderingOutput -Force -ErrorAction SilentlyContinue
    throw "FFmpeg failed for: $($project.title)"
  }

  Move-Item -LiteralPath $renderingOutput -Destination $output -Force
}

Write-Host "All watermarked public videos are ready in $outputRoot"
