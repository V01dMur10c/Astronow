"""kerykeion 封装 —— 项目中唯一 import kerykeion 的模块。

输入 ChartInput，输出 ChartResult 所需的全部数据（SVG + 表格 + 尊贵 + 容纳）。
kerykeion 模型字段跨版本有差异，此处统一防御式读取并归一化为机器 key。
"""
from __future__ import annotations

import re

from datetime import datetime
from zoneinfo import ZoneInfo

from ..schemas import (
    AccidentalRow, AspectItem, ChartInput, ChartMeta, ChartResult, DignityRow,
    HouseCusp, LunarPhase, MoonVoc, PointPosition, Reception, CLASSICAL_PLANETS,
)
from . import accidental as acc
from . import dignities as dg

# kerykeion 点名 → 本项目机器 key
_POINT_KEYS = {
    "Sun": "sun", "Moon": "moon", "Mercury": "mercury", "Venus": "venus",
    "Mars": "mars", "Jupiter": "jupiter", "Saturn": "saturn",
    "Uranus": "uranus", "Neptune": "neptune", "Pluto": "pluto",
    "Ascendant": "ascendant", "Medium_Coeli": "medium_coeli",
    "Descendant": "descendant", "Imum_Coeli": "imum_coeli",
    "Mean_Node": "mean_node", "Mean_South_Node": "mean_south_node",
    "Pars_Fortunae": "pars_fortunae",
}
_KEY_TO_ATTR = {v: k.lower() for k, v in _POINT_KEYS.items()}

CLASSICAL_ACTIVE = [
    "Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn",
    "Ascendant", "Medium_Coeli", "Mean_Node", "Mean_South_Node", "Pars_Fortunae",
]
MODERN_ACTIVE = CLASSICAL_ACTIVE + ["Uranus", "Neptune", "Pluto"]

_HOUSE_NAMES = {
    "First_House": 1, "Second_House": 2, "Third_House": 3, "Fourth_House": 4,
    "Fifth_House": 5, "Sixth_House": 6, "Seventh_House": 7, "Eighth_House": 8,
    "Ninth_House": 9, "Tenth_House": 10, "Eleventh_House": 11, "Twelfth_House": 12,
}
_HOUSE_ATTRS = [
    "first_house", "second_house", "third_house", "fourth_house", "fifth_house",
    "sixth_house", "seventh_house", "eighth_house", "ninth_house", "tenth_house",
    "eleventh_house", "twelfth_house",
]

_ASPECT_ANGLES = {
    "conjunction": 0, "semi_sextile": 30, "semi_square": 45, "sextile": 60,
    "quintile": 72, "square": 90, "trine": 120, "sesquiquadrate": 135,
    "biquintile": 144, "quincunx": 150, "opposition": 180,
}

_ASPECT_NAMES = {
    "conjunction": "conjunction", "opposition": "opposition", "trine": "trine",
    "square": "square", "sextile": "sextile", "semi-sextile": "semi_sextile",
    "semi-square": "semi_square", "sesquiquadrate": "sesquiquadrate",
    "quincunx": "quincunx", "quintile": "quintile", "biquintile": "biquintile",
}


def _house_to_int(value) -> int | None:
    if value is None:
        return None
    if isinstance(value, int):
        return value if 1 <= value <= 12 else None
    return _HOUSE_NAMES.get(str(value))



# kerykeion CN 翻译简繁混杂：将其用到的繁体字归一化为简体（有限字表，覆盖其词汇）
_TRAD2SIMP = str.maketrans({
    "點": "点", "陽": "阳", "熱": "热", "東": "东", "殘": "残", "經": "经", "緯": "纬",
    "視": "视", "財": "财", "風": "风", "黃": "黄", "宮": "宫", "帶": "带", "陰": "阴",
    "節": "节", "區": "区", "劃": "划", "衝": "冲", "彙": "汇", "產": "产", "數": "数",
    "義": "义", "與": "与", "個": "个", "們": "们", "時": "时", "體": "体", "軸": "轴",
    "歲": "岁", "運": "运", "當": "当", "萬": "万", "後": "后", "來": "来", "門": "门",
})


def _remove_group(svg: str, node: str) -> str:
    """删除 <g kr:node='NODE'>…</g>（含嵌套 g，按平衡标签匹配）。"""
    marker = f"kr:node=\'{node}\'"
    idx = svg.find(marker)
    if idx < 0:
        return svg
    start = svg.rfind("<g", 0, idx)
    if start < 0:
        return svg
    depth, i, n = 0, start, len(svg)
    while i < n:
        if svg.startswith("<g", i):
            depth += 1; i += 2
        elif svg.startswith("</g>", i):
            depth -= 1; i += 4
            if depth == 0:
                return svg[:start] + svg[i:]
        else:
            i += 1
    return svg


def compute_chart(inp: ChartInput) -> ChartResult:
    from kerykeion import AstrologicalSubjectFactory, ChartDataFactory, ChartDrawer

    active = CLASSICAL_ACTIVE if inp.point_set == "classical" else MODERN_ACTIVE
    subject = AstrologicalSubjectFactory.from_birth_data(
        name=inp.name or "Chart",
        year=inp.year, month=inp.month, day=inp.day,
        hour=inp.hour, minute=inp.minute,
        lng=inp.lng, lat=inp.lat, tz_str=inp.tz_str,
        houses_system_identifier=inp.house_system,
        active_points=active,
        online=False,
    )
    chart_data = ChartDataFactory.create_natal_chart_data(subject)
    svg = ChartDrawer(
        chart_data=chart_data,
        theme=inp.svg_theme,
        chart_language=inp.svg_language,
    ).generate_svg_string()
    # 去掉 SVG <title>：浏览器会将其显示为无用的悬停 tooltip
    svg = re.sub(r"<title>.*?</title>", "", svg, flags=re.S)
    # 移除左上角图名信息块（我们在界面另有元信息展示）
    svg = _remove_group(svg, "Top_Left_Text")
    # 繁体→简体归一化
    svg = svg.translate(_TRAD2SIMP)

    # ---- 位置 ----
    positions: list[PointPosition] = []
    for key, attr in _KEY_TO_ATTR.items():
        p = getattr(subject, attr, None)
        if p is None:
            continue
        abs_pos = float(p.abs_pos)
        positions.append(PointPosition(
            key=key,
            abs_pos=abs_pos,
            sign=dg.sign_of(abs_pos),
            sign_deg=round(dg.sign_deg_of(abs_pos), 4),
            house=_house_to_int(getattr(p, "house", None)),
            retrograde=getattr(p, "retrograde", None),
            speed=getattr(p, "speed", None),
        ))
    pos_by_key = {p.key: p for p in positions}

    # ---- 昼夜盘：太阳在地平线上（ASC-DESC 轴之上）为昼 ----
    asc = pos_by_key.get("ascendant")
    sun = pos_by_key["sun"]
    if asc is not None:
        is_day = ((sun.abs_pos - asc.abs_pos) % 360) >= 180
    else:
        is_day = sun.house in (7, 8, 9, 10, 11, 12) if sun.house else True

    # ---- 宫头 ----
    houses: list[HouseCusp] = []
    for i, attr in enumerate(_HOUSE_ATTRS, start=1):
        h = getattr(subject, attr, None)
        if h is None:
            continue
        abs_pos = float(h.abs_pos)
        s = dg.sign_of(abs_pos)
        houses.append(HouseCusp(
            house=i, abs_pos=abs_pos, sign=s,
            sign_deg=round(dg.sign_deg_of(abs_pos), 4),
            ruler=dg.domicile_ruler(s),
        ))

    # ---- 相位 ----
    aspects: list[AspectItem] = []
    for a in (chart_data.aspects or []):
        p1 = _POINT_KEYS.get(getattr(a, "p1_name", ""), getattr(a, "p1_name", ""))
        p2 = _POINT_KEYS.get(getattr(a, "p2_name", ""), getattr(a, "p2_name", ""))
        name = _ASPECT_NAMES.get(str(getattr(a, "aspect", "")).lower(), str(getattr(a, "aspect", "")))
        k1, k2 = str(p1).lower(), str(p2).lower()
        applying = None
        angle = _ASPECT_ANGLES.get(name)
        if angle is not None and k1 in pos_by_key and k2 in pos_by_key:
            applying = acc.aspect_applying(
                pos_by_key[k1].abs_pos, pos_by_key[k1].speed,
                pos_by_key[k2].abs_pos, pos_by_key[k2].speed, angle)
        aspects.append(AspectItem(
            p1=k1, p2=k2, aspect=name,
            orbit=round(float(getattr(a, "orbit", 0.0)), 4),
            applying=applying,
        ))

    # ---- 必然尊贵 / 容纳 / almuten ----
    dig_rows = [
        DignityRow(**dg.essential_dignities(k, pos_by_key[k].abs_pos, is_day))
        for k in CLASSICAL_PLANETS if k in pos_by_key
    ]
    recs = [Reception(**r) for r in dg.receptions(
        {k: pos_by_key[k].abs_pos for k in CLASSICAL_PLANETS if k in pos_by_key}, is_day)]
    almuten = dg.almuten_of_degree(asc.abs_pos, is_day) if asc else None

    # ---- 偶然尊贵 / 月亮空虚 / 考虑事项 ----
    acc_positions = {
        k: {"abs_pos": pos_by_key[k].abs_pos, "speed": pos_by_key[k].speed,
            "house": pos_by_key[k].house}
        for k in (*CLASSICAL_PLANETS, "mean_node") if k in pos_by_key
    }
    accidentals = [AccidentalRow(**acc.accidental_row(k, acc_positions, is_day))
                   for k in CLASSICAL_PLANETS if k in acc_positions]
    moon_voc = MoonVoc(**acc.moon_void_of_course(acc_positions)) if "moon" in acc_positions else None
    consids = acc.considerations(acc_positions, asc.abs_pos) if asc else []

    # ---- 月相 ----
    lunar = None
    lp = getattr(subject, "lunar_phase", None)
    if lp is not None:
        lunar = LunarPhase(
            name=str(getattr(lp, "moon_phase_name", "")),
            emoji=str(getattr(lp, "moon_emoji", "") or ""),
            degrees_between=getattr(lp, "degrees_between_s_m", None),
        )

    local_dt = datetime(inp.year, inp.month, inp.day, inp.hour, inp.minute, inp.second,
                        tzinfo=ZoneInfo(inp.tz_str))
    meta = ChartMeta(
        is_day=is_day, house_system=inp.house_system,
        iso_utc=local_dt.astimezone(ZoneInfo("UTC")).isoformat(),
        local_iso=local_dt.isoformat(), tz_str=inp.tz_str,
        lng=inp.lng, lat=inp.lat, name=inp.name,
    )
    return ChartResult(
        svg=svg, positions=positions, houses=houses, aspects=aspects,
        dignities=dig_rows, receptions=recs, almuten=almuten,
        accidentals=accidentals, moon_voc=moon_voc, considerations=consids,
        lunar_phase=lunar, meta=meta,
    )
