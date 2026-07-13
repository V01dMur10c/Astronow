# 开发日志（供后续会话快速恢复上下文）

## 2026-07-13 会话1：M1 骨架

### 已确认决策
- 架构 pywebview + React + FastAPI（同进程，uvicorn 后台线程，随机端口）；开发模式 vite 5173 + uvicorn 8787
- 主场景卜卦（默认 Regiomontanus "R"）；语言 zh-CN 默认 + en
- 尊贵表：三分用 Dorothean，界用埃及界，面用迦勒底序；计分 5/4/3/2/1，陷-5 落-4

### 已完成
- docs/: kerykeion-api.md（能力清单+缺口）、requirements.md、architecture.md
- backend/: schemas.py、core/{dignities,parse,tz,cities,chart_service}.py、storage/store.py、api/*、server.py
- backend/tests/: 75 用例全绿（含 kerykeion 集成：起盘/SVG/宫制/极地/1600年）
- frontend/: 完整 SPA 骨架（起盘/存档/设置页、i18n 动态 locales、Zustand、深浅主题、data-tour-id 教程预留）；vitest 8/8、tsc 0 错误、vite build OK
- scripts/ + .gitignore + README
- git main 分支：cdc2c8e 骨架 → ce370d3 打包（后者部分文件因挂载缓存为旧版，已在后续提交修正）
- 修复：almuten 平分决胜 order 被低优先级覆盖的 bug；tsconfig 补 vite/client types

### 交付方式（用户要求）
- **每次迭代后交付 exe，不用 ps 脚本**：build_exe.bat（双击 → dist\AstroNow\AstroNow.exe，PyInstaller onedir，含 kerykeion/timezonefinder/tzdata 数据与前端 dist）+ AstroNow.bat（源码运行）
- main.py 适配冻结（_MEIPASS、健康检查轮询）；store.py 冻结时 userdata 在 exe 旁
- exe 只能在 Windows 构建（沙箱是 Linux 无法交叉编译），每轮迭代结束由用户双击 build_exe.bat

### 沙箱挂载坑（重要，务必遵守）
- Windows 侧 Edit/Write 之后，沙箱挂载视图可能长时间提供**旧/截断内容**，且会在新旧间摆动
- git 的原子重命名写入在挂载上直接损坏（bad config）
- **对策**：需要沙箱读取的文件改动，一律从沙箱侧写入（heredoc/python 写文件，双向可靠）；git 操作在 /tmp/anrepo 进行，完成后 `chmod -R u+w .git && rm -rf .git && cp -r /tmp/anrepo/.git .git`；提交前跑完整性扫描（compile 全部 py + json.load 全部 json）并 grep 关键改动确认非旧版

### 未完成 / 待办
- prompt 提到的古典占星 PDF 术语文档不在目录中，需用户提供
- 待用户确认：谷歌地图选项卡用 Leaflet+OSM 替代？完整城市库（~25MB）内置 or 下载？
- 首次 Windows 构建 exe 后验证：pywebview WebView2、SVG 中文字体、timezonefinder 启动耗时

### M2 计划（下一迭代）
- 偶然尊贵（accidental.py）：喜乐宫、燃烧/核心内/光束下、快慢速、东出西入、围攻
- 月亮空虚 void of course、卜卦考虑事项（上升过早/过晚、土星七宫等）
- 相位 applying/separating（用 speed 推）
- 盘轮 SVG 上的笔记标记；存档搜索
- 导出：JSON 已有基础；A4 PDF 与 PNG 在 M3

### 关键实现注意
- 后端只返回机器 key，翻译全在前端术语表（新语言=加一个 JSON）
- 昼夜判定：(sun - asc) % 360 >= 180 为昼
- 存档不存计算结果，打开时重算；ASTRONOW_DATA_DIR 隔离测试
- 架构文档写了 Tailwind，实际 M1 用手写 CSS 变量，M4 再评估
