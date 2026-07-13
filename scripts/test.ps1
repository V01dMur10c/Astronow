# 全量测试：后端 pytest + 前端 vitest
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

Set-Location "$root\backend"
& "$root\.venv\Scripts\python.exe" -m pytest -v

Set-Location "$root\frontend"
npm test
