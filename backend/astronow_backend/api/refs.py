"""古典文献参考数据（Frawley 宫位/行星征象与转宫规则，data/horary_refs.json）。"""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from fastapi import APIRouter

router = APIRouter(tags=["refs"])

from .. import schemas  # noqa: F401
from ..core import dignities as dg


def _dignity_table() -> list[dict]:
    """按星座列出必然尊贵（庙/旺/三分昼夜/界/面/陷/落）——古典公共领域表。"""
    rows = []
    for sign in dg.SIGNS:
        terms = [{"planet": pl, "upto": up} for pl, up in dg.TERMS_EGYPTIAN[sign]]
        rows.append({
            "sign": sign,
            "domicile": dg.domicile_ruler(sign),
            "exaltation": dg.exaltation_ruler(sign),
            "triplicity_day": dg.triplicity_ruler(sign, True),
            "triplicity_night": dg.triplicity_ruler(sign, False),
            "terms": terms,
            "faces": list(dg.FACES[sign]),
            "detriment": dg.detriment_planet(sign),
            "fall": dg.fall_planet(sign),
        })
    return rows


# 相位定义（角度/古典容许度/性质）——公共领域古典约定
_ASPECTS = [
    {"key": "conjunction", "angle": 0, "orb": 0, "nature": "variable"},
    {"key": "sextile", "angle": 60, "orb": 6, "nature": "benefic"},
    {"key": "square", "angle": 90, "orb": 8, "nature": "malefic"},
    {"key": "trine", "angle": 120, "orb": 8, "nature": "benefic"},
    {"key": "opposition", "angle": 180, "orb": 9, "nature": "malefic"},
]



_DATA = Path(__file__).resolve().parents[1] / "data" / "horary_refs.json"


@lru_cache(maxsize=1)
def _load() -> dict:
    return json.loads(_DATA.read_text(encoding="utf-8"))


@router.get("/refs")
def all_refs() -> dict:
    d = dict(_load())
    d["dignity_table"] = _dignity_table()
    d["aspects_ref"] = _ASPECTS
    return d


@router.get("/refs/houses")
def house_refs() -> dict:
    d = _load()
    return {"source": d["source"], "houses": d["houses"]}
