# AstroNow 环境安装（Windows）——依赖与缓存全部落在项目根，不占用 C 盘
# 需要：Python >= 3.10, Node >= 18
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

# pip / npm 缓存重定向到项目内
$env:PIP_CACHE_DIR = "$root\.cache\pip"
$env:npm_config_cache = "$root\.cache\npm"

if (-not (Test-Path ".venv")) { python -m venv .venv }
& ".venv\Scripts\python.exe" -m pip install --upgrade pip
& ".venv\Scripts\python.exe" -m pip install -e "backend[dev]"

Set-Location "$root\frontend"
npm install

Write-Host "`n完成。开发模式: scripts\dev.ps1 ；测试: scripts\test.ps1" -ForegroundColor Green
