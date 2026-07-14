"""离线城市库检索（GeoNames cities15000，32k+ 城市，见 scripts/build_cities.py）。

数据已按人口降序预排序，线性扫描即天然按人口排名。
"""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from ..schemas import City

_DATA = Path(__file__).resolve().parents[1] / "data" / "cities.json"


@lru_cache(maxsize=1)
def _load() -> list[City]:
    raw = json.loads(_DATA.read_text(encoding="utf-8"))
    return [City(**x) for x in raw]


def search(q: str, limit: int = 20) -> list[City]:
    q = q.strip().lower()
    if not q:
        return []
    starts: list[City] = []
    contains: list[City] = []
    for c in _load():
        nl = c.name.lower()
        if nl.startswith(q) or (c.name_zh and c.name_zh.startswith(q)):
            starts.append(c)
            if len(starts) >= limit:
                break
        elif len(contains) < limit and (q in nl or (c.name_zh and q in c.name_zh)):
            contains.append(c)
    return (starts + contains)[:limit]
