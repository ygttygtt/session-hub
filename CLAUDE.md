# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

Session Hub — 聚合管理 MiMo-Code、Claude Code、OpenAI Codex 对话历史的桌面应用。按项目目录自动分类，支持查看对话详情、一键恢复会话、删除清理。

## 常用命令

```bash
# 安装依赖
pnpm install

# 开发模式（浏览器 + API，端口 3456/5174）
pnpm dev

# 开发模式（Electron 桌面窗口）
pnpm dev:desktop

# 构建所有包
pnpm build

# 打包成 Windows .exe（在 packages/desktop 目录）
cd packages/desktop && pnpm package

# 类型检查（全项目）
pnpm typecheck
```

## 架构

pnpm monorepo，四个包：

| 包 | 职责 | 入口 |
|---|------|------|
| `shared` | 公共类型（Session, Project, Message, ToolType） | `src/types.ts` |
| `server` | Express 5 API 服务，读取本地会话数据 | `src/index.ts` → `startServer(port, staticDir?)` |
| `web` | React 19 + Vite + Tailwind + Zustand 前端 | `src/main.tsx` |
| `desktop` | Electron 壳，内嵌 server + web | `src/main.ts` |

### 数据流

1. **三个 Reader**（`server/src/readers/`）分别读取本地数据：
   - `mimo.ts` — sql.js 读 `~/.local/share/mimocode/mimocode.db`（SQLite）
   - `claude.ts` — 读 `~/.claude/projects/*/*.jsonl`（纯文件解析）
   - `codex.ts` — sql.js 读 `~/.codex/state_5.sqlite` + JSONL rollout 文件
2. Reader 统一输出 `Session[]` / `Message[]`（来自 `@session-manager/shared`）
3. **Routes**（`server/src/routes/sessions.ts`）暴露 REST API：
   - `GET /api/projects` — 按项目分组
   - `GET /api/sessions` — 筛选（?project=, ?tool=）
   - `GET /api/sessions/:tool/:id/messages` — 消息详情
   - `DELETE /api/sessions/:tool/:id` — 删除会话
   - `POST /api/sessions/:tool/:id/resume` — 在终端恢复会话（spawn pwsh.exe）
   - `GET /api/search?q=` — 搜索
4. **前端**（web）通过 `fetch("/api/...")` 调用，Vite dev server proxy 到 3456

### Desktop 打包

- `desktop/package.json` 的 `build` 配置将 server/dist、web/dist、shared/dist 作为 extraResources 打入
- 生产模式下 server 提供 staticDir 以同时 serve 前端静态文件
- `scripts/resolve-symlinks.js` 处理 pnpm 符号链接问题（electron-builder 兼容）

### 前端状态管理

- Zustand store 仅用于主题（`stores/theme.ts`）
- 会话数据通过 `hooks/useSessions.ts` 的 React hooks 管理（fetch + useState）
- 暗色主题通过 CSS 变量 + `document.documentElement.classList` 切换

## 关键约定

- SQL 查询使用 sql.js（WASM SQLite），非 better-sqlite3（仅用于类型定义）
- Mimo/Codex 的 delete 操作会将内存中的 DB 写回磁盘（`db.export()` + `fs.writeFileSync`）
- Claude 会话 ID 即 JSONL 文件名（不含扩展名）
- Claude 项目目录名编码规则：`E-ObsidianPlugin` → `E:\ObsidianPlugin`（`decodeProjectPath`）
- 消息内容截断到 500 字符用于预览
