@echo off
rem ============================================================
rem  AstroNow one-click build:  double-click me
rem  Output: dist\AstroNow\AstroNow.exe
rem  Requires Python 3.10+ and Node 18+ (build-time only)
rem  All deps and caches stay inside this project folder
rem ============================================================
setlocal
cd /d "%~dp0"
set "PIP_CACHE_DIR=%~dp0.cache\pip"
set "npm_config_cache=%~dp0.cache\npm"

echo [1/4] Python venv...
if not exist ".venv\Scripts\python.exe" (
    python -m venv .venv || goto :fail
)
".venv\Scripts\python.exe" -m pip install -q --upgrade pip || goto :fail
".venv\Scripts\python.exe" -m pip install -q -e "backend[dev]" pyinstaller || goto :fail

echo [2/4] Frontend build...
cd frontend
if not exist "node_modules" ( call npm install --no-audit --no-fund || goto :fail )
call npm run build || goto :fail
cd ..

echo [3/4] PyInstaller...
".venv\Scripts\python.exe" -m PyInstaller --noconfirm --clean --onedir --windowed ^
    --name AstroNow ^
    --paths backend ^
    --add-data "frontend\dist;frontend_dist" ^
    --collect-data kerykeion ^
    --collect-data timezonefinder ^
    --collect-data tzdata ^
    --collect-all webview ^
    --hidden-import astronow_backend ^
    app\main.py || goto :fail

echo [4/4] Done!
echo.
echo   EXE: %~dp0dist\AstroNow\AstroNow.exe
echo   (copy the whole dist\AstroNow folder anywhere; data lives in userdata\ next to the exe)
echo.
pause
exit /b 0

:fail
echo.
echo BUILD FAILED - please send the error above to Claude.
pause
exit /b 1
