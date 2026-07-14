"""古典文献参考数据（当前：Frawley 宫位征象表，data/horary_refs.json）。"""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from fastapi import APIRouter

router = APIRouter(tags=["refs"])

_DATA = Path(__file__).resolve().parents[1] / "data" / "horary_refs.json"


@lru_cache(maxsize=1)
def _load() -> dict:
    return json.loads(_DATA.read_text(encoding="utf-8"))


@router.get("/refs/houses")
def house_refs() -> dict:
    return _load()
