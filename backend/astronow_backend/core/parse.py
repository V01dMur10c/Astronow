"""时间与地理坐标字符串解析（纯函数，便于单测）。"""
from __future__ import annotations

import re
from datetime import datetime

from dateutil import parser as du_parser

_DT_FORMATS = [
    "%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%Y/%m/%d %H:%M:%S", "%Y/%m/%d %H:%M",
    "%Y.%m.%d %H:%M", "%Y年%m月%d日 %H:%M", "%Y年%m月%d日%H时%M分",
    "%Y-%m-%dT%H:%M:%S", "%Y-%m-%dT%H:%M",
    "%Y-%m-%d", "%Y/%m/%d", "%Y年%m月%d日",
]


def parse_datetime_text(text: str) -> datetime:
    """解析常见时间字符串。失败抛 ValueError。"""
    t = text.strip()
    if not t:
        raise ValueError("empty datetime string")
    for fmt in _DT_FORMATS:
        try:
            return datetime.strptime(t, fmt)
        except ValueError:
            continue
    try:
        return du_parser.parse(t, yearfirst=True, dayfirst=False)
    except (du_parser.ParserError, OverflowError) as e:
        raise ValueError(f"unrecognized datetime: {text!r}") from e


_DMS = re.compile(
    r"""(?P<deg>\d{1,3})\s*[°d:\s]\s*(?:(?P<min>\d{1,2})\s*['m:\s]\s*)?(?:(?P<sec>\d{1,2}(?:\.\d+)?)\s*["s]?)?\s*(?P<hemi>[NSEWnsew])?""",
    re.VERBOSE,
)


def _parse_one_coord(token: str) -> tuple[float, str | None]:
    """返回 (数值, 半球字母或 None)。支持十进制与度分秒。"""
    t = token.strip()
    hemi = None
    m = re.match(r"^([NSEWnsew])\s*(.+)$", t)
    if m:
        hemi, t = m.group(1).upper(), m.group(2).strip()
    m = re.match(r"^([+-]?\d+(?:\.\d+)?)\s*°?\s*([NSEWnsew])?$", t)
    if m:  # 十进制
        h = (m.group(2) or hemi)
        return float(m.group(1)), (h.upper() if h else None)
    m = _DMS.match(t)
    if m and m.group("deg") is not None:
        val = float(m.group("deg"))
        if m.group("min"):
            val += float(m.group("min")) / 60
        if m.group("sec"):
            val += float(m.group("sec")) / 3600
        h = m.group("hemi") or hemi
        return val, (h.upper() if h else None)
    raise ValueError(f"unrecognized coordinate: {token!r}")


def parse_coords_text(text: str) -> tuple[float, float]:
    """解析成 (lat, lng)。

    支持：``39.9, 116.4`` / ``39°54'N 116°23'E`` / ``N39.9 E116.4`` /
    ``116.4E, 39.9N``（凭半球字母识别顺序；无字母时按 纬度,经度）。
    """
    t = text.strip()
    if not t:
        raise ValueError("empty coordinate string")
    parts = re.split(r"[,;，；]\s*|\s{1,}(?=[NSEWnsew+\-\d])", t)
    parts = [p for p in (p.strip() for p in parts) if p]
    if len(parts) < 2:
        raise ValueError(f"need two coordinate components: {text!r}")
    (v1, h1), (v2, h2) = _parse_one_coord(parts[0]), _parse_one_coord(parts[1])

    lat = lng = None
    for v, h in ((v1, h1), (v2, h2)):
        if h in ("N", "S"):
            lat = v if h == "N" else -v
        elif h in ("E", "W"):
            lng = v if h == "E" else -v
    if lat is None and lng is None:      # 无半球字母：纬度在前
        lat, lng = v1, v2
    elif lat is None:
        lat = v1 if h1 not in ("E", "W") else v2
    elif lng is None:
        lng = v1 if h1 in ("N", "S") else v2
        if lng == lat:  # 两个都是纬度字母的畸形输入
            raise ValueError(f"ambiguous coordinates: {text!r}")

    if not (-90 <= lat <= 90):
        raise ValueError(f"latitude out of range: {lat}")
    if not (-180 <= lng <= 180):
        raise ValueError(f"longitude out of range: {lng}")
    return lat, lng
