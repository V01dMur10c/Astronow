@echo off
rem Run from source (after building, prefer dist\AstroNow\AstroNow.exe)
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
    echo Environment not installed. Double-click build_exe.bat first.
    pause & exit /b 1
)
if not exist "frontend\dist\index.html" (
    echo Frontend not built. Double-click build_exe.bat first.
    pause & exit /b 1
)
start "" ".venv\Scripts\pythonw.exe" app\main.py
