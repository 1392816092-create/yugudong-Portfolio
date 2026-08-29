param(
  [string]$ProjectRoot = (Split-Path -Parent $PSScriptRoot),
  [string]$FfmpegPath = ""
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

  if (-not (Test-Path -LiteralPath $source)) {
    throw "Missing source video: $source"
  }

  New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null
  Write-Host "Transcoding: $($project.title)"

  & $FfmpegPath `
    -hide_banner `
    -loglevel warning `
    -stats `
    -y `
    -i $source `
    -map "0:v:0" `
    -map "0:a?" `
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
    $output

  if ($LASTEXITCODE -ne 0) {
    throw "FFmpeg failed for: $($project.title)"
  }
}

Write-Host "All web videos are ready in $outputRoot"
