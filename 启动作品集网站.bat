@echo off
setlocal
cd /d "%~dp0"

set "HOST=0.0.0.0"
set "PORT=3000"
set "ADMIN_PASSWORD=admin123"
set "SITE_URL=http://127.0.0.1:3000/"
set "NODE_EXE=F:\Portfolio\.tools\nodejs\node.exe"
set "LAN_IP="

for /f "usebackq delims=" %%I in (`powershell -NoProfile -Command "$ip=(Get-NetIPConfiguration ^| Where-Object {$_.IPv4DefaultGateway -ne $null -and $_.NetAdapter.Status -eq 'Up' -and $_.NetAdapter.HardwareInterface} ^| ForEach-Object {$_.IPv4Address.IPAddress} ^| Select-Object -First 1); if($ip){$ip}"`) do set "LAN_IP=%%I"
if not defined LAN_IP set "LAN_IP=127.0.0.1"
set "LAN_URL=http://%LAN_IP%:%PORT%/"

if exist "%NODE_EXE%" goto node_ready

for /f "delims=" %%I in ('where node.exe 2^>nul') do (
  set "NODE_EXE=%%I"
  goto node_ready
)

echo Node.js was not found.
echo Please install Node.js or add node.exe to PATH.
pause
exit /b 1

:node_ready
if exist ".next\BUILD_ID" goto build_ready

for %%I in ("%NODE_EXE%") do set "NPM_CMD=%%~dpInpm.cmd"
if not exist "%NPM_CMD%" (
  echo npm.cmd was not found next to Node.js.
  pause
  exit /b 1
)

echo Building the Next.js portfolio for the first run...
call "%NPM_CMD%" run build
if errorlevel 1 (
  echo The Next.js build failed.
  pause
  exit /b 1
)

:build_ready
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { $r=Invoke-WebRequest -UseBasicParsing -Uri '%SITE_URL%' -TimeoutSec 1; if($r.StatusCode -eq 200 -and $r.Content -match 'AIGC'){exit 0} } catch {}; exit 1"
if not errorlevel 1 goto open_site

echo Starting the local Next.js portfolio server...
start "AIGC Portfolio Next.js Server" cmd /k ""%NODE_EXE%" "server.mjs""

powershell -NoProfile -ExecutionPolicy Bypass -Command "for($i=0;$i -lt 120;$i++){try{$r=Invoke-WebRequest -UseBasicParsing -Uri '%SITE_URL%' -TimeoutSec 1;if($r.StatusCode -eq 200 -and $r.Content -match 'AIGC'){exit 0}}catch{};Start-Sleep -Milliseconds 250};exit 1"
if errorlevel 1 (
  echo The server failed to start. Check the server window for details.
  pause
  exit /b 1
)

:open_site
echo Opening %SITE_URL%
echo.
echo Local network address: %LAN_URL%
echo Open this address on a phone or another computer connected to the same Wi-Fi.
start "" "%SITE_URL%"
echo.
pause
exit /b 0
