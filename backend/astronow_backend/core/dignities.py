"""必然尊贵（Essential Dignities）——古典七政。

表源：庙/旺/落/陷（托勒密）、三分（Dorothean 昼/夜/伴）、界（埃及界）、面（迦勒底十度）。
计分：庙+5 旺+4 三分+3 界+2 面+1；陷-5 落-4；无任何尊贵为游离(peregrine)。
kerykeion 不提供该功能，参考 Morinus almutens.py 思路自实现。
"""
from __future__ import annotations

SIGNS = [
    "aries", "taurus", "gemini", "cancer", "leo", "virgo",
    "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
]

PLANETS = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"]

# 庙（domicile）
DOMICILE = {
    "aries": "mars", "taurus": "venus", "gemini": "mercury", "cancer": "moon",
    "leo": "sun", "virgo": "mercury", "libra": "venus", "scorpio": "mars",
    "sagittarius": "jupiter", "capricorn": "saturn", "aquarius": "saturn", "pisces": "jupiter",
}

# 旺（exaltation），值为 (行星, 极旺度数或 None)
EXALTATION = {
    "aries": ("sun", 19), "taurus": ("moon", 3), "virgo": ("mercury", 15),
    "pisces": ("venus", 27), "capricorn": ("mars", 28), "cancer": ("jupiter", 15),
    "libra": ("saturn", 21),
}

# 三分（Dorothean）：元素 -> (昼, 夜, 伴)
TRIPLICITY = {
    "fire": ("sun", "jupiter", "saturn"),
    "earth": ("venus", "moon", "mars"),
    "air": ("saturn", "mercury", "jupiter"),
    "water": ("venus", "mars", "moon"),
}

ELEMENT_OF_SIGN = {
    "aries": "fire", "leo": "fire", "sagittarius": "fire",
    "taurus": "earth", "virgo": "earth", "capricorn": "earth",
    "gemini": "air", "libra": "air", "aquarius": "air",
    "cancer": "water", "scorpio": "water", "pisces": "water",
}

# 埃及界：sign -> [(行星, 上界度数)]，区间为 [前一上界, 上界)
TERMS_EGYPTIAN = {
    "aries":       [("jupiter", 6), ("venus", 12), ("mercury", 20), ("mars", 25), ("saturn", 30)],
    "taurus":      [("venus", 8), ("mercury", 14), ("jupiter", 22), ("saturn", 27), ("mars", 30)],
    "gemini":      [("mercury", 6), ("jupiter", 12), ("venus", 17), ("mars", 24), ("saturn", 30)],
    "cancer":      [("mars", 7), ("venus", 13), ("mercury", 19), ("jupiter", 26), ("saturn", 30)],
    "leo":         [("jupiter", 6), ("venus", 11), ("saturn", 18), ("mercury", 24), ("mars", 30)],
    "virgo":       [("mercury", 7), ("venus", 17), ("jupiter", 21), ("mars", 28), ("saturn", 30)],
    "libra":       [("saturn", 6), ("mercury", 14), ("jupiter", 21), ("venus", 28), ("mars", 30)],
    "scorpio":     [("mars", 7), ("venus", 11), ("mercury", 19), ("jupiter", 24), ("saturn", 30)],
    "sagittarius": [("jupiter", 12), ("venus", 17), ("mercury", 21), ("saturn", 26), ("mars", 30)],
    "capricorn":   [("mercury", 7), ("jupiter", 14), ("venus", 22), ("saturn", 26), ("mars", 30)],
    "aquarius":    [("mercury", 7), ("venus", 13), ("jupiter", 20), ("mars", 25), ("saturn", 30)],
    "pisces":      [("venus", 12), ("jupiter", 16), ("mercury", 19), ("mars", 28), ("saturn", 30)],
}

# 面（迦勒底序十度）：sign -> (0-10, 10-20, 20-30)
FACES = {
    "aries": ("mars", "sun", "venus"),
    "taurus": ("mercury", "moon", "saturn"),
    "gemini": ("jupiter", "mars", "sun"),
    "cancer": ("venus", "mercury", "moon"),
    "leo": ("saturn", "jupiter", "mars"),
    "virgo": ("sun", "venus", "mercury"),
    "libra": ("moon", "saturn", "jupiter"),
    "scorpio": ("mars", "sun", "venus"),
    "sagittarius": ("mercury", "moon", "saturn"),
    "capricorn": ("jupiter", "mars", "sun"),
    "aquarius": ("venus", "mercury", "moon"),
    "pisces": ("saturn", "jupiter", "mars"),
}

SCORES = {"domicile": 5, "exaltation": 4, "triplicity": 3, "term": 2, "face": 1,
          "detriment": -5, "fall": -4}

_OPPOSITE = {s: SIGNS[(i + 6) % 12] for i, s in enumerate(SIGNS)}


def sign_of(abs_pos: float) -> str:
    return SIGNS[int(abs_pos % 360 // 30)]


def sign_deg_of(abs_pos: float) -> float:
    return abs_pos % 30


def domicile_ruler(sign: str) -> str:
    return DOMICILE[sign]


def exaltation_ruler(sign: str) -> str | None:
    e = EXALTATION.get(sign)
    return e[0] if e else None


def detriment_planet(sign: str) -> str:
    """在此星座落陷（detriment）的行星 = 对宫的庙主。"""
    return DOMICILE[_OPPOSITE[sign]]


def fall_planet(sign: str) -> str | None:
    """在此星座失势（fall）的行星 = 对宫的旺主。"""
    e = EXALTATION.get(_OPPOSITE[sign])
    return e[0] if e else None


def triplicity_ruler(sign: str, is_day: bool) -> str:
    day, night, _part = TRIPLICITY[ELEMENT_OF_SIGN[sign]]
    return day if is_day else night


def term_ruler(sign: str, sign_deg: float) -> str:
    for planet, upper in TERMS_EGYPTIAN[sign]:
        if sign_deg < upper:
            return planet
    return TERMS_EGYPTIAN[sign][-1][0]  # 30.0 边界归末界


def face_ruler(sign: str, sign_deg: float) -> str:
    idx = min(int(sign_deg // 10), 2)
    return FACES[sign][idx]


def rulers_at(abs_pos: float, is_day: bool) -> dict[str, str | None]:
    """给定黄道度数的五级主宰。"""
    s, d = sign_of(abs_pos), sign_deg_of(abs_pos)
    return {
        "domicile": domicile_ruler(s),
        "exaltation": exaltation_ruler(s),
        "triplicity": triplicity_ruler(s, is_day),
        "term": term_ruler(s, d),
        "face": face_ruler(s, d),
    }


def essential_dignities(planet: str, abs_pos: float, is_day: bool) -> dict:
    """单行星必然尊贵判定与计分。返回 DignityRow 兼容 dict。"""
    s, d = sign_of(abs_pos), sign_deg_of(abs_pos)
    r = rulers_at(abs_pos, is_day)
    row = {
        "planet": planet, "sign": s, "sign_deg": round(d, 4),
        "domicile": r["domicile"] == planet,
        "exaltation": r["exaltation"] == planet,
        "triplicity": r["triplicity"] == planet,
        "term": r["term"] == planet,
        "face": r["face"] == planet,
        "detriment": detriment_planet(s) == planet,
        "fall": fall_planet(s) == planet,
        "ruler_domicile": r["domicile"],
        "ruler_exaltation": r["exaltation"],
        "ruler_triplicity": r["triplicity"],
        "ruler_term": r["term"],
        "ruler_face": r["face"],
    }
    score = sum(SCORES[k] for k in ("domicile", "exaltation", "triplicity", "term", "face",
                                    "detriment", "fall") if row[k])
    row["peregrine"] = not any(row[k] for k in ("domicile", "exaltation", "triplicity", "term", "face"))
    row["score"] = score
    return row


def almuten_of_degree(abs_pos: float, is_day: bool) -> str:
    """某度数的 almuten：五级主宰按分值累计，最高者。平分时按庙>旺主宰优先。"""
    r = rulers_at(abs_pos, is_day)
    tally: dict[str, int] = {}
    for kind in ("domicile", "exaltation", "triplicity", "term", "face"):
        p = r[kind]
        if p:
            tally[p] = tally.get(p, 0) + SCORES[kind]
    order: dict[str, int] = {}
    for i, p in enumerate([r["domicile"], r["exaltation"], r["triplicity"], r["term"], r["face"]]):
        if p and p not in order:   # 保留最高级尊贵的优先序，重复不覆盖
            order[p] = i
    return max(tally, key=lambda p: (tally[p], -order.get(p, 99)))


def receptions(positions: dict[str, float], is_day: bool) -> list[dict]:
    """容纳/互容。positions: {planet: abs_pos}（仅七政参与）。

    B 主宰 A 所在位置的某级尊贵 => B 以该尊贵接纳 A。
    只统计庙/旺/三分/界（面过弱，常规不计，可在 UI 过滤）。
    """
    kinds = ("domicile", "exaltation", "triplicity", "term")
    got: dict[tuple[str, str], list[str]] = {}
    for a, pos in positions.items():
        if a not in PLANETS:
            continue
        r = rulers_at(pos, is_day)
        for kind in kinds:
            b = r[kind]
            if b and b != a and b in positions:
                got.setdefault((b, a), []).append(kind)
    out = []
    for (b, a), ks in got.items():
        mutual = (a, b) in got
        for kind in ks:
            out.append({"receiver": b, "received": a, "dignity": kind, "mutual": mutual})
    return out
