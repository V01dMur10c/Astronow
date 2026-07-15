@echo off
rem ============================================================
rem  AstroNow one-click build:  double-click me
rem  Output: dist\AstroNow\AstroNow.exe
rem  Log:    build_log.txt (send it to Claude if build fails)
rem ============================================================
setlocal EnableDelayedExpansion
cd /d "%~dp0"
set "PIP_CACHE_DIR=%~dp0.cache\pip"
set "npm_config_cache=%~dp0.cache\npm"
set "LOG=%~dp0build_log.txt"
echo AstroNow build log > "%LOG%"

echo [0/4] Checking Python and Node...
set "PY="
py -3 --version >nul 2>&1 && set "PY=py -3"
if not defined PY ( python --version >nul 2>&1 && set "PY=python" )
if not defined PY (
    echo ERROR: Python not found. Install Python 3.10+ from python.org
    echo        and check "Add python.exe to PATH" during install.
    goto :fail
)
%PY% --version
%PY% --version >> "%LOG%" 2>&1
where node >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found. Install Node 18+ from nodejs.org
    goto :fail
)
node --version
node --version >> "%LOG%" 2>&1

echo [1/4] Python venv...
if not exist ".venv\Scripts\python.exe" (
    %PY% -m venv .venv >> "%LOG%" 2>&1
    if errorlevel 1 ( echo venv creation failed & goto :fail )
)
".venv\Scripts\python.exe" -m pip install --upgrade pip >> "%LOG%" 2>&1
if errorlevel 1 ( echo pip upgrade failed & goto :fail )
echo   installing backend deps (first time takes a few minutes)...
".venv\Scripts\python.exe" -m pip install -e "backend[dev]" pyinstaller >> "%LOG%" 2>&1
if errorlevel 1 ( echo pip install failed & goto :fail )

echo [2/4] Frontend build...
cd frontend
if not exist "node_modules" (
    call npm install --no-audit --no-fund >> "%LOG%" 2>&1
    if errorlevel 1 ( cd .. & echo npm install failed & goto :fail )
)
call npm run build >> "%LOG%" 2>&1
if errorlevel 1 ( cd .. & echo frontend build failed & goto :fail )
cd ..

echo [3/4] PyInstaller (takes a while)...
rem -- keep user data across rebuilds --
if exist "dist\AstroNow\userdata" (
    if exist ".userdata_backup" rmdir /s /q ".userdata_backup"
    move "dist\AstroNow\userdata" ".userdata_backup" >nul
)
".venv\Scripts\python.exe" -m PyInstaller --noconfirm --clean --onedir --windowed ^
    --name AstroNow ^
    --icon "assets\icon.ico" ^
    --paths backend ^
    --add-data "frontend\dist;frontend_dist" ^
    --add-data "backend\astronow_backend\data;astronow_backend\data" ^
    --collect-data kerykeion ^
    --collect-data timezonefinder ^
    --collect-data tzdata ^
    --collect-all webview ^
    --hidden-import astronow_backend ^
    app\main.py >> "%LOG%" 2>&1
if errorlevel 1 ( echo PyInstaller failed & goto :fail )
if exist ".userdata_backup" (
    move ".userdata_backup" "dist\AstroNow\userdata" >nul
    echo   userdata restored.
)

echo [4/4] Done!
echo.
echo   EXE: %~dp0dist\AstroNow\AstroNow.exe
echo   (copy the whole dist\AstroNow folder anywhere; data lives in userdata\ next to the exe)
echo.
pause
exit /b 0

:fail
echo.
echo BUILD FAILED - see build_log.txt, last lines:
echo ----------------------------------------------
powershell -NoProfile -Command "Get-Content -Tail 25 '%LOG%'" 2>nul
echo ----------------------------------------------
echo Please send build_log.txt (or the lines above) to Claude.
pause
exit /b 1
