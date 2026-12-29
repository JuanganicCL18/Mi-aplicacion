@echo off
setlocal
set "NODE_EXE=node"
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" set "NODE_EXE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
where node >nul 2>nul
if errorlevel 1 if not exist "%NODE_EXE%" (
  echo No encontre Node.js. Instala Node.js LTS o ejecuta Bridge desde la terminal de Sigboy.
  pause
  exit /b 1
)
start "Sigboy Bridge" "%NODE_EXE%" "%~dp0bridge.mjs"
timeout /t 2 /nobreak >nul
start "" http://localhost:19420/
endlocal
