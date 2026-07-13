# AstroNow 架构设计 v0.1

## 总览

```
┌────────────────────────────────────────────┐
│ pywebview 原生窗口 (app/main.py 启动)       │
│  ┌──────────────────────────────────────┐  │
│  │ React SPA (frontend/dist)            │  │
│  │  Zustand 状态 + i18next + SVG 渲染   │  │
│  └───────────────┬──────────────────────┘  │
│                  │ HTTP (127.0.0.1:随机端口)│
│  ┌───────────────▼──────────────────────┐  │
│  │ FastAPI (backend/)                   │  │
│  │  chart 计算 │ dignities │ storage    │  │
│  │  locations  │ parse     │ export     │  │
│  │        └── kerykeion (AGPL) ──┘      │  │
│  └──────────────────────────────────────┘  │
└────────────────────────────────────────────┘
userdata/  ← config.json / saved_locations.json / charts/*.json
```

- 单进程：pywebview 主线程开窗口，uvicorn 后台线程跑 FastAPI，端口随机避免冲突
- 开发模式：`vite dev` (5173) + uvicorn (8787) 直接浏览器调试；生产模式 pywebview 加载打包后的 dist
- AGPL 边界：占星计算全部在 backend（随 kerykeion 一起 AGPL 开源），前端通过 HTTP API 访问 —— 与 prompt "本地部署的开源python服务api" 一致

## 目录结构

```
astronow/
├─ app/main.py              # pywebview 入口
├─ backend/
│  ├─ pyproject.toml        # 后端依赖（安装到 ./.venv）
│  └─ astronow_backend/
│     ├─ server.py          # FastAPI app 工厂 + CORS + 静态托管
│     ├─ api/               # 路由: charts, locations, storage, settings, export
│     ├─ core/
│     │  ├─ chart_service.py    # kerykeion 封装（唯一 import kerykeion 的地方）
│     │  ├─ dignities.py        # 必然尊贵表+计分+almuten（自实现）
│     │  ├─ accidental.py       # 偶然尊贵/空虚/考虑事项（自实现，M2）
│     │  ├─ parse.py            # 时间/坐标字符串解析
│     │  └─ tz.py               # 坐标→时区离线推算 (timezonefinder)
│     ├─ data/cities.json       # 离线城市库（内置精简版，可替换完整版）
│     ├─ storage/               # 存档/配置/收藏地点 读写 (userdata/)
│     └─ schemas.py             # pydantic API 模型（存档 schema_version=1）
├─ frontend/
│  ├─ package.json / vite.config.ts / vitest
│  └─ src/
│     ├─ api/client.ts          # 后端 API 封装
│     ├─ i18n/ locales/zh-CN.json, en.json（用户可加新文件）
│     ├─ stores/                # Zustand: chartStore, settingsStore
│     ├─ components/
│     │  ├─ ChartWheel/         # SVG 展示（后端返回 SVG 字符串）
│     │  ├─ tables/             # 位置/宫头/相位/尊贵表
│     │  ├─ input/              # DateTimePicker, LocationPicker(城市/坐标/地图三选项卡)
│     │  ├─ notes/ forms/       # 定位笔记、问占表单
│     │  └─ tour/TourProvider.tsx  # 教程系统空占位 (F8)
│     └─ pages/                 # ChartPage, ArchivePage, SettingsPage
├─ userdata/                    # 运行期用户数据（gitignore）
├─ docs/                        # 本目录：开发文档（上下文减负）
├─ scripts/ setup.ps1|sh, dev.ps1|sh
└─ tests/  → backend/tests/, frontend/src/**/*.test.ts
```

## 关键设计

1. **API 契约**（详见 docs/api.md）：`POST /api/charts/compute` 一次返回 `{svg, positions[], houses[], aspects[], dignities[], lunar_phase, meta}`，前端零计算
2. **配置持久化**：`GET/PUT /api/settings`，后端写 `userdata/config.json`；含显示层开关、语言、宫制、主题
3. **存档**：`userdata/charts/<uuid>.json`，内含 `schema_version, input(时间地点), form, notes[], display_overrides`；打开时重算（不存计算结果，保证升级后一致）
4. **笔记锚点**：`{target_type: "house"|"planet"|"aspect"|"chart", target_key: "7"|"saturn"|"moon-saturn-square", text}`
5. **i18n**：前端 i18next 动态加载 `locales/*.json`；后端仅返回机器 key（如 `"saturn"`），翻译全在前端 —— 新增语言无需动后端
6. **教程预留**：交互组件统一加 `data-tour-id`；`TourProvider` 提供 `useTour()` no-op hook；教程脚本 schema 已定义（docs/tour-design.md，M4 后实现）
7. **地图选点**：三个 iframe/SDK 选项卡（百度默认）。地图 SDK 需要 key —— 百度/高德留 key 配置项在设置页；无 key 时该选项卡显示引导文案。谷歌用无 key 的 embed 受限，改用 Leaflet+OSM 作为"谷歌"位置的替补方案之一（待用户确认，见 open questions）

## 技术选型

| 层 | 选择 | 理由 |
|---|---|---|
| 窗口 | pywebview ≥5 | 全 Python 打包（pyinstaller），Windows 用 Edge WebView2 |
| 后端 | FastAPI + uvicorn | 类型化契约、自动 OpenAPI |
| 时区 | timezonefinder + tzdata | 离线坐标→IANA |
| 城市库 | GeoNames cities15000 精简 JSON（离线，内置） | 含中文别名可后补 |
| 前端 | React 18 + TypeScript + Vite | 现代、生态 |
| 状态 | Zustand | 轻量 |
| i18n | i18next | 动态资源加载 |
| UI | Tailwind CSS + 自绘组件 | 现代专业风（深色为主题默认，金/靛点缀） |
| PDF | 后端 weasyprint 或前端 print CSS → M3 决定 |
| 测试 | pytest / vitest + testing-library | |

## 开发环境约束

- Python venv：`python -m venv .venv`（项目根），全部 pip 安装进它
- Node：`frontend/node_modules`，不装全局包
- git：根 `.gitignore` 排除 `.venv/ node_modules/ userdata/ dist/ __pycache__/`；main 分支 + feature 分支；conventional commits

## Open Questions（待用户确认）

1. 谷歌地图在无 key/受限网络下不可用，是否用 Leaflet+OpenStreetMap 替代第三选项卡？
2. 完整城市库（~25MB）内置 vs 首次运行下载？当前先内置精简版（约 2 万城市）
