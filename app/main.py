"""AstroNow 桌面入口：uvicorn 后台线程 + pywebview 窗口。

- 源码运行：python app/main.py（前端需先 npm run build）
- 冻结 exe：资源在 sys._MEIPASS；日志写 userdata/app.log；
  设 ASTRONOW_DEBUG=1 可开 WebView 开发者工具
"""
from __future__ import annotations

import os
import socket
import sys
import threading
import time
import traceback
import urllib.request
from pathlib import Path

FROZEN = getattr(sys, "frozen", False)

if FROZEN:
    RES = Path(getattr(sys, "_MEIPASS"))
    FRONTEND_DIST = RES / "frontend_dist"
    BASE = Path(sys.executable).resolve().parent
else:
    ROOT = Path(__file__).resolve().parents[1]
    sys.path.insert(0, str(ROOT / "backend"))
    FRONTEND_DIST = ROOT / "frontend" / "dist"
    BASE = ROOT

LOG_DIR = BASE / "userdata"
LOG_FILE = LOG_DIR / "app.log"


def _log(msg: str) -> None:
    try:
        LOG_DIR.mkdir(parents=True, exist_ok=True)
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(f"[{time.strftime('%H:%M:%S')}] {msg}\n")
    except OSError:
        pass


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def _run_server(port: int) -> None:
    try:
        import uvicorn
        from fastapi.staticfiles import StaticFiles
        from astronow_backend.server import create_app

        app = create_app()
        if FRONTEND_DIST.exists():
            app.mount("/", StaticFiles(directory=str(FRONTEND_DIST), html=True), name="spa")
            _log(f"frontend dist mounted: {FRONTEND_DIST}")
        else:
            _log(f"WARNING frontend dist missing: {FRONTEND_DIST}")
        uvicorn.run(app, host="127.0.0.1", port=port, log_level="warning")
    except Exception:
        _log("SERVER CRASH:\n" + traceback.format_exc())


def _wait_ready(port: int, timeout: float = 20.0) -> bool:
    deadline = time.time() + timeout
    url = f"http://127.0.0.1:{port}/api/health"
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1):
                return True
        except Exception:
            time.sleep(0.25)
    return False


def main() -> None:
    _log(f"=== start frozen={FROZEN} ===")
    import webview

    port = _free_port()
    threading.Thread(target=_run_server, args=(port,), daemon=True).start()
    ready = _wait_ready(port)
    _log(f"server ready={ready} port={port}")

    if ready:
        webview.create_window(
            title="AstroNow", url=f"http://127.0.0.1:{port}/",
            width=1440, height=900, min_size=(1100, 720),
        )
    else:
        tail = ""
        try:
            tail = LOG_FILE.read_text(encoding="utf-8")[-4000:]
        except OSError:
            pass
        html = ("<body style='background:#111;color:#eee;font-family:monospace'>"
                "<h3>AstroNow backend failed to start</h3>"
                f"<p>See log: {LOG_FILE}</p><pre style='white-space:pre-wrap'>{tail}</pre></body>")
        webview.create_window(title="AstroNow - Error", html=html, width=1000, height=700)

    webview.start(debug=os.environ.get("ASTRONOW_DEBUG") == "1")
    _log("window closed")


if __name__ == "__main__":
    main()
