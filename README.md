# Session Hub

聚合管理 MiMo-Code、Claude Code、OpenAI Codex 对话历史的桌面应用。

按项目目录自动分类，支持查看对话详情、一键在终端恢复会话、删除清理。双击即用，免安装。

## 功能

- **三工具统一管理** — MiMo-Code / Claude Code / Codex 的会话一目了然
- **按项目分组** — 自动按工作目录归类，左侧栏快速切换
- **对话预览** — 点击会话查看历史消息摘要
- **一键恢复** — 点击按钮直接在终端打开对应 CLI 恢复会话
- **会话删除** — 支持删除不需要的历史记录
- **工具筛选** — 顶部 Tab 切换不同工具的会话
- **搜索过滤** — 按标题/预览内容搜索
- **亮/暗主题** — 跟随系统或手动切换

## 快速开始

### 使用打包版（推荐）

下载 `Session Manager.exe`，双击即可运行。

### 从源码运行

```bash
# 安装依赖
pnpm install

# 开发模式（浏览器 + API）
pnpm dev

# 开发模式（Electron 桌面窗口）
pnpm dev:desktop

# 构建所有包
pnpm build

# 打包成 .exe
cd packages/desktop && pnpm package
```

输出文件在 `packages/desktop/release/` 目录。

## 项目结构

```
session-hub/
├── packages/
│   ├── shared/       # 公共类型定义
│   ├── server/       # Express API 服务（读取本地会话数据）
│   ├── web/          # React + Vite 前端
│   └── desktop/      # Electron 桌面应用封装
├── package.json
└── pnpm-workspace.yaml
```

## 技术栈

| 层 | 技术 |
|---|------|
| 前端 | React 19 + Vite + Tailwind CSS + Zustand |
| 后端 | Express 5 + sql.js (WASM SQLite) |
| 桌面 | Electron + electron-builder |
| 构建 | TypeScript + pnpm workspaces |

## 数据源

| 工具 | 数据位置 | 格式 |
|------|---------|------|
| MiMo-Code | `~/.local/share/mimocode/mimocode.db` | SQLite |
| Claude Code | `~/.claude/projects/*/*.jsonl` | JSONL |
| Codex | `~/.codex/state_5.sqlite` + JSONL 文件 | SQLite + JSONL |

所有数据均从本地文件读取，不联网，不上传。

## 许可

MIT
