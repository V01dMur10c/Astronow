"""FastAPI 应用工厂。开发时 vite(5173) 跨端口访问，故开 CORS。"""
from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import charts, locations, archives, settings as settings_api, parse as parse_api


def create_app() -> FastAPI:
    app = FastAPI(title="AstroNow Backend", version="0.1.0")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )
    for router in (charts.router, locations.router, archives.router,
                   settings_api.router, parse_api.router):
        app.include_router(router, prefix="/api")

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    return app
