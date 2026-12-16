@echo off
setlocal
cd /d "%~dp0"
echo Cvecara Mogli
echo Sajt:  http://127.0.0.1:3417/
echo Panel: http://127.0.0.1:3417/admin
echo.
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $env:HOST='127.0.0.1'; $env:PORT='3417'; $node=Get-Command node.exe -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty Source; if (!$node -or [int](& $node -p 'process.versions.node.split(String.fromCharCode(46))[0]') -lt 24) { $runtime=Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | Select-Object -First 1; if (!$runtime) {throw 'Za pokretanje je potreban Node.js 24 ili noviji.'}; $node=Join-Path $runtime.InstallLocation 'dependencies\node\bin\node.exe' }; $active=$false; try { $status=Invoke-RestMethod -Uri 'http://127.0.0.1:3417/api/catalog' -TimeoutSec 2; $active=($null -ne $status.products) } catch {}; if ($active) {Write-Output 'Sajt vec radi.'} else { Write-Output 'Ostavi ovaj prozor otvoren dok koristis sajt. Za zaustavljanje pritisni Ctrl+C.'; & $node server.mjs }"
pause
