<h1 align="center">SCOM-T</h1>

<p align="center">
  <strong>Serial Command Tool</strong> — 基于 Tauri + React + TypeScript 的现代化串口调试工具。
  <br />
  轻量、美观、可扩展，适用于嵌入式开发、IoT 设备调试和串口通信测试。
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Windows-blue?logo=windows" alt="Windows" />
  <img src="https://img.shields.io/badge/License-MIT-green" alt="MIT" />
  <img src="https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Runtime-Tauri-FFC131?logo=tauri" alt="Tauri" />
</p>

<div align="center">
  <img src="public/SCOM-T_Banner.png" alt="SCOM-T Banner" width="100%" />
</div>

---

## 目录

- [简介](#简介)
- [操作演示](#操作演示)
- [功能特性](#功能特性)
- [系统要求](#系统要求)
- [安装](#安装)
- [开发与构建](#开发与构建)
- [版本发布](#版本发布)
- [常见问题](#常见问题)
- [贡献指南](#贡献指南)
- [许可证](#许可证)

---

## 简介

SCOM-T 是原 [SCOM](https://github.com/iFishin/scom)（Python/PySide6 版）的全面重构版本，使用 Tauri 2 + React 19 + TypeScript 重新编写。相比旧版，拥有更小的体积、更低的资源占用和现代化的界面体验。

在线介绍页：[ifishin.github.io/SCOM-T](https://ifishin.github.io/SCOM-T/)

> 前身：PySide 版和 QT 版均已停止热更新，SCOM-T 为当前主力版本。

---

## 操作演示

四段动图按真实操作流程逐帧重绘，配色、字体和控件文案都取自应用本身；每段 8 秒、循环播放。看不了动图时展开下面的文字步骤即可，静态首帧在 `docs/demos/*-still.png`。

### 连接与收发

![选择 MOCK 模拟串口，打开端口，发送 AT 指令，查看 TX/RX 日志并切换 HEX 模式](docs/demos/01-connect.gif)

<details>
<summary><b>文字步骤</b></summary>

- 端口选 `MOCK · 模拟串口`，点「打开端口」，状态变成「已连接」。
- 输入 `AT+FWREAD`，按 Enter 或点「发送」，日志立刻出现 TX 记录。
- 模拟串口回 `OK`；切到 HEX 模式，`AA 55 01 00 00 FB AC` 按真实字节显示，不再变成方块问号。

</details>

### 批量循环与间隔

![勾选三条指令，设置循环间隔 3000ms，开始循环后日志按间隔逐条出现，结束后停止按钮复位](docs/demos/02-loop.gif)

<details>
<summary><b>文字步骤</b></summary>

- 勾选要循环执行的指令行；某行间隔留空时，沿用顶部「循环间隔」（默认 `3000ms`，也支持 `2s` 这类写法）。
- 点「▶ 开始」，按钮变成「■ 停止」，日志按间隔逐条出现，而不是一口气发完。
- 跑完最后一圈，「停止」立即复位成「开始」。

</details>

### 日志视图与搜索

![在卡片视图、文本视图、十六进制视图之间切换，搜索 OK 并高亮匹配，使用一键跟随](docs/demos/03-logs.gif)

<details>
<summary><b>文字步骤</b></summary>

- 卡片 / 文本 / 十六进制三种展示方式随场景切换；十六进制视图以 `rawBytes` 为准，带偏移列与 ASCII 列。
- 搜索 `OK`，匹配项橙色高亮，支持大小写、正则、全词。
- 手动往上翻页后出现「一键跟随」，点一下回到最新一条。

</details>

### 主题与布局

![切换暗色模式，开启紧凑模式，拖拽面板调整布局，再切回亮色](docs/demos/04-theme.gif)

<details>
<summary><b>文字步骤</b></summary>

- 设置 → 主题，点「暗色模式」，背景 / 文字 / 边框 / 强调色一起切换。
- 打开「紧凑模式」，面板间距收紧，一屏能放更多日志。
- 拖拽面板自由排列，布局会保存；切回亮色后布局不变。

</details>

> 动图由 [docs/demos/demos.html](docs/demos/demos.html) 与 [docs/demos/render.mjs](docs/demos/render.mjs) 生成：改文案或配色后重跑脚本即可，不需要录屏。需要本机 Chrome/Chromium 与 ffmpeg，可用 `node docs/demos/render.mjs --check` 自检环境（Chrome 不在默认位置时设 `CHROME_PATH`）。本地预览见 [docs/demos/gallery.html](docs/demos/gallery.html)。

---

## 功能特性

### 🔌 串口通信

| 功能 | 说明 |
|------|------|
| 多标签页 | 同时连接多个串口，独立收发，标签切换互不干扰 |
| 多会话 | 顶部标签页创建多个会话，每个会话独立串口连接、日志与指令配置（新标签自动复制一份独立配置文件） |
| 指令组 | 同项目的多个串口可关联成一组，共用一份指令表与勾选进度；不同组互不干扰 |
| TCP 客户端 / 服务器 | 通过 TCP 客户端与远端收发，或开启 TCP 服务器广播数据 |
| Mock 串口 | 内置模拟串口，无需硬件即可测试指令收发 |
| ASCII / HEX 双模式 | 实时切换文本和十六进制收发 |
| 字符编码 | 收发可分别指定 UTF-8 / GB18030(GBK) / Big5 / Shift_JIS / EUC-KR / Windows-1252；解不出的字节显示为可逆 `\xHH`，不丢数据 |
| 自动补全 | 常用波特率、数据位、校验位等参数快速选择 |
| 端口独占保护 | 同一串口不可被两个标签重复打开 |

### 📋 指令网格

| 功能 | 说明 |
|------|------|
| 批量执行 | 按行排列指令，多选后循环执行 |
| 指令响应集 | 将常用 AT 指令和期望响应保存为 YAML 文件，按需导入 |
| 响应匹配 | 支持顺序匹配和任意匹配，支持正则表达式 |
| 参数占位符 | 指令中使用 `{name}` 定义变量，导入时弹窗填写后自动展开 |
| 指令分组 | 按 `group` 字段分区折叠，大型响应集一目了然 |
| 指令说明 | 每条指令可附加描述文本，导入后显示为行内备注 |
| HEX 模式标记 | 响应集中的指令可声明为 HEX 模式，导入时自动勾选 |
| 响应采集 | 发送并收到响应后，一键捕获实际接收文本追加为期望响应 |
| 正则清洗 | 批量清洗日志文本，支持替换 / 提取 / 保留行 / 删除行四种模式与可自定义预设 |
| 自定义结尾符 | 按十六进制定义结尾符，应用到发送面板、指令网格、热键等所有入口 |
| 模板导入 | 从内置 AT 指令模板快速导入常用响应集 |

### ⌨ 热键系统

| 功能 | 说明 |
|------|------|
| 自定义快捷键 | 绑定任意键位组合，一键发送指令 |
| 内置操作 | 清除日志、刷新端口、关闭端口、清空串口缓冲区等 |
| 全局可用 | 无论焦点在何处，快捷键始终生效 |

### ☁ 云端市场

| 功能 | 说明 |
|------|------|
| 共享响应集 | 上传/下载指令响应集和配置到云端服务器 |
| 多类型支持 | 支持响应集和指令配置两种类型 |
| 在线编辑 | 直接在市场预览中编辑条目内容并保存 |

### 📊 可视化

| 功能 | 说明 |
|------|------|
| 信号监视 | RTS、DTR、CTS、DSR、CD、RI 信号状态实时显示 |
| 流量统计 | TX/RX 字节数、速率实时监控 |
| 延时检测 | TCP 连接延时图表 |
| 健康看板 | 连接状态、端口信息综合面板 |
| 波形图 | 信号变化波形展示 |

### 📝 日志系统

| 功能 | 说明 |
|------|------|
| 文件记录 | 选择保存路径后实时写入日志文件，支持 UTF-8 BOM |
| 显示模式 | 卡片 / 文本 / HEX 转储三种模式切换 |
| 搜索高亮 | 大小写、正则、全词三种搜索模式，当前匹配项橙色高亮 |
| 日志编辑器 | 内置日志文本编辑器，支持搜索、复制、格式化 |
| 日志管理 | 每个标签页独立管理日志文件路径和写入状态 |
| 一键跟随 | 日志滚动到底部自动跟随，手动翻阅时显示"一键跟随"按钮 |

### 🎨 界面

| 功能 | 说明 |
|------|------|
| 自定义网格布局 | 自由拖拽排列各面板位置和大小 |
| 深色/浅色主题 | 内置深色浅色两套主题，支持实时切换 |
| 主题个性化 | 进阶颜色（悬停/占位符/聚焦）、圆角间距、整体风格预设、字号全局缩放 |
| 紧凑模式 | 减小面板间距以显示更多内容 |
| 帮助与快捷键 | 内置帮助文档、新手引导、快捷键对照表 |
| 多语言 | 中文和 English 界面 |

---

## 系统要求

- **操作系统**：Windows 10 / 11、macOS 10.15+、Linux（glibc 2.35+，即 Ubuntu 22.04+ 一类）
- **运行时**：Windows 用 Tauri 2 内置的 WebView2（Win10+ 自带）；macOS / Linux 用系统自带的 WebView
- **磁盘空间**：约 150 MB（打包后约 50 MB）

---

## 安装

四个平台的安装包由同一条流水线产出，都在 [Releases](https://github.com/iFishin/SCOM-T/releases/latest) 里。

### Windows

| 文件 | 说明 |
| --- | --- |
| `SCOM-T_<版本>_x64_portable.exe` | 便携版，推荐；双击运行，无需安装 |
| `SCOM-T_<版本>_x64-setup.exe` | NSIS 安装包，装到当前用户目录 |

### macOS

| 文件 | 说明 |
| --- | --- |
| `SCOM-T_<版本>_aarch64.dmg` | Apple Silicon（M 系列） |
| `SCOM-T_<版本>_x64.dmg` | Intel |

**这些包没有代码签名**，首次打开会被 Gatekeeper 拦。在「应用程序」里右键点击 →「打开」即可；若提示「已损坏」，执行一次：

```bash
xattr -dr com.apple.quarantine /Applications/SCOM-T.app
```

### Linux

```bash
# Debian / Ubuntu
sudo apt install ./SCOM-T_<版本>_amd64.deb

# 任意发行版（免安装）
chmod +x SCOM-T_<版本>_amd64.AppImage
./SCOM-T_<版本>_amd64.AppImage
```

托盘图标依赖 `libayatana-appindicator3`，精简发行版可能需要自行安装。

> Windows 是主要开发平台；macOS / Linux 可以构建和运行，但还没有做长期真机验证，遇到问题欢迎提 issue。

---

## 开发与构建

### 环境要求

- Node.js 22+
- Rust 稳定版（安装见 [rustup](https://rustup.rs/)）
- Windows：Microsoft Visual Studio Build Tools（含 C++ 工具链）

### 本地开发

```bash
# 克隆仓库
git clone https://github.com/iFishin/SCOM-T.git
cd SCOM-T

# 安装前端依赖
npm install

# 启动开发模式（Vite 热更新 + Tauri 窗口）
npm run tauri dev
```

### 打包构建

```bash
npm run tauri:build
```

构建产物位于：
- 便携版：`src-tauri/target/release/SCOM-T.exe`
- NSIS 安装包：`src-tauri/target/release/bundle/nsis/`

---

## 版本发布

1. 代码合并到 `main`
2. 更新 `VERSION` 文件为发布版本号（或使用下方 post-tag 钩子自动同步）
3. 打 tag：`git tag v0.3.76`
4. 推送：`git push origin main && git push origin v0.3.76`

> 应用「检查更新」优先读取 GitHub release 版本，GitHub API 限流时回退读取仓库根 `VERSION` 文件（静态服务，不受限流）。因此发版时必须保持 `VERSION` 与 tag 版本一致。

### post-tag 钩子（自动同步 VERSION）

安装（本地一次性）：

```bash
cp scripts/tag-version-hook.sh .git/hooks/post-tag
chmod +x .git/hooks/post-tag
```

安装后执行 `git tag vX.Y.Z`，会自动把 `VERSION` 更新为 `X.Y.Z` 并提交，随后提示推送 `main`。

---

## 常见问题

<details>
<summary><b>Q: 程序启动后提示 1422 端口被占用？</b></summary>
这是 Vite 开发服务器的端口（默认用 1422 是为了避开 Tauri 默认的 1420，方便同机并行调试另一个 Tauri 项目）。结束占用该端口的进程后重试即可：<code>powershell "Stop-Process -Id (Get-NetTCPConnection -LocalPort 1422).OwningProcess -Force"</code>
</details>

<details>
<summary><b>Q: 日志文件打开后乱码？</b></summary>
新版本的日志文件已自动写入 UTF-8 BOM，Windows 记事本可正确识别。旧文件请删除后重新保存。
</details>

<details>
<summary><b>Q: 如何自定义云端市场服务器地址？</b></summary>
在设置 → 云端市场中可以修改服务器地址。默认为 <code>scom-t-marketplace.ifishin.top</code>。
</details>

<details>
<summary><b>Q: 旧版 SCOM 的配置可以迁移吗？</b></summary>
SCOM-T 使用全新的 YAML 配置格式，不兼容旧版 SCOM（Python）。指令响应集和提示配置可手动复制到 <code>~/SCOM-T/responses/</code> 和 <code>~/SCOM-T/prompts/</code> 目录。
</details>

---

## 贡献指南

欢迎任何形式的贡献！

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feature/amazing-feature`
3. 提交更改：`git commit -m 'feat: add some amazing feature'`
4. 推送到分支：`git push origin feature/amazing-feature`
5. 发起 Pull Request

### 贡献类型

- 🐛 报告 Bug 或提交修复
- ✨ 提出新功能建议或实现
- 📝 改进文档
- 🎨 优化界面和用户体验
- ⚡ 性能优化和代码重构

---

## 开发约定

外置盘 / exFAT 开发注意事项、CI 门禁、代码签名取舍与发版流程见 [CONTRIBUTING.md](CONTRIBUTING.md)。

---

## 许可证

MIT License. 详见 [LICENSE](LICENSE) 文件。

---

<p align="center">
  如果这个项目对您有帮助，请考虑给它一个 ⭐<br />
  Made with ❤️ by iFishin
</p>
