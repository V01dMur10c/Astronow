#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

"$ROOT/.venv/bin/python" -m uvicorn astronow_backend.server:create_app --factory \
    --port 8787 --reload --app-dir "$ROOT/backend" &
BACK_PID=$!
trap "kill $BACK_PID" EXIT

cd "$ROOT/frontend"
npm run dev
