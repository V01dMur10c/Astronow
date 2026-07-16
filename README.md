<div align="center">

<img src="assets/icon-256.png" width="128" alt="AstroNow logo" />

# ✶ AstroNow

### The modern, offline desktop app for classical (horary) astrology
### 现代 · 离线 · 中英双语的古典占星（卜卦）桌面应用

**Cast · Judge · Learn — all in one beautiful, private, offline app.**
**排盘 · 解卦 · 学习 —— 一体化、离线、隐私、免费。**

<br/>

[![Release](https://img.shields.io/github/v/release/V01dMur10c/Astronow?display_name=tag&sort=semver&color=c9a227&label=release)](https://github.com/V01dMur10c/Astronow/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/V01dMur10c/Astronow/total?color=3d8f5f&label=downloads)](https://github.com/V01dMur10c/Astronow/releases)
[![CI](https://github.com/V01dMur10c/Astronow/actions/workflows/ci.yml/badge.svg)](https://github.com/V01dMur10c/Astronow/actions/workflows/ci.yml)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows-0a7bbb.svg)](https://github.com/V01dMur10c/Astronow/releases)

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776ab?logo=python&logoColor=white)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[![Stars](https://img.shields.io/github/stars/V01dMur10c/Astronow?style=social)](https://github.com/V01dMur10c/Astronow/stargazers)
[![Forks](https://img.shields.io/github/forks/V01dMur10c/Astronow?style=social)](https://github.com/V01dMur10c/Astronow/network/members)
[![Last commit](https://img.shields.io/github/last-commit/V01dMur10c/Astronow?color=8a97e8)](https://github.com/V01dMur10c/Astronow/commits)
[![Issues](https://img.shields.io/github/issues/V01dMur10c/Astronow)](https://github.com/V01dMur10c/Astronow/issues)
[![Visitors](https://komarev.com/ghpvc/?username=V01dMur10c-Astronow&label=visitors&color=c9a227)](https://github.com/V01dMur10c/Astronow)

<br/>

### **[⬇ Download for Windows](https://github.com/V01dMur10c/Astronow/releases/latest)**

**English** · [简体中文](#-中文) &nbsp;|&nbsp; [Features](#-why-astronow) · [Download](#-download--run) · [Build](#-build-from-source) · [Roadmap](docs/roadmap.md)

<br/>

> 🌟 **If AstroNow is useful to you, please [give it a Star](https://github.com/V01dMur10c/Astronow) — it takes one click and genuinely helps the project reach more people.**

</div>

---

## 📑 Table of Contents

- [Why AstroNow](#-why-astronow)
- [Features](#-features)
- [Download & Run](#-download--run)
- [Screenshots](#-screenshots)
- [Build from Source](#-build-from-source)
- [Tech Stack](#-tech-stack)
- [Roadmap](#-roadmap)
- [FAQ](#-faq)
- [Contributing](#-contributing)
- [Star History](#-star-history)
- [Acknowledgements](#-acknowledgements)
- [License](#-license)
- [中文简介](#-中文)

## 🎯 Why AstroNow

Most astrology software is either an ancient cluttered desktop tool or a cloud service that wants your account and your data. **AstroNow is different:**

| | Typical astrology apps | **AstroNow** |
| --- | :---: | :---: |
| Runs fully **offline** | sometimes | ✅ always |
| **No account / no telemetry** | ❌ | ✅ |
| Purpose-built for **classical horary** | rare | ✅ |
| **Judgment workflow** wired to your chart | ❌ | ✅ |
| Learn glyphs by **hovering the wheel** | ❌ | ✅ |
| Built-in searchable **reference** | rare | ✅ |
| Modern, **themeable, draggable** UI | ❌ | ✅ |
| **Bilingual** & community-extensible | rare | ✅ (zh / en) |
| **Free & open source** | rare | ✅ AGPL-3.0 |

## ✨ Features

- **🎯 Classical horary engine** — cast a chart for any time & place, fully offline. Regiomontanus by default; six house systems.
- **📊 Full dignity analysis** — essential dignities (domicile / exaltation / triplicity / term / face) with scoring & almuten, plus **accidental dignities** (Lilly-style: combustion, cazimi, under-the-beams, besiegement, orientality, speed, partile aspects).
- **🧭 Judgment Wizard** — a 7-step classical procedure (frame the question → considerations → significators → condition → connection → synthesis → timing), each step wired to your chart's live data.
- **🌙 Horary aids** — void-of-course Moon, considerations before judgment, applying/separating aspects, reception & mutual reception.
- **🖼️ Interactive chart wheel** — zoom, pan, and hover any planet / cusp / aspect / sign to see what it means. Learn the glyphs while you work.
- **📚 Built-in reference** — house & planet significations, question-type judgment guides, timing techniques, a turning-chart calculator, and public-domain dignity & aspect tables — all searchable.
- **🌍 Flexible location input** — 32k-city offline database, coordinate parser, or an OpenStreetMap click-to-pick map; timezone resolved offline.
- **🗂️ Archives & notes** — save, search, re-open charts; attach notes to houses/planets; record querent details.
- **🖨️ A4 report export** — one click opens a print-ready page in your browser → save as PDF for your client.
- **🎨 Polished UI** — light "parchment" and dark themes, tasteful motion, a fully **draggable / resizable / collapsible** panel layout that remembers your arrangement.
- **🌐 Bilingual & extensible** — ships with 简体中文 + English; add a language by dropping in one JSON file.
- **🔒 100% offline & private** — no account, no telemetry, no network required. Your data stays on your machine.

> Astrological calculations are powered by the excellent [kerykeion](https://github.com/g-battaglia/kerykeion) library (Swiss Ephemeris).

## 🚀 Download & Run

1. Download the latest **`AstroNow-windows.zip`** from the **[Releases page](https://github.com/V01dMur10c/Astronow/releases/latest)**.
2. Unzip anywhere and run **`AstroNow.exe`**.
3. Done — no installer, no Python. Your charts live in `userdata/` next to the exe.

> Windows 10/11. Uses the built-in Edge WebView2 runtime, already present on modern Windows.

## 🖥️ Screenshots

> _Replace these placeholders with real captures after your first run — a hero shot of the chart wheel plus the Judgment Wizard makes a big difference for new visitors._

| Chart wheel & judgment | Reference & tables |
| :---: | :---: |
| _add screenshot_ | _add screenshot_ |

## 🔧 Build from Source

Requirements: **Python >= 3.10** and **Node >= 18** (build-time only).

```bat
:: Windows — double-click, or run in a terminal:
build_exe.bat
```

This produces `dist\AstroNow\AstroNow.exe`. All dependencies and caches stay inside the project folder.

Developer mode (hot reload):

```bash
scripts/dev.sh      # or scripts\dev.ps1 on Windows — vite (5173) + uvicorn (8787)
scripts/test.sh     # backend pytest + frontend vitest
```

## 🧱 Tech Stack

| Layer | Choice |
| --- | --- |
| Desktop shell | pywebview (Edge WebView2) |
| Backend | FastAPI + uvicorn · kerykeion (Swiss Ephemeris) |
| Frontend | React 18 · TypeScript · Vite · Zustand · i18next |
| Maps / geo | Leaflet + OpenStreetMap · GeoNames offline cities · timezonefinder |
| Packaging | PyInstaller (one-folder) · GitHub Actions (Windows) |

Architecture: [`docs/architecture.md`](docs/architecture.md) · Requirements: [`docs/requirements.md`](docs/requirements.md)

## 🗺️ Roadmap

Currently **v0.9.0** (feature-complete pre-release). On the way to 1.0:

- **v0.10** — translation & collection of light, prohibition/refranation detection, Arabic Parts, antiscia, fixed stars.
- **v1.0** — transit dual-chart, chapter-linked learning mode, signed installer, full regression, buy-once licensing + tip jar.

Full plan: [`docs/roadmap.md`](docs/roadmap.md). Ideas and votes welcome in [Issues](https://github.com/V01dMur10c/Astronow/issues)!

## ❓ FAQ

**Is it really free?** Yes — free and open source under AGPL-3.0.

**Does it need the internet?** No. Everything (ephemeris, cities, timezones) is offline. Only the optional map tiles need a connection.

**Where is my data?** In `userdata/` next to the exe — plain JSON files you fully control. Nothing leaves your machine.

**Does it support natal charts?** The engine already computes them; the UI is horary-first for now, with natal on the roadmap.

**Can I add my language?** Yes — copy one JSON file and translate it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## 🤝 Contributing

Issues, feature ideas, translations and PRs are all welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). Adding a language needs only a single JSON file; no code required.

## 📈 Star History

<a href="https://star-history.com/#V01dMur10c/Astronow&Date">
  <img src="https://api.star-history.com/svg?repos=V01dMur10c/Astronow&type=Date" width="640" alt="Star History Chart" />
</a>

## 🙏 Acknowledgements

- [kerykeion](https://github.com/g-battaglia/kerykeion) & [Swiss Ephemeris](https://www.astro.com/swisseph/) — astronomical engine
- [GeoNames](https://www.geonames.org/) — offline city database
- [OpenStreetMap](https://www.openstreetmap.org/) & [Leaflet](https://leafletjs.com/) — map picker

## 📜 License

Released under the **GNU AGPL-3.0** (kerykeion, its calculation core, is AGPL). See [LICENSE](LICENSE). Bundled reference material is condensed public-domain classical doctrine and traditional dignity tables; AstroNow does **not** redistribute any copyrighted textbook.

---

<a name="-中文"></a>

<div align="center">

## 中文简介

**排盘 · 解卦 · 学习 —— 一体化、离线、隐私、免费的古典占星桌面应用**

</div>

**AstroNow** 是一个现代化的古典占星（卜卦）桌面应用，把**排盘、解卦、学习**整合在一处，完全离线、中英双语、无账号、无遥测。

### 为什么选择 AstroNow

| | 常见占星软件 | **AstroNow** |
| --- | :---: | :---: |
| 完全离线 | 有时 | ✅ 始终 |
| 无账号 / 无遥测 | ❌ | ✅ |
| 专为古典卜卦打造 | 少见 | ✅ |
| 解卦流程联动实盘 | ❌ | ✅ |
| 悬停星盘即学符号 | ❌ | ✅ |
| 内置可搜索参考资料 | 少见 | ✅ |
| 现代可拖拽换肤界面 | ❌ | ✅ |
| 中英双语可扩展 | 少见 | ✅ |
| 免费开源 | 少见 | ✅ AGPL-3.0 |

### 功能亮点

- **古典排盘引擎**：按时间地点离线起盘，默认芮氏制，支持六种宫制。
- **完整尊贵体系**：必然尊贵（庙旺三分界面 + 计分 + almuten）、偶然尊贵（Lilly 计分：燃烧 / 核心内 / 光束下 / 围攻 / 东出西入 / 迟疾 / 紧密相位）。
- **解卦向导**：七步古典判断流程，每步联动当前盘的真实数据。
- **卜卦辅助**：月亮空虚、事前考虑事项、入相 / 离相、容纳与互容。
- **交互星盘**：缩放 / 平移，悬停任意行星、宫头、相位、星座即显含义，边用边学符号。
- **内置参考**：宫位 / 行星征象、分类问题判法、应期技法、转宫计算器、公共领域尊贵表 / 相位表，全部可搜索。
- **地点输入**：3.2 万离线城市库、坐标解析、OpenStreetMap 地图选点，时区离线推算。
- **存档 / 笔记 / A4 报告导出 / 自由拖拽布局 / 浅深主题**。
- **完全离线、无账号、无遥测**，数据只在本机。

### 下载即用

到 **[Releases](https://github.com/V01dMur10c/Astronow/releases/latest)** 下载 `AstroNow-windows.zip`，解压后运行 `AstroNow.exe`，无需安装、无需 Python。

> 占星计算由 [kerykeion](https://github.com/g-battaglia/kerykeion)（Swiss Ephemeris）驱动。

<div align="center">

<br/>

**如果这个项目对你有帮助，欢迎点一个 ⭐ [Star](https://github.com/V01dMur10c/Astronow)，这是对开源最大的鼓励！**

</div>
