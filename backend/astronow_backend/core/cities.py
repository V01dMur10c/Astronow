"""离线城市库检索。

数据文件 data/cities.json：[{name, name_zh, country, lng, lat, tz_str}]。
当前内置精简种子库；M3 换 GeoNames cities15000 生成的完整库（脚本 scripts/build_cities.py，待写）。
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
    starts, contains = [], []
    for c in _load():
        names = (c.name.lower(), c.name_zh)
        if any(n.startswith(q) for n in names if n):
            starts.append(c)
        elif any(q in n for n in names if n):
            contains.append(c)
        if len(starts) >= limit:
            break
    return (starts + contains)[:limit]
