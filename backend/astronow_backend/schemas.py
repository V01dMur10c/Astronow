"""Pydantic API 模型与存档 schema（schema_version=1）。

后端只返回机器 key（如 "saturn"、"aries"、"conjunction"），翻译由前端术语表完成。
"""
from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field

SCHEMA_VERSION = 1

HouseSystem = Literal["P", "R", "W", "K", "A", "C"]  # Placidus/Regiomontanus/整宫/Koch/等宫/Campanus

CLASSICAL_PLANETS = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"]
SIGNS = [
    "aries", "taurus", "gemini", "cancer", "leo", "virgo",
    "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
]


# ---------- 起盘输入 ----------

class ChartInput(BaseModel):
    name: str = ""
    year: int
    month: int = Field(ge=1, le=12)
    day: int = Field(ge=1, le=31)
    hour: int = Field(ge=0, le=23)
    minute: int = Field(ge=0, le=59)
    second: int = Field(default=0, ge=0, le=59)
    lng: float = Field(ge=-180, le=180)
    lat: float = Field(ge=-90, le=90)
    tz_str: str = "UTC"
    house_system: HouseSystem = "R"
    # 计算点集合："classical" 七政四轴 | "modern" 含三王星
    point_set: Literal["classical", "modern"] = "classical"
    svg_theme: Literal["classic", "light", "dark", "dark-high-contrast", "strawberry"] = "dark"
    svg_language: str = "CN"


# ---------- 计算结果 ----------

class PointPosition(BaseModel):
    key: str                       # "sun" / "ascendant" / ...
    abs_pos: float                 # 黄道绝对度数 0-360
    sign: str                      # "aries"...
    sign_deg: float                # 宫内度 0-30
    house: Optional[int] = None    # 1-12
    retrograde: Optional[bool] = None
    speed: Optional[float] = None


class HouseCusp(BaseModel):
    house: int                     # 1-12
    abs_pos: float
    sign: str
    sign_deg: float
    ruler: str                     # 宫主星（庙主）


class AspectItem(BaseModel):
    p1: str
    p2: str
    aspect: str                    # "conjunction"...
    orbit: float                   # 实际偏差
    applying: Optional[bool] = None


class DignityRow(BaseModel):
    planet: str
    sign: str
    sign_deg: float
    domicile: bool = False
    exaltation: bool = False
    triplicity: bool = False
    term: bool = False
    face: bool = False
    detriment: bool = False
    fall: bool = False
    peregrine: bool = False
    score: int = 0
    # 该行星所在度数的五级主宰（用于容纳判断展示）
    ruler_domicile: str = ""
    ruler_exaltation: Optional[str] = None
    ruler_triplicity: str = ""
    ruler_term: str = ""
    ruler_face: str = ""


class Reception(BaseModel):
    receiver: str                  # B 以某尊贵接纳 A
    received: str
    dignity: str                   # "domicile" / "exaltation" / ...
    mutual: bool = False


class LunarPhase(BaseModel):
    name: str
    emoji: str = ""
    degrees_between: Optional[float] = None


class ChartMeta(BaseModel):
    is_day: bool
    house_system: HouseSystem
    iso_utc: str
    local_iso: str
    tz_str: str
    lng: float
    lat: float
    name: str = ""


class AccidentalItem(BaseModel):
    key: str                       # 如 "combust" "house_10" "partile_conj_jupiter"
    score: int


class AccidentalRow(BaseModel):
    planet: str
    items: list[AccidentalItem] = []
    score: int = 0


class NextMoonAspect(BaseModel):
    planet: str
    aspect: str
    in_degrees: float


class MoonVoc(BaseModel):
    void: bool
    deg_left_in_sign: float
    next_aspects: list[NextMoonAspect] = []


class ChartResult(BaseModel):
    svg: str
    positions: list[PointPosition]
    houses: list[HouseCusp]
    aspects: list[AspectItem]
    dignities: list[DignityRow]
    receptions: list[Reception]
    almuten: Optional[str] = None          # 命度 almuten（上升点）
    accidentals: list[AccidentalRow] = []
    moon_voc: Optional[MoonVoc] = None
    considerations: list[str] = []         # 事前考虑事项警示 key
    lunar_phase: Optional[LunarPhase] = None
    meta: ChartMeta


# ---------- 笔记 / 表单 / 存档 ----------

class Note(BaseModel):
    target_type: Literal["house", "planet", "aspect", "chart"]
    target_key: str = ""           # "7" / "saturn" / "moon-saturn-square" / ""
    text: str


class QuerentForm(BaseModel):
    querent_name: str = ""
    category: str = ""             # 事项类别 key，如 "wealth" "marriage"
    question: str = ""
    extra_info: str = ""


class ChartArchive(BaseModel):
    schema_version: int = SCHEMA_VERSION
    id: str = ""
    title: str = ""
    created_at: str = ""
    updated_at: str = ""
    input: ChartInput
    form: QuerentForm = QuerentForm()
    notes: list[Note] = []
    display_overrides: dict = {}   # 该盘专属显示开关（覆盖全局）


class ArchiveSummary(BaseModel):
    id: str
    title: str
    created_at: str
    updated_at: str
    querent_name: str = ""
    category: str = ""


# ---------- 设置 / 地点 ----------

class Settings(BaseModel):
    language: str = "zh-CN"
    theme: Literal["dark", "light"] = "light"
    house_system: HouseSystem = "R"
    point_set: Literal["classical", "modern"] = "classical"
    map_provider: Literal["baidu", "amap", "google"] = "baidu"
    map_keys: dict[str, str] = {}
    display: dict[str, bool] = {}  # 各信息层开关，如 {"dignities": true, "voc": true}
    layout: dict = {}              # 面板布局：{ "<page>": {order:[], collapsed:{}} }
    recent_archives: list[str] = []


class SavedLocation(BaseModel):
    id: str = ""
    name: str
    lng: float
    lat: float
    tz_str: str


class City(BaseModel):
    name: str
    name_zh: str = ""
    country: str
    lng: float
    lat: float
    tz_str: str
    pop: int = 0


# ---------- 解析 ----------

class ParseDatetimeRequest(BaseModel):
    text: str


class ParseDatetimeResponse(BaseModel):
    ok: bool
    year: int = 0
    month: int = 0
    day: int = 0
    hour: int = 0
    minute: int = 0
    second: int = 0
    error: str = ""


class ParseCoordsRequest(BaseModel):
    text: str


class ParseCoordsResponse(BaseModel):
    ok: bool
    lat: float = 0
    lng: float = 0
    tz_str: str = ""
    error: str = ""
