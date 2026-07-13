"""AstroNow 桌面入口：uvicorn 后台线程 + pywebview 窗口。

支持两种运行方式：
- 源码运行：python app/main.py（前端需先 npm run build）
- PyInstaller 冻结 exe：资源在 sys._MEIPASS，用户数据在 exe 旁 userdata/
"""
from __future__ import annotations

import socket
import sys
import threading
import time
import urllib.request
from pathlib import Path

FROZEN = getattr(sys, "frozen", False)

if FROZEN:
    RES = Path(getattr(sys, "_MEIPASS"))
    FRONTEND_DIST = RES / "frontend_dist"
else:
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


def _wait_ready(port: int, timeout: float = 15.0) -> None:
    deadline = time.time() + timeout
    url = f"http://127.0.0.1:{port}/api/health"
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1):
                return
        except Exception:
            time.sleep(0.2)


def main() -> None:
    import webview

    port = _free_port()
    threading.Thread(target=_run_server, args=(port,), daemon=True).start()
    _wait_ready(port)
    webview.create_window(
        title="AstroNow",
        url=f"http://127.0.0.1:{port}/",
        width=1440, height=900, min_size=(1100, 720),
    )
    webview.start()


if __name__ == "__main__":
    main()
