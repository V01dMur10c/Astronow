"""AstroNow 桌面入口：uvicorn 后台线程 + pywebview 窗口。

开发模式请直接用 scripts/dev.ps1（vite dev + uvicorn --reload）。
"""
from __future__ import annotations

import socket
import sys
import threading
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

FRONTEND_DIST = ROOT / "frontend" / "dist"


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def _run_server(port: int) -> None:
    import uvicorn
    from fastapi.staticfiles import StaticFiles
    from astronow_backend.server import create_app

    app = create_app()
    if FRONTEND_DIST.exists():
        app.mount("/", StaticFiles(directory=str(FRONTEND_DIST), html=True), name="spa")
    uvicorn.run(app, host="127.0.0.1", port=port, log_level="warning")


def main() -> None:
    import webview

    port = _free_port()
    threading.Thread(target=_run_server, args=(port,), daemon=True).start()
    time.sleep(0.8)  # 等待 uvicorn 就绪；正式版轮询 /api/health
    webview.create_window(
        title="AstroNow",
        url=f"http://127.0.0.1:{port}/",
        width=1440, height=900, min_size=(1100, 720),
    )
    webview.start()


if __name__ == "__main__":
    main()
