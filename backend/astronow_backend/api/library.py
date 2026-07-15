"""研读模块：运行时加载用户自备的 PDF（书不随软件分发，版权友好）。

- 自动探测：userdata/library/*.pdf，或由用户提供路径载入
- 逐页文本提取（pypdf），结果缓存到 userdata/library/cache_<stem>.json
- 已知书目（按页数指纹）提供章节目录；未知书目退化为每 20 页一组
"""
from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..storage.store import data_dir

router = APIRouter(tags=["library"])

# 已知书目章节目录（标题+起始页为事实性信息）。页码为 PDF 页（1 起）。
KNOWN_TOCS: dict[str, list[dict]] = {
    "horary_textbook_489": [
        {"title": "Introduction 导言", "page": 9},
        {"title": "The Houses 宫位", "page": 40},
        {"title": "Turning the Chart 转宫", "page": 61},
        {"title": "The Planets 行星", "page": 70},
        {"title": "The Signs 星座", "page": 90},
        {"title": "Essential Dignity 先天尊贵", "page": 97},
        {"title": "Accidental Dignity 偶然尊贵", "page": 114},
        {"title": "Receptions 接纳关系", "page": 147},
        {"title": "Aspects 相位", "page": 169},
        {"title": "Antiscia 映点", "page": 197},
        {"title": "The Fixed Stars 恒星", "page": 212},
        {"title": "Arabian Parts 阿拉伯点", "page": 222},
        {"title": "Timing 应期", "page": 242},
        {"title": "What is the Question? 问题是什么", "page": 258},
        {"title": "1st House Questions 1宫的问题", "page": 267},
        {"title": "2nd House Questions 2宫的问题（失物/钱财）", "page": 275},
        {"title": "3rd House Questions 3宫的问题（真伪）", "page": 305},
        {"title": "4th House Questions 4宫的问题（房产）", "page": 311},
        {"title": "5th House Questions 5宫的问题（怀孕）", "page": 325},
        {"title": "6th & 8th House Questions 6/8宫的问题（医疗）", "page": 337},
        {"title": "7th House Questions 7宫的问题（婚恋/诉讼）", "page": 360},
        {"title": "When will I? 我何时会", "page": 370},
        {"title": "9th House Questions 9宫的问题（知识/考试）", "page": 408},
        {"title": "10th House Questions 10宫的问题（求职）", "page": 419},
        {"title": "11th House Questions 11宫的问题（愿望）", "page": 435},
        {"title": "12th House Questions 12宫的问题", "page": 439},
        {"title": "The Weather 天气", "page": 447},
        {"title": "Electing with Horary 择日", "page": 452},
        {"title": "Astrologer and Client 占星师与顾客", "page": 455},
    ],
}

_WATERMARK = re.compile(r"乾坤星命馆")


def _lib_dir() -> Path:
    d = data_dir() / "library"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _find_pdf() -> Path | None:
    pdfs = sorted(_lib_dir().glob("*.pdf"))
    return pdfs[0] if pdfs else None


def _cache_path(pdf: Path) -> Path:
    return _lib_dir() / f"cache_{pdf.stem}.json"


def _extract(pdf: Path) -> dict:
    cache = _cache_path(pdf)
    if cache.exists():
        try:
            return json.loads(cache.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            pass
    from pypdf import PdfReader
    reader = PdfReader(str(pdf))
    pages = []
    for p in reader.pages:
        t = p.extract_text() or ""
        t = _WATERMARK.sub("", t)
        t = re.sub(r"\n{3,}", "\n\n", t).strip()
        pages.append(t)
    data = {"title": pdf.stem, "pages": pages}
    try:
        cache.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    except OSError:
        pass
    return data


_mem: dict = {}


def _book() -> dict | None:
    pdf = _find_pdf()
    if pdf is None:
        return None
    if _mem.get("path") != str(pdf):
        data = _extract(pdf)
        _mem.clear()
        _mem.update({"path": str(pdf), **data})
    return _mem


def _toc(book: dict) -> list[dict]:
    n = len(book["pages"])
    if 480 <= n <= 500:                     # The Horary Textbook 指纹
        return KNOWN_TOCS["horary_textbook_489"]
    return [{"title": f"pp.{i + 1}-{min(i + 20, n)}", "page": i + 1} for i in range(0, n, 20)]


class LoadRequest(BaseModel):
    path: str


@router.get("/library/status")
def status():
    book = _book()
    if book is None:
        return {"loaded": False, "hint": str(_lib_dir())}
    return {"loaded": True, "title": book["title"], "pages": len(book["pages"]),
            "toc": _toc(book)}


@router.post("/library/load")
def load(req: LoadRequest):
    src = Path(req.path.strip().strip('"'))
    if not src.exists() or src.suffix.lower() != ".pdf":
        raise HTTPException(status_code=422, detail="not a valid pdf path")
    dst = _lib_dir() / src.name
    if src.resolve() != dst.resolve():
        shutil.copy2(src, dst)
    _mem.clear()
    return status()


@router.get("/library/page/{n}")
def page(n: int):
    book = _book()
    if book is None:
        raise HTTPException(status_code=404, detail="no book loaded")
    pages = book["pages"]
    if not 1 <= n <= len(pages):
        raise HTTPException(status_code=422, detail="page out of range")
    return {"n": n, "total": len(pages), "text": pages[n - 1]}


@router.get("/library/search")
def search(q: str, limit: int = 30):
    book = _book()
    if book is None or not q.strip():
        return []
    q = q.strip()
    out = []
    for i, text in enumerate(book["pages"], start=1):
        pos = text.find(q)
        if pos >= 0:
            lo = max(0, pos - 40)
            out.append({"page": i, "snippet": text[lo:pos + len(q) + 60].replace("\n", " ")})
            if len(out) >= limit:
                break
    return out
