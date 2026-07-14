"""偶然尊贵（Accidental Dignities）与卜卦辅助判断 —— 古典七政。

依据 Lilly《Christian Astrology》的计分传统实现主要项目：
宫位、顺逆、快慢、东出西入、月光增减、燃烧/核心内/光束下、围攻、
与吉星/凶星/月交点的紧密(partile)相位；另含月亮空虚与事前考虑事项。

所有函数均为纯函数，输入统一为：
positions: {key: {"abs_pos": float, "speed": float|None, "house": int|None}}
"""
from __future__ import annotations

from .dignities import sign_of, sign_deg_of

CLASSICAL = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"]

# 平均日行速度（度/日）
MEAN_SPEED = {
    "sun": 0.9856, "moon": 13.176, "mercury": 1.383, "venus": 1.2,
    "mars": 0.524, "jupiter": 0.0831, "saturn": 0.0334,
}

# 喜乐宫（joys）
JOYS = {"mercury": 1, "moon": 3, "venus": 5, "mars": 6, "sun": 9, "jupiter": 11, "saturn": 12}

# 太阳关系阈值（度）
CAZIMI_ORB = 17 / 60          # 核心内 ±17'
COMBUST_ORB = 8.5             # 燃烧 ±8°30'
BEAMS_ORB = 15.0              # 光束下 ±15°

# Lilly 宫位分
HOUSE_SCORE = {1: 5, 10: 5, 4: 4, 7: 4, 11: 4, 2: 3, 5: 3, 9: 2, 3: 1, 12: -5, 6: -2, 8: -2}

PARTILE_ORB = 1.0             # 紧密相位 ≤1°
PTOLEMAIC = {0: "conjunction", 60: "sextile", 90: "square", 120: "trine", 180: "opposition"}


def _angle(a: float, b: float) -> float:
    """两黄经的最小夹角 0-180。"""
    d = abs((a - b) % 360)
    return min(d, 360 - d)


def sun_relation(planet: str, planet_pos: float, sun_pos: float) -> str:
    """"cazimi" / "combust" / "under_beams" / "free"（太阳自身返回 "free"）。"""
    if planet == "sun":
        return "free"
    d = _angle(planet_pos, sun_pos)
    if d <= CAZIMI_ORB:
        return "cazimi"
    if d <= COMBUST_ORB:
        return "combust"
    if d <= BEAMS_ORB:
        return "under_beams"
    return "free"


def is_oriental(planet_pos: float, sun_pos: float) -> bool:
    """东出：比太阳先升起（黄道序位于太阳之后 180° 内）。"""
    return 0 < (sun_pos - planet_pos) % 360 < 180


def speed_state(planet: str, speed: float | None) -> str:
    """"swift" / "slow" / "average" / "unknown"（按平均速的 ±10% 判断）。"""
    if speed is None:
        return "unknown"
    mean = MEAN_SPEED.get(planet)
    if mean is None:
        return "unknown"
    v = abs(speed)
    if v > mean * 1.1:
        return "swift"
    if v < mean * 0.9:
        return "slow"
    return "average"


def moon_increasing(moon_pos: float, sun_pos: float) -> bool:
    """月光渐增：月亮在太阳之后 0-180°（朔→望）。"""
    return 0 < (moon_pos - sun_pos) % 360 < 180


def is_besieged(planet: str, positions: dict[str, dict]) -> bool:
    """体围攻：在黄道上紧邻的前后两颗古典行星恰为火星与土星。"""
    if planet in ("mars", "saturn") or planet not in positions:
        return False
    pos = positions[planet]["abs_pos"]
    others = [(k, positions[k]["abs_pos"]) for k in CLASSICAL
              if k != planet and k in positions]
    if len(others) < 2:
        return False
    ahead = min(others, key=lambda x: (x[1] - pos) % 360)      # 前方最近
    behind = min(others, key=lambda x: (pos - x[1]) % 360)     # 后方最近
    return {ahead[0], behind[0]} == {"mars", "saturn"}


def partile_aspects(planet: str, positions: dict[str, dict]) -> list[dict]:
    """与其他点的紧密（≤1°）托勒密相位。返回 [{other, aspect}]。"""
    out = []
    pos = positions[planet]["abs_pos"]
    for other, data in positions.items():
        if other == planet:
            continue
        d = _angle(pos, data["abs_pos"])
        for angle, name in PTOLEMAIC.items():
            if abs(d - angle) <= PARTILE_ORB:
                out.append({"other": other, "aspect": name})
    return out


def accidental_row(planet: str, positions: dict[str, dict], is_day: bool) -> dict:
    """单行星偶然尊贵判定与 Lilly 计分。"""
    data = positions[planet]
    pos, speed, house = data["abs_pos"], data.get("speed"), data.get("house")
    sun_pos = positions["sun"]["abs_pos"]
    items: list[tuple[str, int]] = []   # (状态 key, 分值)

    if house in HOUSE_SCORE:
        items.append((f"house_{house}", HOUSE_SCORE[house]))
    if house is not None and JOYS.get(planet) == house:
        items.append(("joy", 2))

    retro = speed is not None and speed < 0
    if planet not in ("sun", "moon") and speed is not None:
        items.append(("retrograde", -5) if retro else ("direct", 4))

    st = speed_state(planet, speed)
    if st == "swift":
        items.append(("swift", 2))
    elif st == "slow":
        items.append(("slow", -2))

    if planet in ("saturn", "jupiter", "mars"):
        items.append(("oriental", 2) if is_oriental(pos, sun_pos) else ("occidental", -2))
    elif planet in ("venus", "mercury"):
        items.append(("occidental", 2) if not is_oriental(pos, sun_pos) else ("oriental", -2))
    elif planet == "moon":
        items.append(("increasing_light", 2) if moon_increasing(pos, sun_pos)
                     else ("decreasing_light", -2))

    rel = sun_relation(planet, pos, sun_pos)
    if rel == "cazimi":
        items.append(("cazimi", 5))
    elif rel == "combust":
        items.append(("combust", -5))
    elif rel == "under_beams":
        items.append(("under_beams", -4))
    elif planet != "sun":
        items.append(("free_of_sun", 5))

    if is_besieged(planet, positions):
        items.append(("besieged", -5))

    classical_pos = {k: positions[k] for k in CLASSICAL if k in positions}
    for pa in partile_aspects(planet, classical_pos):
        o, asp = pa["other"], pa["aspect"]
        if asp == "conjunction" and o in ("jupiter", "venus"):
            items.append((f"partile_conj_{o}", 5))
        elif asp == "conjunction" and o in ("mars", "saturn"):
            items.append((f"partile_conj_{o}", -5))
        elif asp == "opposition" and o in ("mars", "saturn"):
            items.append((f"partile_opp_{o}", -4))
        elif asp == "square" and o in ("mars", "saturn"):
            items.append((f"partile_sq_{o}", -3))
        elif asp in ("trine", "sextile") and o in ("jupiter", "venus"):
            items.append((f"partile_{asp}_{o}", 4 if asp == "trine" else 3))
    if "mean_node" in positions:
        d = _angle(pos, positions["mean_node"]["abs_pos"])
        if d <= PARTILE_ORB:
            items.append(("partile_conj_north_node", 4))
        elif abs(d - 180) <= PARTILE_ORB:
            items.append(("partile_conj_south_node", -4))

    return {
        "planet": planet,
        "items": [{"key": k, "score": s} for k, s in items],
        "score": sum(s for _, s in items),
    }


def moon_void_of_course(positions: dict[str, dict]) -> dict:
    """月亮空虚（静态目标近似：忽略其他行星在此期间的移动）。

    月亮在离开当前星座前，若不再与任何古典行星形成入相位托勒密相位，即为空虚。
    """
    moon = positions["moon"]["abs_pos"]
    deg_left = 30 - sign_deg_of(moon)
    next_aspects = []
    for p in CLASSICAL:
        if p == "moon" or p not in positions:
            continue
        target_base = positions[p]["abs_pos"]
        for angle in PTOLEMAIC:
            for t in ((target_base + angle) % 360, (target_base - angle) % 360):
                delta = (t - moon) % 360
                if 1e-9 < delta < deg_left - 1e-9:   # 严格在本星座内成相
                    next_aspects.append({"planet": p, "aspect": PTOLEMAIC[angle],
                                         "in_degrees": round(delta, 2)})
    next_aspects.sort(key=lambda x: x["in_degrees"])
    return {"void": not next_aspects, "deg_left_in_sign": round(deg_left, 2),
            "next_aspects": next_aspects[:5]}


VIA_COMBUSTA = (195.0, 225.0)   # 天秤 15° - 天蝎 15°


def considerations(positions: dict[str, dict], asc_pos: float) -> list[str]:
    """事前考虑事项（considerations before judgment），返回警示 key 列表。"""
    out = []
    asc_deg = sign_deg_of(asc_pos)
    if asc_deg < 3:
        out.append("asc_too_early")
    if asc_deg > 27:
        out.append("asc_too_late")
    voc = moon_void_of_course(positions)
    if voc["void"]:
        out.append("moon_void")
    moon = positions["moon"]["abs_pos"] % 360
    if VIA_COMBUSTA[0] <= moon <= VIA_COMBUSTA[1]:
        out.append("moon_via_combusta")
    sat_house = positions.get("saturn", {}).get("house")
    if sat_house == 7:
        out.append("saturn_in_7th")
    if sat_house == 1:
        out.append("saturn_in_1st")
    return out


def aspect_applying(p1_pos: float, p1_speed: float | None,
                    p2_pos: float, p2_speed: float | None,
                    aspect_angle: float) -> bool | None:
    """入相位判定：微小时间步后偏差是否缩小。速度缺失返回 None。"""
    if p1_speed is None or p2_speed is None:
        return None
    dt = 0.01
    dev_now = abs(_angle(p1_pos, p2_pos) - aspect_angle)
    dev_next = abs(_angle(p1_pos + p1_speed * dt, p2_pos + p2_speed * dt) - aspect_angle)
    if abs(dev_next - dev_now) < 1e-12:
        return None
    return dev_next < dev_now
