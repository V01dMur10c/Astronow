@echo off
rem 源码方式直接运行（打包后请直接用 dist\AstroNow\AstroNow.exe）
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
    echo 尚未安装环境，请先双击 build_exe.bat
    pause & exit /b 1
)
if not exist "frontend\dist\index.html" (
    echo 前端尚未构建，请先双击 build_exe.bat
    pause & exit /b 1
)
start "" ".venv\Scripts\pythonw.exe" app\main.py
