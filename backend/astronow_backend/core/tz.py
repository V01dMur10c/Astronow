"""坐标 → IANA 时区（离线，timezonefinder 懒加载单例）。"""
from __future__ import annotations

from functools import lru_cache


@lru_cache(maxsize=1)
def _finder():
    from timezonefinder import TimezoneFinder
    return TimezoneFinder(in_memory=True)


def tz_at(lat: float, lng: float) -> str:
    tz = _finder().timezone_at(lat=lat, lng=lng)
    return tz or "UTC"
