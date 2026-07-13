@echo off
rem ============================================================
rem  AstroNow 一键打包：双击本文件 -> dist\AstroNow.exe
rem  需要本机已安装 Python 3.10+ 与 Node 18+（仅首次构建用到）
rem  依赖与缓存全部落在本项目目录，不占用 C 盘
rem ============================================================
setlocal
cd /d "%~dp0"
set "PIP_CACHE_DIR=%~dp0.cache\pip"
set "npm_config_cache=%~dp0.cache\npm"

echo [1/4] Python 虚拟环境...
if not exist ".venv\Scripts\python.exe" (
    python -m venv .venv || goto :fail
)
".venv\Scripts\python.exe" -m pip install -q --upgrade pip || goto :fail
".venv\Scripts\python.exe" -m pip install -q -e "backend[dev]" pyinstaller || goto :fail

echo [2/4] 前端构建...
cd frontend
if not exist "node_modules" ( call npm install --no-audit --no-fund || goto :fail )
call npm run build || goto :fail
cd ..

echo [3/4] PyInstaller 打包...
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

echo [4/4] 完成！
echo.
echo   可执行程序: %~dp0dist\AstroNow\AstroNow.exe
echo   （整个 dist\AstroNow 文件夹可拷走使用，数据存在 exe 旁 userdata\）
echo.
pause
exit /b 0

:fail
echo.
echo 构建失败，请把上方错误信息发给 Claude 修复。
pause
exit /b 1
