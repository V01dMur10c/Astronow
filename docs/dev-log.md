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


## 2026-07-14 会话1续：M2 卜卦核心（提交 d88320e）

- accidental.py：偶然尊贵 Lilly 计分（宫位/喜乐/顺逆/快慢±10%均速/东出西入/月光增减/核心内17'/燃烧8.5°/光束下15°/体围攻/紧密相位≤1°含月交点）
- 月亮空虚：静态目标近似（忽略目标行星在此期间移动），严格在本星座内成相才计；返回下一相位预览
- 考虑事项：asc<3°/>27°、空虚、燃烧途(天秤15°-天蝎15°)、土星1/7宫
- 入相/离相：微分数值法（dt=0.01d 前后偏差比较），速度缺失为 None
- 前端：偶然尊贵表（badge 式状态+分值）、红边警示横幅、相位表入/离列、显示开关、i18n 190 keys
- 之前会话已完成：城市库 GeoNames 32k+Open-Meteo 兜底（a5b7768）、UI v2 浅色默认+缩放（b48f801）、MIME 修复（d0c3eb5）
- 测试基线：后端 106、前端 8、tsc 0 错误

### M3 候选（待用户确认优先级）
- 导出：A4 PDF 打印排版、PNG/SVG 导出、JSON 选择性导出
- 地图选点三选项卡（百度默认；谷歌受限是否换 Leaflet+OSM 待定）
- 存档搜索/另存为；userdata 移出 dist 防重打包丢失
- 盘轮上笔记标记；宫主星飞星链（卜卦定象辅助）


## 2026-07-14 会话2：PDF 整合 + M3 第一批

### PDF 整合（40fa6bf → 9996e4d）
- horary_refs.json 完整结构：source / houses(12宫征象+辨析+身体+页码) / planets(七政) /
  turning(转宫规则) / guides(11类问题判法清单) / timing(应期)
- 前端入口：宫头表行内展开、"参考"页五选项卡(宫位/行星/问题指南/应期/转宫计算器，可搜索)、
  问占表单类别联动判法指南（类别扩至12项：+怀孕/房产/真伪）
- 全部为原书要点的条目化归纳并注明译本页码；书 PDF 不入库；商用需换公版来源或授权

### M3-1（aaf8b1b）
- A4 报告导出：前端 buildReportHtml 生成独立打印页（盘图+全表+表单+笔记，XSS转义），
  POST /api/report/open 落盘 userdata/reports/ 并 webbrowser.open —— 浏览器 Ctrl+P 即 PDF，零重依赖
- 存档搜索（标题/姓名/类别）+ 另存为新档
- build_exe.bat 在 PyInstaller 前备份 dist\AstroNow\userdata、构建后还原（修重打包丢档）
- 测试基线：后端 111、前端 11、tsc 0

### M3 剩余（下一批）
- 地图选点三选项卡（Leaflet+OSM 免 key 方案 or 百度/高德 key 配置）
- 盘轮 SVG 笔记标记；选择性导出开关（F6 完整版）
- 教程系统实装（TourProvider 已预留）；打包分发（图标/版本号/安装包）


## 2026-07-16 会话3：解卦向导 + 教程 + 研读 + v0.9.0 收尾

- 解卦向导（b9fd2ed）：七步古典流程联动实盘数据（workflow 数据在 horary_refs.json）
- 教程系统实装：TourProvider 聚光遮罩+气泡，12 步默认导览，首启自动播放（display.tour_done 标记）
- 研读书库：运行时加载用户 PDF（api/library.py，pypdf 提取+缓存+已知书目 TOC+搜索）；书不入库
- v0.9.0 收尾：版本号统一（pyproject/package.json/__init__/health 接口/设置页页脚）、
  assets/icon.ico（Pillow 生成，星盘轮+四芒星）、build_exe --icon、scripts/installer.iss（Inno Setup）、
  docs/roadmap.md（0.10 判断力增强 → 1.0 商业发布门槛 → 1.x 展望）
- 测试基线：后端 116、前端 11

## 2026-07-16 会话4：开源发布物料

- LICENSE：AGPL-3.0（标准 FSF 文本，AGPL 项目必备；kerykeion 亦 AGPL）
- README.md 全量重写：中英双语、徽章(release/downloads/CI/license/platform/stars 等)、
  功能亮点、下载即用、build、tech stack、贡献、License、Star 号召、截图占位
- .github/workflows/ci.yml：ubuntu 上后端 pytest + 前端 tsc/build/vitest
- .github/workflows/release.yml：windows-latest 上 PyInstaller 打包 → AstroNow-windows.zip →
  推 tag(v*) 自动发布 GitHub Release（exe 由 CI 在 Windows 构建，Linux 无法交叉编译）
- CONTRIBUTING.md：加语言只需一个 JSON；参考数据只放公共领域/凝练要点，不放版权原文
- 第三方参考仓库(kerykeion-main/Morinus)与书 PDF 一直被 .gitignore 排除，不会推送

### 推送到 GitHub（用户操作）
- cd D:\code\astronow
- git remote add origin https://github.com/V01dMur10c/Astronow.git
- git push -u origin main  （远端为空仓库；若已有初始提交则 git push -f）
- 发布 exe：git tag v0.9.0 && git push origin v0.9.0 → release.yml 自动构建并发布
