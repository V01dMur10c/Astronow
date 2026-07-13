# 开发日志（供后续会话快速恢复上下文）

## 2026-07-13 会话1：M1 骨架

### 已确认决策
- 架构 pywebview + React + FastAPI（同进程，uvicorn 后台线程，随机端口）；开发模式 vite 5173 + uvicorn 8787
- 主场景卜卦（默认 Regiomontanus "R"）；语言 zh-CN 默认 + en
- 尊贵表：三分用 Dorothean，界用埃及界，面用迦勒底序；计分 5/4/3/2/1，陷-5 落-4

### 已完成
- docs/: kerykeion-api.md（能力清单+缺口）、requirements.md、architecture.md
- backend/: schemas.py、core/{dignities,parse,tz,cities,chart_service}.py、storage/store.py、api/{charts,locations,archives,settings,parse}.py、server.py
- backend/tests/: test_{dignities,parse,storage,api}.py（离线可跑）+ test_chart_integration.py（无 kerykeion 自动跳过）
- frontend/: 完整 SPA 骨架（起盘页/存档页/设置页、i18n 动态加载 locales、Zustand stores、深浅主题 CSS 变量、data-tour-id 教程预留、TourProvider no-op）
- scripts/ setup|dev|test（ps1+sh）、.gitignore、README.md
- app/main.py pywebview 入口

### 未完成 / 受阻
- **沙箱磁盘空间不足，本会话未能执行任何命令**：未安装依赖、未跑测试、未 git init。下一步（环境恢复后）：
  1. `scripts\setup.ps1` → `scripts\test.ps1`，修编译/测试错误（chart_service 对 kerykeion 字段名的防御式读取需实测验证，特别是 point.house 的类型、aspect 模型字段名 p1_name/orbit）
  2. `git init` + 首次提交
- prompt 提到的古典占星 PDF 术语文档不在目录中，需用户提供
- M1 待验证点：kerykeion SVG 中文主题实际效果；timezonefinder 首次加载速度

### M2 计划（下一迭代）
- 偶然尊贵（accidental.py）：喜乐宫、燃烧/核心内/光束下、快慢速、东出西入、围攻
- 月亮空虚 void of course、卜卦考虑事项（上升过早/过晚、土星七宫等）
- 相位 applying/separating 判定（用 speed 推）
- 存档另存为/搜索；地点收藏管理页
- 导出（JSON 已有 API 基础；PDF/PNG 在 M3）

### 关键实现注意
- 后端只返回机器 key，翻译全在前端术语表（新语言=加一个 JSON）
- 昼夜判定：太阳相对 ASC-DESC 轴，(sun - asc) % 360 >= 180 为昼
- 存档不存计算结果，打开时重算
- storage 用 ASTRONOW_DATA_DIR 环境变量隔离测试
- 架构文档写了 Tailwind，实际 M1 用手写 CSS 变量（更轻），M4 再评估
