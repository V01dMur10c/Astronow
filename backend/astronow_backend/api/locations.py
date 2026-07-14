from __future__ import annotations

from fastapi import APIRouter, HTTPException

from ..core import cities
from ..core.tz import tz_at
from ..schemas import City, SavedLocation
from ..storage import store

router = APIRouter(tags=["locations"])


@router.get("/locations/search", response_model=list[City])
def search(q: str, limit: int = 20):
    """离线库检索；结果不足时自动用 Open-Meteo 免认证 API 兜底（无网则静默跳过）。"""
    limit = min(limit, 50)
    offline = cities.search(q, limit=limit)
    if len(offline) >= 3:
        return offline
    merged = list(offline)
    seen = {(c.name.lower(), round(c.lat, 1), round(c.lng, 1)) for c in offline}
    for c in _search_online(q, limit):
        key = (c.name.lower(), round(c.lat, 1), round(c.lng, 1))
        if key not in seen:
            seen.add(key)
            merged.append(c)
    return merged[:limit]


def _search_online(q: str, limit: int) -> list[City]:
    """Open-Meteo geocoding（免 key、免认证）。任何异常都返回空列表。"""
    import json as _json
    import urllib.parse
    import urllib.request

    url = ("https://geocoding-api.open-meteo.com/v1/search?name="
           + urllib.parse.quote(q) + f"&count={min(limit, 10)}&language=zh&format=json")
    try:
        with urllib.request.urlopen(url, timeout=3) as r:
            data = _json.loads(r.read().decode("utf-8"))
    except Exception:
        return []
    out = []
    for x in data.get("results", []) or []:
        try:
            zh = x.get("name", "")
            import re as _re
            out.append(City(
                name=x.get("name", "") if not _re.search(r"[一-鿿]", x.get("name", "")) else "",
                name_zh=zh if _re.search(r"[一-鿿]", zh) else "",
                country=x.get("country_code", "") or "",
                lng=float(x["longitude"]), lat=float(x["latitude"]),
                tz_str=x.get("timezone", "") or "UTC",
                pop=int(x.get("population", 0) or 0),
            ))
        except (KeyError, TypeError, ValueError):
            continue
    # name 兜底：在线返回中文时 name 为空，用中文名补
    for c in out:
        if not c.name:
            c.name = c.name_zh
    return out


@router.get("/locations/tz")
def timezone_of(lat: float, lng: float):
    return {"tz_str": tz_at(lat, lng)}


@router.get("/locations/saved", response_model=list[SavedLocation])
def saved():
    return store.list_locations()


@router.post("/locations/saved", response_model=SavedLocation)
def add(loc: SavedLocation):
    return store.add_location(loc)


@router.delete("/locations/saved/{loc_id}")
def remove(loc_id: str):
    if not store.delete_location(loc_id):
        raise HTTPException(status_code=404, detail="location not found")
    return {"ok": True}
