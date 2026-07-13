# kerykeion 5.12.9 能力清单（本项目视角）

> 依据 `kerykeion-main/kerykeion/llms.txt` 与源码。License: **AGPL-3.0**（本项目需兼容，见 architecture.md 授权节）。Python >= 3.10。

## 核心链路

```
AstrologicalSubjectFactory → ChartDataFactory → ChartDrawer(SVG)
```

## 可直接使用的能力

| 功能 | API | 备注 |
|---|---|---|
| 指定时间地点起盘 | `AstrologicalSubjectFactory.from_birth_data(name, year..minute, lng, lat, tz_str, online=False)` | **离线模式**，我们自带城市库，不用 GeoNames |
| 当前时刻起盘（卜卦） | `from_current_time(name, lng, lat, tz_str, online=False)` | 卜卦主入口 |
| ISO 时间起盘 | `from_iso_utc_time()` | 字符串时间输入解析后可用 |
| 宫制 | `houses_system_identifier`: `P` Placidus / `R` Regiomontanus / `W` 整宫 / `K` Koch / `A` 等宫 / `C` Campanus | 卜卦默认 `R` |
| 黄道 | `zodiac_type="Tropical"`（默认）/ Sidereal+ayanamsha | 古典用 Tropical |
| 视角 | `perspective_type`: Apparent Geocentric（默认）等 | |
| 计算点 | `active_points`: 七政、三王、南北交(Mean/True)、四轴、Chiron、四小行星、Lilith、Vertex、福点等阿拉伯点(Pars_Fortunae/Spiritus/Amoris/Fidei)、恒星 Regulus/Spica | 古典模式默认只开七政+四轴+南北交+福点 |
| 相位 | `create_natal_chart_data(subject, active_aspects=[{"name","orb"},...])` | 支持自定义容许度；托勒密五相位+小相位 |
| 双盘 | `create_transit_chart_data` / `create_synastry_chart_data` | 事件对照可用 |
| 组合盘/返照盘 | `CompositeSubjectFactory` / `PlanetaryReturnFactory` | 后期功能 |
| 月相 | `subject.lunar_phase`（名称/emoji/度数） | |
| SVG 绘图 | `ChartDrawer(chart_data, theme, chart_language="CN"/"EN", transparent_background)`；`generate_svg_string()` / `generate_wheel_only_svg_string()` / `generate_aspect_grid_only_svg_string()` | 主题: classic/light/dark/dark-high-contrast/strawberry；**自带中文** |
| 数据导出 | pydantic `model_dump()` → JSON；`to_context()` → XML | 存档格式基础 |

## 数据模型要点

- `KerykeionPointModel`: `name, sign, abs_pos, position(宫内度), house, retrograde, speed, declination(?)`
- `AstrologicalSubjectModel`: 全部点 + `first_house..twelfth_house`（宫头）+ 出生数据 + `lunar_phase`
- `SingleChartDataModel` / `DualChartDataModel`: `aspects[]`, `element_distribution`, `quality_distribution`

## 缺口（需自行实现，Morinus 源码可参考）

1. **必然尊贵** dignities：庙/旺/三分/界(Egyptian/Ptolemaic)/面、落/陷，计分表，almuten —— kerykeion 完全没有（仅 draw_modern.py 有 ruler 字样）。参考 `Morinus-Source-Codes-main/almutens.py`。
2. **偶然尊贵**：喜乐宫、东出西入、快慢速、燃烧/核心内/太阳光束下、围攻、空虚(void of course)、月亮迟行等 —— 用 subject 原始数据（abs_pos/speed/house）自行推导。
3. **容纳/互容** reception —— 基于尊贵表推导。
4. **卜卦判断辅助**：宫主星查询、共同显著星（月亮）、考虑事项(considerations before judgment: 上升过早/过晚、月亮空虚、土星七宫等）。
5. 恒星仅 Regulus/Spica；更多恒星后期用 pyswisseph 直接算（`SWEP/Ephem/sefstars.txt` 可参考）。

## 对接方式

后端 FastAPI 直接 import kerykeion（同进程，不另起服务）；星历文件随库自带（`kerykeion/sweph/`）。全部走离线模式：城市库 + IANA 时区由我们提供（tzdata + 离线 cities 数据）。
