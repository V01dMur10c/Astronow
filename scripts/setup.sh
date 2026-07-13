#!/usr/bin/env bash
# AstroNow 环境安装（Linux/macOS）——全部装在项目根
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

[ -d .venv ] || python3 -m venv .venv
.venv/bin/python -m pip install --upgrade pip
.venv/bin/python -m pip install -e "backend[dev]"

cd "$ROOT/frontend"
npm install

echo "完成。开发模式: scripts/dev.sh ；测试: scripts/test.sh"
