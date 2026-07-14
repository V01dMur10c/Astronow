"""古典文献参考数据（Frawley 宫位/行星征象与转宫规则，data/horary_refs.json）。"""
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


@router.get("/refs")
def all_refs() -> dict:
    return _load()


@router.get("/refs/houses")
def house_refs() -> dict:
    d = _load()
    return {"source": d["source"], "houses": d["houses"]}
