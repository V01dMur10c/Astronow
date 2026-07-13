# AstroNow

古典占星（卜卦为主）本地桌面应用。pywebview + React 前端，FastAPI + kerykeion 后端（AGPL-3.0）。

## 快速开始（Windows）

**双击 `build_exe.bat`** → 生成 `dist\AstroNow\AstroNow.exe`，双击即用。
每次代码迭代后重新双击一次即可得到新的 exe。用户数据存在 exe 旁的 `userdata\`。

前提：本机装有 Python ≥ 3.10 与 Node ≥ 18（仅构建时用）。依赖与缓存全部落在项目目录内。

开发者辅助（可选）：`AstroNow.bat` 源码方式直接运行；`scripts/` 下有 dev/test 脚本（PowerShell 与 bash 两套）。

## 目录

- `backend/` FastAPI 后端（星盘计算、尊贵、存档、解析）
- `frontend/` React SPA（i18n 术语表在 `src/i18n/locales/`，放入新 JSON 即添加语言）
- `app/main.py` 桌面入口（pywebview）
- `docs/` 需求、架构、kerykeion 能力清单、开发日志
- `userdata/` 运行期用户数据（配置/收藏地点/存档，gitignore）
