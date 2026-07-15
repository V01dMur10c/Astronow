"""FastAPI 应用工厂。开发时 vite(5173) 跨端口访问，故开 CORS。"""
from __future__ import annotations

import mimetypes

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import __version__
from .api import charts, library, locations, archives, refs, report, settings as settings_api, parse as parse_api


def _fix_mimetypes() -> None:
    """Windows 下 mimetypes 读注册表，.js 常被改成 text/plain，
    导致浏览器按严格 MIME 规则拒绝执行 ES module。这里强制注册正确类型。"""
    for mime, ext in (
        ("application/javascript", ".js"),
        ("application/javascript", ".mjs"),
        ("text/css", ".css"),
        ("image/svg+xml", ".svg"),
        ("application/json", ".json"),
        ("application/wasm", ".wasm"),
        ("text/html", ".html"),
    ):
        mimetypes.add_type(mime, ext)


def create_app() -> FastAPI:
    _fix_mimetypes()
    app = FastAPI(title="AstroNow Backend", version=__version__)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )
    for router in (charts.router, locations.router, archives.router, library.router,
                   refs.router, report.router, settings_api.router, parse_api.router):
        app.include_router(router, prefix="/api")

    @app.get("/api/health")
    def health():
        return {"status": "ok", "version": __version__}

    return app
