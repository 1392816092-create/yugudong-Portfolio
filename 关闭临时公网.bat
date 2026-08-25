@echo off
setlocal
cd /d "%~dp0"

echo Closing the temporary public tunnel...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$tool=(Resolve-Path '.\.tools\cloudflared.exe' -ErrorAction SilentlyContinue).Path; Get-CimInstance Win32_Process -Filter \"Name='cloudflared.exe'\" | Where-Object {$_.ExecutablePath -eq $tool} | ForEach-Object {Stop-Process -Id $_.ProcessId -Force}"

echo Closing the read-only public preview proxy...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object {$_.CommandLine -match 'public-preview-proxy\.mjs'} | ForEach-Object {Stop-Process -Id $_.ProcessId -Force}"

echo.
echo The temporary public address is now offline.
echo The local portfolio server is still running.
pause
