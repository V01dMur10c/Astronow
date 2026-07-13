# AstroNow

古典占星（卜卦为主）本地桌面应用。pywebview + React 前端，FastAPI + kerykeion 后端（AGPL-3.0）。

## 快速开始

```powershell
# 安装（依赖全部装在项目根：.venv/ 与 frontend/node_modules/）
scripts\setup.ps1

# 开发模式（后端 8787 + 前端 5173，浏览器打开 http://localhost:5173）
scripts\dev.ps1

# 测试
scripts\test.ps1

# 桌面窗口运行（需先 cd frontend && npm run build）
.venv\Scripts\python.exe app\main.py
```

Linux/macOS 使用 `scripts/*.sh`。

## 目录

- `backend/` FastAPI 后端（星盘计算、尊贵、存档、解析）
- `frontend/` React SPA（i18n 术语表在 `src/i18n/locales/`，放入新 JSON 即添加语言）
- `app/main.py` 桌面入口（pywebview）
- `docs/` 需求、架构、kerykeion 能力清单、开发日志
- `userdata/` 运行期用户数据（配置/收藏地点/存档，gitignore）

## git 初始化（首次）

```bash
git init && git add -A && git commit -m "feat: M1 skeleton — chart compute, dignities, archives, i18n"
```
