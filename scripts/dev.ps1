# 开发模式：后端 8787 (--reload) + 前端 vite 5173（代理 /api）
$root = Split-Path -Parent $PSScriptRoot

Start-Process -NoNewWindow "$root\.venv\Scripts\python.exe" -ArgumentList `
    "-m", "uvicorn", "astronow_backend.server:create_app", "--factory", `
    "--port", "8787", "--reload", "--app-dir", "$root\backend"

Set-Location "$root\frontend"
npm run dev
