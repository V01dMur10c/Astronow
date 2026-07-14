"""报告导出：前端生成完整 HTML（含 A4 打印样式），后端落盘并用默认浏览器打开。

浏览器中 Ctrl+P（或页面上的打印按钮）即可另存为 PDF —— 零额外依赖的导出方案。
"""
from __future__ import annotations

import re
import time
import webbrowser

from fastapi import APIRouter
from pydantic import BaseModel

from ..storage.store import data_dir

router = APIRouter(tags=["report"])


class ReportRequest(BaseModel):
    html: str
    title: str = "report"


class ReportResponse(BaseModel):
    ok: bool
    path: str = ""


def _safe_name(title: str) -> str:
    name = re.sub(r"[^\w一-鿿-]+", "_", title).strip("_") or "report"
    return f"{name}_{time.strftime('%Y%m%d_%H%M%S')}.html"


@router.post("/report/open", response_model=ReportResponse)
def open_report(req: ReportRequest) -> ReportResponse:
    out_dir = data_dir() / "reports"
    out_dir.mkdir(parents=True, exist_ok=True)
    path = out_dir / _safe_name(req.title)
    path.write_text(req.html, encoding="utf-8")
    try:
        webbrowser.open(path.resolve().as_uri())
    except Exception:
        pass  # 打不开浏览器也已落盘，前端会显示路径
    return ReportResponse(ok=True, path=str(path))
