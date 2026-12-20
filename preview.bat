@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  start "" cmd /c "timeout /t 2 >nul & start http://127.0.0.1:4173/?preview=1"
  py -m http.server 4173
) else (
  where python >nul 2>nul
  if %errorlevel%==0 (
    start "" cmd /c "timeout /t 2 >nul & start http://127.0.0.1:4173/?preview=1"
    python -m http.server 4173
  ) else (
    echo Python 3 no esta instalado. Instala Python o abre la carpeta con VS Code y usa Live Server.
    pause
  )
)
endlocal
