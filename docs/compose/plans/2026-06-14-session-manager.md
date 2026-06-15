# Session Manager Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use compose:subagent (recommended) or compose:execute to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a web-based session manager that aggregates conversations from MiMo-Code, Claude Code, and Codex, organized by project directory, with one-click terminal restore and session deletion.

**Architecture:** Monorepo with three packages: `shared` (types), `server` (Express API + readers), `web` (React + Vite frontend). The backend reads SQLite databases and JSONL files from each tool's data directory. Frontend displays sessions in a left-right split layout with tool tabs at the top.

**Tech Stack:** TypeScript, pnpm workspaces, Express, better-sqlite3, React, Vite, Zustand, Tailwind CSS

---

## File Structure

```
session-manager/
├── package.json                    # Monorepo root
├── pnpm-workspace.yaml
├── packages/
│   ├── shared/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       └── types.ts            # Session, Project, Message, ToolType
│   ├── server/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts            # Express app entry
│   │       ├── readers/
│   │       │   ├── mimo.ts         # MiMo-Code SQLite reader
│   │       │   ├── claude.ts       # Claude Code JSONL reader
│   │       │   └── codex.ts        # Codex SQLite reader
│   │       └── routes/
│   │           └── sessions.ts     # REST API routes
│   └── web/
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       ├── index.html
│       ├── tailwind.config.ts
│       ├── postcss.config.js
│       └── src/
│           ├── main.tsx
│           ├── App.tsx
│           ├── index.css
│           ├── stores/
│           │   └── theme.ts        # Zustand theme store
│           ├── hooks/
│           │   └── useSessions.ts  # Data fetching hook
│           └── components/
│               ├── ToolTabs.tsx
│               ├── Sidebar.tsx
│               ├── SessionList.tsx
│               ├── SessionCard.tsx
│               ├── SessionDetail.tsx
│               ├── SearchBar.tsx
│               ├── ThemeToggle.tsx
│               └── ConfirmDialog.tsx
```

---

### Task 1: Monorepo Scaffolding

**Covers:** (scaffolding, no spec section)

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/server/package.json`
- Create: `packages/server/tsconfig.json`
- Create: `packages/web/package.json`
- Create: `packages/web/tsconfig.json`
- Create: `packages/web/vite.config.ts`
- Create: `packages/web/index.html`

- [ ] **Step 1: Create root package.json**

```json
{
  "name": "session-manager",
  "private": true,
  "scripts": {
    "dev": "pnpm --filter @session-manager/server dev & pnpm --filter @session-manager/web dev",
    "build": "pnpm --filter @session-manager/shared build && pnpm --filter @session-manager/server build && pnpm --filter @session-manager/web build",
    "typecheck": "pnpm -r typecheck"
  }
}
```

- [ ] **Step 2: Create pnpm-workspace.yaml**

```yaml
packages:
  - 'packages/*'
```

- [ ] **Step 3: Create shared package**

`packages/shared/package.json`:
```json
{
  "name": "@session-manager/shared",
  "version": "0.1.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.8.0"
  }
}
```

`packages/shared/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "declaration": true,
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Create server package**

`packages/server/package.json`:
```json
{
  "name": "@session-manager/server",
  "version": "0.1.0",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@session-manager/shared": "workspace:*",
    "better-sqlite3": "^11.0.0",
    "cors": "^2.8.5",
    "express": "^5.1.0"
  },
  "devDependencies": {
    "@types/better-sqlite3": "^7.6.0",
    "@types/cors": "^2.8.0",
    "@types/express": "^5.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.8.0"
  }
}
```

`packages/server/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["src"]
}
```

- [ ] **Step 5: Create web package**

`packages/web/package.json`:
```json
{
  "name": "@session-manager/web",
  "version": "0.1.0",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@session-manager/shared": "workspace:*",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zustand": "^5.0.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.0.0",
    "autoprefixer": "^10.0.0",
    "postcss": "^8.0.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.8.0",
    "vite": "^6.0.0"
  }
}
```

`packages/web/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["src"]
}
```

`packages/web/vite.config.ts`:
```ts
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3456",
    },
  },
})
```

`packages/web/index.html`:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Session Manager</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 6: Install dependencies**

Run: `pnpm install` from project root

- [ ] **Step 7: Verify scaffolding**

Run: `pnpm -r typecheck`
Expected: All three packages pass typecheck

- [ ] **Step 8: Commit**

```bash
git init && git add -A && git commit -m "chore: monorepo scaffolding with shared/server/web packages"
```

---

### Task 2: Shared Types

**Covers:** [S3]

**Files:**
- Create: `packages/shared/src/types.ts`
- Create: `packages/shared/src/index.ts`

- [ ] **Step 1: Create types**

`packages/shared/src/types.ts`:
```ts
export type ToolType = "mimo" | "claude" | "codex"

export interface Session {
  id: string
  tool: ToolType
  title: string
  projectPath: string
  createdAt: number
  updatedAt: number
  messageCount: number
  preview: string
}

export interface Project {
  path: string
  name: string
  sessions: Session[]
}

export interface Message {
  role: "user" | "assistant"
  content: string
  timestamp: number
}
```

`packages/shared/src/index.ts`:
```ts
export * from "./types"
```

- [ ] **Step 2: Build shared package**

Run: `pnpm --filter @session-manager/shared build`
Expected: `dist/` created with `.js` and `.d.ts` files

- [ ] **Step 3: Commit**

```bash
git add packages/shared/ && git commit -m "feat: add shared types (Session, Project, Message, ToolType)"
```

---

### Task 3: MiMo Reader

**Covers:** [S5]

**Files:**
- Create: `packages/server/src/readers/mimo.ts`

- [ ] **Step 1: Implement MiMo reader**

`packages/server/src/readers/mimo.ts`:
```ts
import Database from "better-sqlite3"
import path from "node:path"
import fs from "node:fs"
import os from "node:os"
import type { Session, Message } from "@session-manager/shared"

const MIMO_DIR = path.join(os.homedir(), ".local", "share", "mimocode")
const DB_PATH = path.join(MIMO_DIR, "mimocode.db")

function getDb(): Database.Database | null {
  if (!fs.existsSync(DB_PATH)) return null
  return new Database(DB_PATH, { readonly: true })
}

export function getMimoSessions(): Session[] {
  const db = getDb()
  if (!db) return []

  try {
    const rows = db.prepare(`
      SELECT
        s.id,
        s.title,
        s.directory as projectPath,
        s.time_created as createdAt,
        s.time_updated as updatedAt,
        COUNT(m.id) as messageCount
      FROM session s
      LEFT JOIN message m ON m.session_id = s.id
      GROUP BY s.id
      ORDER BY s.time_updated DESC
    `).all() as Array<{
      id: string
      title: string
      projectPath: string
      createdAt: number
      updatedAt: number
      messageCount: number
    }>

    return rows.map((r) => ({
      id: r.id,
      tool: "mimo" as const,
      title: r.title,
      projectPath: r.projectPath,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      messageCount: r.messageCount,
      preview: "",
    }))
  } finally {
    db.close()
  }
}

export function getMimoMessages(sessionId: string, limit = 20): Message[] {
  const db = getDb()
  if (!db) return []

  try {
    const rows = db.prepare(`
      SELECT
        json_extract(m.data, '$.role') as role,
        json_extract(p.data, '$.text') as text,
        m.time_created as timestamp
      FROM message m
      JOIN part p ON p.message_id = m.id
      WHERE m.session_id = ?
        AND json_extract(p.data, '$.type') = 'text'
        AND json_extract(m.data, '$.role') IN ('user', 'assistant')
      ORDER BY m.time_created ASC
      LIMIT ?
    `).all(sessionId, limit) as Array<{
      role: string
      text: string
      timestamp: number
    }>

    return rows
      .filter((r) => r.text && r.text.trim().length > 0)
      .map((r) => ({
        role: r.role as "user" | "assistant",
        content: r.text.slice(0, 500),
        timestamp: r.timestamp,
      }))
  } finally {
    db.close()
  }
}

export function deleteMimoSession(sessionId: string): boolean {
  const db = getDb()
  if (!db) return false

  try {
    db.prepare("DELETE FROM part WHERE session_id = ?").run(sessionId)
    db.prepare("DELETE FROM message WHERE session_id = ?").run(sessionId)
    db.prepare("DELETE FROM session WHERE id = ?").run(sessionId)

    const memDir = path.join(MIMO_DIR, "memory", "sessions", sessionId)
    if (fs.existsSync(memDir)) {
      fs.rmSync(memDir, { recursive: true, force: true })
    }
    return true
  } finally {
    db.close()
  }
}
```

- [ ] **Step 2: Verify typecheck**

Run: `pnpm --filter @session-manager/server typecheck`
Expected: Pass (may have errors from missing route/index files, that's OK)

- [ ] **Step 3: Commit**

```bash
git add packages/server/src/readers/mimo.ts && git commit -m "feat: MiMo-Code session reader"
```

---

### Task 4: Claude Code Reader

**Covers:** [S5]

**Files:**
- Create: `packages/server/src/readers/claude.ts`

- [ ] **Step 1: Implement Claude reader**

`packages/server/src/readers/claude.ts`:
```ts
import path from "node:path"
import fs from "node:fs"
import os from "node:os"
import readline from "node:readline"
import type { Session, Message } from "@session-manager/shared"

const CLAUDE_DIR = path.join(os.homedir(), ".claude", "projects")

function decodeProjectPath(dirName: string): string {
  return dirName.replace(/-/g, path.sep).replace(/^([A-Z])/, "$1:")
}

function encodeProjectPath(p: string): string {
  return p.replace(/:/g, "").replace(/[\\\/]/g, "-")
}

interface ClaudeRecord {
  type: string
  sessionId?: string
  timestamp?: string
  cwd?: string
  message?: {
    role: string
    content: string | Array<{ type: string; text?: string }>
  }
  slug?: string
}

export function getClaudeSessions(): Session[] {
  if (!fs.existsSync(CLAUDE_DIR)) return []

  const sessions: Session[] = []
  const projectDirs = fs.readdirSync(CLAUDE_DIR, { withFileTypes: true })

  for (const dir of projectDirs) {
    if (!dir.isDirectory()) continue

    const projectPath = decodeProjectPath(dir.name)
    const fullPath = path.join(CLAUDE_DIR, dir.name)
    const files = fs.readdirSync(fullPath).filter((f) => f.endsWith(".jsonl"))

    for (const file of files) {
      const sessionId = file.replace(".jsonl", "")
      const filePath = path.join(fullPath, file)

      let title = sessionId
      let createdAt = 0
      let updatedAt = 0
      let messageCount = 0
      let preview = ""

      try {
        const content = fs.readFileSync(filePath, "utf-8")
        const lines = content.split("\n").filter(Boolean)

        for (const line of lines) {
          try {
            const record = JSON.parse(line) as ClaudeRecord
            const ts = record.timestamp ? new Date(record.timestamp).getTime() : 0

            if (record.type === "user" && record.message) {
              messageCount++
              if (!createdAt || ts < createdAt) createdAt = ts
              if (ts > updatedAt) updatedAt = ts
              if (!preview && record.message) {
                const c = record.message.content
                preview = typeof c === "string" ? c.slice(0, 120) : ""
              }
            } else if (record.type === "assistant") {
              messageCount++
              if (ts > updatedAt) updatedAt = ts
            } else if (record.type === "custom-title") {
              title = (record as Record<string, unknown>).title as string || title
            } else if (record.type === "system" && !createdAt && ts) {
              createdAt = ts
            }
          } catch { /* skip malformed lines */ }
        }

        if (!title || title === sessionId) {
          title = preview ? preview.slice(0, 50) + (preview.length > 50 ? "..." : "") : sessionId.slice(0, 12)
        }
      } catch { /* skip unreadable files */ }

      sessions.push({
        id: sessionId,
        tool: "claude",
        title,
        projectPath,
        createdAt: createdAt || fs.statSync(filePath).birthtimeMs,
        updatedAt: updatedAt || fs.statSync(filePath).mtimeMs,
        messageCount,
        preview,
      })
    }
  }

  return sessions.sort((a, b) => b.updatedAt - a.updatedAt)
}

export function getClaudeMessages(sessionId: string, limit = 20): Message[] {
  if (!fs.existsSync(CLAUDE_DIR)) return []

  const projectDirs = fs.readdirSync(CLAUDE_DIR, { withFileTypes: true })
  for (const dir of projectDirs) {
    if (!dir.isDirectory()) continue
    const filePath = path.join(CLAUDE_DIR, dir.name, `${sessionId}.jsonl`)
    if (!fs.existsSync(filePath)) continue

    const messages: Message[] = []
    const content = fs.readFileSync(filePath, "utf-8")
    const lines = content.split("\n").filter(Boolean)

    for (const line of lines) {
      if (messages.length >= limit) break
      try {
        const record = JSON.parse(line) as ClaudeRecord
        if ((record.type === "user" || record.type === "assistant") && record.message) {
          const c = record.message.content
          const text = typeof c === "string" ? c : c.filter((p) => p.type === "text").map((p) => p.text).join("")
          if (text.trim()) {
            messages.push({
              role: record.message.role as "user" | "assistant",
              content: text.slice(0, 500),
              timestamp: record.timestamp ? new Date(record.timestamp).getTime() : 0,
            })
          }
        }
      } catch { /* skip */ }
    }
    return messages
  }
  return []
}

export function deleteClaudeSession(sessionId: string): boolean {
  if (!fs.existsSync(CLAUDE_DIR)) return false

  const projectDirs = fs.readdirSync(CLAUDE_DIR, { withFileTypes: true })
  for (const dir of projectDirs) {
    if (!dir.isDirectory()) continue
    const filePath = path.join(CLAUDE_DIR, dir.name, `${sessionId}.jsonl`)
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
      const sessionDir = path.join(CLAUDE_DIR, dir.name, sessionId)
      if (fs.existsSync(sessionDir)) {
        fs.rmSync(sessionDir, { recursive: true, force: true })
      }
      return true
    }
  }
  return false
}
```

- [ ] **Step 2: Commit**

```bash
git add packages/server/src/readers/claude.ts && git commit -m "feat: Claude Code session reader"
```

---

### Task 5: Codex Reader

**Covers:** [S5]

**Files:**
- Create: `packages/server/src/readers/codex.ts`

- [ ] **Step 1: Implement Codex reader**

`packages/server/src/readers/codex.ts`:
```ts
import Database from "better-sqlite3"
import path from "node:path"
import fs from "node:fs"
import os from "node:os"
import type { Session, Message } from "@session-manager/shared"

const CODEX_DIR = path.join(os.homedir(), ".codex")
const DB_PATH = path.join(CODEX_DIR, "state_5.sqlite")

function getDb(): Database.Database | null {
  if (!fs.existsSync(DB_PATH)) return null
  return new Database(DB_PATH, { readonly: true })
}

export function getCodexSessions(): Session[] {
  const db = getDb()
  if (!db) return []

  try {
    const rows = db.prepare(`
      SELECT
        id,
        COALESCE(title, first_user_message, 'Untitled') as title,
        cwd as projectPath,
        created_at_ms as createdAt,
        updated_at_ms as updatedAt,
        COALESCE(tokens_used, 0) as tokensUsed,
        first_user_message as preview
      FROM threads
      WHERE archived = 0
      ORDER BY updated_at_ms DESC
    `).all() as Array<{
      id: string
      title: string
      projectPath: string
      createdAt: number
      updatedAt: number
      tokensUsed: number
      preview: string | null
    }>

    return rows.map((r) => ({
      id: r.id,
      tool: "codex" as const,
      title: r.title || "Untitled",
      projectPath: r.projectPath || "",
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      messageCount: 0,
      preview: (r.preview || "").slice(0, 120),
    }))
  } finally {
    db.close()
  }
}

export function getCodexMessages(sessionId: string, limit = 20): Message[] {
  const db = getDb()
  if (!db) return []

  try {
    const row = db.prepare("SELECT rollout_path FROM threads WHERE id = ?").get(sessionId) as
      | { rollout_path: string }
      | undefined
    if (!row || !row.rollout_path || !fs.existsSync(row.rollout_path)) return []

    const messages: Message[] = []
    const content = fs.readFileSync(row.rollout_path, "utf-8")
    const lines = content.split("\n").filter(Boolean)

    for (const line of lines) {
      if (messages.length >= limit) break
      try {
        const record = JSON.parse(line)
        if (record.type === "event_msg") {
          const payload = record.payload
          if (payload.type === "user_message" && payload.message) {
            messages.push({
              role: "user",
              content: (payload.message || "").slice(0, 500),
              timestamp: record.timestamp ? new Date(record.timestamp).getTime() : 0,
            })
          } else if (payload.type === "agent_message" && payload.message) {
            messages.push({
              role: "assistant",
              content: (payload.message || "").slice(0, 500),
              timestamp: record.timestamp ? new Date(record.timestamp).getTime() : 0,
            })
          }
        }
      } catch { /* skip */ }
    }
    return messages
  } finally {
    db.close()
  }
}

export function deleteCodexSession(sessionId: string): boolean {
  const db = getDb()
  if (!db) return false

  try {
    const row = db.prepare("SELECT rollout_path FROM threads WHERE id = ?").get(sessionId) as
      | { rollout_path: string }
      | undefined
    if (!row) return false

    if (row.rollout_path && fs.existsSync(row.rollout_path)) {
      fs.unlinkSync(row.rollout_path)
    }
    db.prepare("DELETE FROM threads WHERE id = ?").run(sessionId)
    return true
  } finally {
    db.close()
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add packages/server/src/readers/codex.ts && git commit -m "feat: Codex session reader"
```

---

### Task 6: Express Server + API Routes

**Covers:** [S4]

**Files:**
- Create: `packages/server/src/routes/sessions.ts`
- Create: `packages/server/src/index.ts`

- [ ] **Step 1: Create API routes**

`packages/server/src/routes/sessions.ts`:
```ts
import { Router } from "express"
import { spawn } from "node:child_process"
import type { Session } from "@session-manager/shared"
import { getMimoSessions, getMimoMessages, deleteMimoSession } from "../readers/mimo"
import { getClaudeSessions, getClaudeMessages, deleteClaudeSession } from "../readers/claude"
import { getCodexSessions, getCodexMessages, deleteCodexSession } from "../readers/codex"

const router = Router()

function allSessions(): Session[] {
  return [...getMimoSessions(), ...getClaudeSessions(), ...getCodexSessions()]
}

router.get("/projects", (_req, res) => {
  const sessions = allSessions()
  const grouped = new Map<string, Session[]>()
  for (const s of sessions) {
    const list = grouped.get(s.projectPath) || []
    list.push(s)
    grouped.set(s.projectPath, list)
  }
  const projects = Array.from(grouped.entries())
    .map(([p, s]) => ({
      path: p,
      name: p.split(/[\\/]/).pop() || p,
      sessions: s.sort((a, b) => b.updatedAt - a.updatedAt),
    }))
    .sort((a, b) => {
      const maxA = Math.max(...a.sessions.map((s) => s.updatedAt))
      const maxB = Math.max(...b.sessions.map((s) => s.updatedAt))
      return maxB - maxA
    })
  res.json(projects)
})

router.get("/sessions", (req, res) => {
  const { project, tool } = req.query
  let sessions = allSessions()
  if (project) sessions = sessions.filter((s) => s.projectPath === project)
  if (tool) sessions = sessions.filter((s) => s.tool === tool)
  res.json(sessions)
})

router.get("/sessions/:tool/:id/messages", (req, res) => {
  const { tool, id } = req.params
  const limit = Number(req.query.limit) || 20
  let messages
  switch (tool) {
    case "mimo": messages = getMimoMessages(id, limit); break
    case "claude": messages = getClaudeMessages(id, limit); break
    case "codex": messages = getCodexMessages(id, limit); break
    default: res.status(400).json({ error: "Unknown tool" }); return
  }
  res.json(messages)
})

router.delete("/sessions/:tool/:id", (req, res) => {
  const { tool, id } = req.params
  let ok = false
  switch (tool) {
    case "mimo": ok = deleteMimoSession(id); break
    case "claude": ok = deleteClaudeSession(id); break
    case "codex": ok = deleteCodexSession(id); break
    default: res.status(400).json({ error: "Unknown tool" }); return
  }
  res.json({ ok })
})

router.post("/sessions/:tool/:id/resume", (req, res) => {
  const { tool, id } = req.params
  const sessions = allSessions()
  const session = sessions.find((s) => s.tool === tool && s.id === id)
  if (!session) { res.status(404).json({ error: "Session not found" }); return }

  const cwd = session.projectPath
  let cmd: string
  switch (tool) {
    case "mimo": cmd = "mimocode"; break
    case "claude": cmd = `claude --resume ${id}`; break
    case "codex": cmd = `codex resume ${id}`; break
    default: res.status(400).json({ error: "Unknown tool" }); return
  }

  try {
    spawn("pwsh.exe", ["-NoExit", "-Command", cmd], {
      cwd,
      detached: true,
      stdio: "ignore",
      shell: true,
    }).unref()
    res.json({ ok: true, command: cmd, cwd })
  } catch (err) {
    res.status(500).json({ error: String(err) })
  }
})

router.get("/search", (req, res) => {
  const q = ((req.query.q as string) || "").toLowerCase()
  if (!q) { res.json([]); return }
  const sessions = allSessions().filter(
    (s) =>
      s.title.toLowerCase().includes(q) ||
      s.projectPath.toLowerCase().includes(q) ||
      s.preview.toLowerCase().includes(q)
  )
  res.json(sessions)
})

export default router
```

- [ ] **Step 2: Create Express entry point**

`packages/server/src/index.ts`:
```ts
import express from "express"
import cors from "cors"
import sessionsRouter from "./routes/sessions"

const app = express()
app.use(cors())
app.use(express.json())
app.use("/api", sessionsRouter)

const PORT = Number(process.env.PORT) || 3456
app.listen(PORT, () => {
  console.log(`Session Manager API running on http://localhost:${PORT}`)
})
```

- [ ] **Step 3: Verify server starts**

Run: `pnpm --filter @session-manager/server dev`
Expected: "Session Manager API running on http://localhost:3456"
Then test: `curl http://localhost:3456/api/projects`
Expected: JSON array of projects

- [ ] **Step 4: Commit**

```bash
git add packages/server/ && git commit -m "feat: Express API server with session routes"
```

---

### Task 7: Tailwind CSS + Theme Setup

**Covers:** [S7]

**Files:**
- Create: `packages/web/tailwind.config.ts`
- Create: `packages/web/postcss.config.js`
- Create: `packages/web/src/index.css`
- Create: `packages/web/src/stores/theme.ts`

- [ ] **Step 1: Create Tailwind config**

`packages/web/tailwind.config.ts`:
```ts
import type { Config } from "tailwindcss"

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {},
  },
  plugins: [],
} satisfies Config
```

`packages/web/postcss.config.js`:
```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

- [ ] **Step 2: Create global CSS**

`packages/web/src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f5;
  --bg-sidebar: #fafafa;
  --text-primary: #111111;
  --text-secondary: #666666;
  --border: #e5e5e5;
  --accent: #2563eb;
  --accent-hover: #1d4ed8;
  --danger: #dc2626;
  --danger-hover: #b91c1c;
  --tag-mimo: #7c3aed;
  --tag-cla: #ea580c;
  --tag-codex: #0891b2;
}

.dark {
  --bg-primary: #0a0a0a;
  --bg-secondary: #171717;
  --bg-sidebar: #111111;
  --text-primary: #e5e5e5;
  --text-secondary: #a3a3a3;
  --border: #262626;
  --accent: #3b82f6;
  --accent-hover: #60a5fa;
  --danger: #ef4444;
  --danger-hover: #f87171;
  --tag-mimo: #a78bfa;
  --tag-codex: #22d3ee;
  --tag-cla: #fb923c;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
}
```

- [ ] **Step 3: Create theme store**

`packages/web/src/stores/theme.ts`:
```ts
import { create } from "zustand"

interface ThemeStore {
  dark: boolean
  toggle: () => void
}

const saved = typeof localStorage !== "undefined" && localStorage.getItem("theme") === "dark"
const prefersDark = typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches

export const useThemeStore = create<ThemeStore>((set) => ({
  dark: saved || (!localStorage.getItem("theme") && prefersDark),
  toggle: () =>
    set((state) => {
      const next = !state.dark
      document.documentElement.classList.toggle("dark", next)
      localStorage.setItem("theme", next ? "dark" : "light")
      return { dark: next }
    }),
}))

if (saved || (!localStorage.getItem("theme") && prefersDark)) {
  document.documentElement.classList.add("dark")
}
```

- [ ] **Step 4: Commit**

```bash
git add packages/web/tailwind.config.ts packages/web/postcss.config.js packages/web/src/index.css packages/web/src/stores/theme.ts && git commit -m "feat: Tailwind CSS + light/dark theme system"
```

---

### Task 8: React Frontend Components

**Covers:** [S7]

**Files:**
- Create: `packages/web/src/hooks/useSessions.ts`
- Create: `packages/web/src/components/ToolTabs.tsx`
- Create: `packages/web/src/components/ThemeToggle.tsx`
- Create: `packages/web/src/components/Sidebar.tsx`
- Create: `packages/web/src/components/SessionCard.tsx`
- Create: `packages/web/src/components/SessionList.tsx`
- Create: `packages/web/src/components/SessionDetail.tsx`
- Create: `packages/web/src/components/SearchBar.tsx`
- Create: `packages/web/src/components/ConfirmDialog.tsx`
- Create: `packages/web/src/App.tsx`
- Create: `packages/web/src/main.tsx`

- [ ] **Step 1: Create data fetching hook**

`packages/web/src/hooks/useSessions.ts`:
```ts
import { useState, useEffect, useCallback } from "react"
import type { Project, Session, Message, ToolType } from "@session-manager/shared"

export function useSessions(tool?: ToolType | "all") {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    const url = tool && tool !== "all" ? `/api/projects?tool=${tool}` : "/api/projects"
    const res = await fetch(url)
    const data = await res.json()
    setProjects(data)
    setLoading(false)
  }, [tool])

  useEffect(() => { fetchProjects() }, [fetchProjects])

  return { projects, loading, refresh: fetchProjects }
}

export function useMessages(tool: string, id: string | null) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!id) { setMessages([]); return }
    setLoading(true)
    fetch(`/api/sessions/${tool}/${id}/messages?limit=30`)
      .then((r) => r.json())
      .then((data) => { setMessages(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [tool, id])

  return { messages, loading }
}

export async function deleteSession(tool: string, id: string): Promise<boolean> {
  const res = await fetch(`/api/sessions/${tool}/${id}`, { method: "DELETE" })
  const data = await res.json()
  return data.ok
}

export async function resumeSession(tool: string, id: string): Promise<void> {
  await fetch(`/api/sessions/${tool}/${id}/resume`, { method: "POST" })
}

export async function searchSessions(q: string): Promise<Session[]> {
  const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
  return res.json()
}
```

- [ ] **Step 2: Create ToolTabs**

`packages/web/src/components/ToolTabs.tsx`:
```tsx
import type { ToolType } from "@session-manager/shared"

const tabs: Array<{ key: ToolType | "all"; label: string }> = [
  { key: "all", label: "All" },
  { key: "mimo", label: "MiMo-Code" },
  { key: "claude", label: "Claude Code" },
  { key: "codex", label: "Codex" },
]

interface Props {
  active: ToolType | "all"
  onChange: (tool: ToolType | "all") => void
}

export function ToolTabs({ active, onChange }: Props) {
  return (
    <div className="flex gap-1 border-b px-4 py-2" style={{ borderColor: "var(--border)", background: "var(--bg-sidebar)" }}>
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className="px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
          style={{
            background: active === t.key ? "var(--accent)" : "transparent",
            color: active === t.key ? "#fff" : "var(--text-secondary)",
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Create ThemeToggle**

`packages/web/src/components/ThemeToggle.tsx`:
```tsx
import { useThemeStore } from "../stores/theme"

export function ThemeToggle() {
  const { dark, toggle } = useThemeStore()
  return (
    <button onClick={toggle} className="p-2 rounded-md text-lg" style={{ color: "var(--text-secondary)" }}>
      {dark ? "☀️" : "🌙"}
    </button>
  )
}
```

- [ ] **Step 4: Create SearchBar**

`packages/web/src/components/SearchBar.tsx`:
```tsx
import { useState, useCallback } from "react"

interface Props {
  onSearch: (q: string) => void
}

export function SearchBar({ onSearch }: Props) {
  const [value, setValue] = useState("")

  const handleKey = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") onSearch(value)
      if (e.key === "Escape") { setValue(""); onSearch("") }
    },
    [value, onSearch]
  )

  return (
    <input
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKey}
      placeholder="Search sessions..."
      className="px-3 py-1.5 rounded-md text-sm outline-none w-48"
      style={{ background: "var(--bg-secondary)", color: "var(--text-primary)", border: "1px solid var(--border)" }}
    />
  )
}
```

- [ ] **Step 5: Create ConfirmDialog**

`packages/web/src/components/ConfirmDialog.tsx`:
```tsx
interface Props {
  message: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ message, onConfirm, onCancel }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.5)" }}>
      <div className="rounded-lg p-6 max-w-sm w-full shadow-xl" style={{ background: "var(--bg-primary)", border: "1px solid var(--border)" }}>
        <p className="text-sm mb-4" style={{ color: "var(--text-primary)" }}>{message}</p>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="px-3 py-1.5 rounded-md text-sm" style={{ color: "var(--text-secondary)" }}>
            Cancel
          </button>
          <button onClick={onConfirm} className="px-3 py-1.5 rounded-md text-sm text-white" style={{ background: "var(--danger)" }}>
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Create SessionCard**

`packages/web/src/components/SessionCard.tsx`:
```tsx
import type { Session } from "@session-manager/shared"

const toolColors: Record<string, string> = {
  mimo: "var(--tag-mimo)",
  claude: "var(--tag-cla)",
  codex: "var(--tag-codex)",
}

const toolLabels: Record<string, string> = {
  mimo: "MiMo",
  claude: "Claude",
  codex: "Codex",
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts
  const min = Math.floor(diff / 60000)
  if (min < 1) return "just now"
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  const d = Math.floor(hr / 24)
  if (d < 7) return `${d}d ago`
  return `${Math.floor(d / 7)}w ago`
}

interface Props {
  session: Session
  selected: boolean
  onSelect: () => void
  onResume: () => void
  onDelete: () => void
}

export function SessionCard({ session, selected, onSelect, onResume, onDelete }: Props) {
  return (
    <div
      onClick={onSelect}
      className="px-3 py-2.5 cursor-pointer rounded-md transition-colors"
      style={{
        background: selected ? "var(--bg-secondary)" : "transparent",
        borderLeft: selected ? "2px solid var(--accent)" : "2px solid transparent",
      }}
    >
      <div className="flex items-center gap-2 mb-1">
        <span
          className="text-xs px-1.5 py-0.5 rounded font-medium"
          style={{ background: toolColors[session.tool], color: "#fff" }}
        >
          {toolLabels[session.tool]}
        </span>
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
          {timeAgo(session.updatedAt)}
        </span>
      </div>
      <div className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
        {session.title}
      </div>
      <div className="flex items-center justify-between mt-1">
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
          {session.messageCount} msgs
        </span>
        <div className="flex gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); onResume() }}
            className="text-xs px-2 py-0.5 rounded"
            style={{ background: "var(--accent)", color: "#fff" }}
            title="Restore in terminal"
          >
            ▶
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete() }}
            className="text-xs px-2 py-0.5 rounded"
            style={{ background: "var(--danger)", color: "#fff" }}
            title="Delete session"
          >
            🗑
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 7: Create SessionList**

`packages/web/src/components/SessionList.tsx`:
```tsx
import type { Project, Session } from "@session-manager/shared"
import { SessionCard } from "./SessionCard"

interface Props {
  projects: Project[]
  selectedId: string | null
  onSelect: (session: Session) => void
  onResume: (session: Session) => void
  onDelete: (session: Session) => void
}

export function SessionList({ projects, selectedId, onSelect, onResume, onDelete }: Props) {
  if (projects.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-sm" style={{ color: "var(--text-secondary)" }}>
        No sessions found
      </div>
    )
  }

  return (
    <div className="overflow-y-auto h-full p-2">
      {projects.map((project) => (
        <div key={project.path} className="mb-4">
          <div className="px-3 py-1 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
            📁 {project.name}
            <span className="ml-2 font-normal">({project.sessions.length})</span>
          </div>
          <div className="mt-1 space-y-0.5">
            {project.sessions.map((s) => (
              <SessionCard
                key={`${s.tool}-${s.id}`}
                session={s}
                selected={selectedId === `${s.tool}-${s.id}`}
                onSelect={() => onSelect(s)}
                onResume={() => onResume(s)}
                onDelete={() => onDelete(s)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 8: Create SessionDetail**

`packages/web/src/components/SessionDetail.tsx`:
```tsx
import type { Session } from "@session-manager/shared"
import { useMessages, resumeSession, deleteSession } from "../hooks/useSessions"

interface Props {
  session: Session | null
  onDelete: () => void
  onResume: () => void
}

export function SessionDetail({ session, onDelete, onResume }: Props) {
  const { messages, loading } = useMessages(session?.tool || "", session?.id || null)

  if (!session) {
    return (
      <div className="flex items-center justify-center h-full text-sm" style={{ color: "var(--text-secondary)" }}>
        Select a session to view details
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b" style={{ borderColor: "var(--border)" }}>
        <h2 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>{session.title}</h2>
        <div className="flex gap-4 mt-2 text-xs" style={{ color: "var(--text-secondary)" }}>
          <span>Tool: {session.tool}</span>
          <span>Created: {new Date(session.createdAt).toLocaleString()}</span>
          <span>Updated: {new Date(session.updatedAt).toLocaleString()}</span>
          <span>Messages: {session.messageCount}</span>
        </div>
        <div className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
          Path: {session.projectPath}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="text-sm" style={{ color: "var(--text-secondary)" }}>Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-sm" style={{ color: "var(--text-secondary)" }}>No messages to preview</div>
        ) : (
          messages.map((msg, i) => (
            <div
              key={i}
              className="rounded-lg p-3 text-sm"
              style={{
                background: msg.role === "user" ? "var(--accent)" : "var(--bg-secondary)",
                color: msg.role === "user" ? "#fff" : "var(--text-primary)",
              }}
            >
              <div className="text-xs font-medium mb-1 opacity-70">
                {msg.role === "user" ? "You" : "Assistant"}
              </div>
              <div className="whitespace-pre-wrap break-words">{msg.content}</div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t flex gap-2" style={{ borderColor: "var(--border)" }}>
        <button
          onClick={onResume}
          className="px-4 py-2 rounded-md text-sm font-medium text-white"
          style={{ background: "var(--accent)" }}
        >
          ▶ Restore in Terminal
        </button>
        <button
          onClick={onDelete}
          className="px-4 py-2 rounded-md text-sm font-medium text-white"
          style={{ background: "var(--danger)" }}
        >
          🗑 Delete
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 9: Create Sidebar**

`packages/web/src/components/Sidebar.tsx`:
```tsx
import type { Project, Session } from "@session-manager/shared"
import { SessionList } from "./SessionList"

interface Props {
  projects: Project[]
  selectedId: string | null
  onSelect: (session: Session) => void
  onResume: (session: Session) => void
  onDelete: (session: Session) => void
}

export function Sidebar({ projects, selectedId, onSelect, onResume, onDelete }: Props) {
  const total = projects.reduce((sum, p) => sum + p.sessions.length, 0)

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--bg-sidebar)", borderRight: "1px solid var(--border)" }}>
      <div className="p-3 border-b text-xs font-medium" style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}>
        {total} sessions
      </div>
      <SessionList
        projects={projects}
        selectedId={selectedId}
        onSelect={onSelect}
        onResume={onResume}
        onDelete={onDelete}
      />
    </div>
  )
}
```

- [ ] **Step 10: Create App**

`packages/web/src/App.tsx`:
```tsx
import { useState, useCallback } from "react"
import type { Session, ToolType } from "@session-manager/shared"
import { useSessions, deleteSession, resumeSession } from "./hooks/useSessions"
import { ToolTabs } from "./components/ToolTabs"
import { ThemeToggle } from "./components/ThemeToggle"
import { SearchBar } from "./components/SearchBar"
import { Sidebar } from "./components/Sidebar"
import { SessionDetail } from "./components/SessionDetail"
import { ConfirmDialog } from "./components/ConfirmDialog"

export function App() {
  const [tool, setTool] = useState<ToolType | "all">("all")
  const [selected, setSelected] = useState<Session | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Session | null>(null)
  const [searchQ, setSearchQ] = useState("")

  const { projects, refresh } = useSessions(tool)

  const filteredProjects = searchQ
    ? projects
        .map((p) => ({
          ...p,
          sessions: p.sessions.filter(
            (s) =>
              s.title.toLowerCase().includes(searchQ.toLowerCase()) ||
              s.preview.toLowerCase().includes(searchQ.toLowerCase())
          ),
        }))
        .filter((p) => p.sessions.length > 0)
    : projects

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return
    await deleteSession(deleteTarget.tool, deleteTarget.id)
    if (selected?.id === deleteTarget.id) setSelected(null)
    setDeleteTarget(null)
    refresh()
  }, [deleteTarget, selected, refresh])

  const handleResume = useCallback(async (session: Session) => {
    await resumeSession(session.tool, session.id)
  }, [])

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between px-4 py-2 border-b" style={{ borderColor: "var(--border)", background: "var(--bg-sidebar)" }}>
        <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Session Manager</span>
        <div className="flex items-center gap-2">
          <SearchBar onSearch={setSearchQ} />
          <ThemeToggle />
        </div>
      </div>
      <ToolTabs active={tool} onChange={(t) => { setTool(t); setSelected(null) }} />
      <div className="flex flex-1 overflow-hidden">
        <div className="w-80 shrink-0">
          <Sidebar
            projects={filteredProjects}
            selectedId={selected ? `${selected.tool}-${selected.id}` : null}
            onSelect={setSelected}
            onResume={handleResume}
            onDelete={(s) => setDeleteTarget(s)}
          />
        </div>
        <div className="flex-1">
          <SessionDetail
            session={selected}
            onResume={() => selected && handleResume(selected)}
            onDelete={() => selected && setDeleteTarget(selected)}
          />
        </div>
      </div>
      {deleteTarget && (
        <ConfirmDialog
          message={`Delete session "${deleteTarget.title}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
```

- [ ] **Step 11: Create main entry**

`packages/web/src/main.tsx`:
```tsx
import { createRoot } from "react-dom/client"
import { App } from "./App"
import "./index.css"

createRoot(document.getElementById("root")!).render(<App />)
```

- [ ] **Step 12: Commit**

```bash
git add packages/web/src/ && git commit -m "feat: React frontend with sidebar, session list, detail view, and theme toggle"
```

---

### Task 9: Integration Test + Polish

**Covers:** [S1, S4, S6, S7]

**Files:**
- Modify: `packages/web/index.html` (add favicon, title)

- [ ] **Step 1: Start both servers**

Terminal 1: `pnpm --filter @session-manager/server dev`
Terminal 2: `pnpm --filter @session-manager/web dev`
Expected: Server on :3456, Web on :5173

- [ ] **Step 2: Verify API returns data**

Run: `curl http://localhost:3456/api/projects`
Expected: JSON array with real session data from your local tools

- [ ] **Step 3: Open browser**

Navigate to `http://localhost:5173`
Expected: UI renders with real sessions, grouped by project

- [ ] **Step 4: Test tool tabs**

Click each tab (All, MiMo, Claude, Codex)
Expected: Session list filters correctly

- [ ] **Step 5: Test session selection**

Click a session in the sidebar
Expected: Right panel shows conversation preview

- [ ] **Step 6: Test theme toggle**

Click the moon/sun icon
Expected: Theme switches between light and dark

- [ ] **Step 7: Test search**

Type a search term and press Enter
Expected: Sessions filtered by title/preview

- [ ] **Step 8: Test delete (with confirmation)**

Click delete on a session
Expected: Confirmation dialog appears, confirm deletes the session

- [ ] **Step 9: Test restore**

Click "Restore in Terminal"
Expected: New pwsh window opens with the correct CLI command

- [ ] **Step 10: Final commit**

```bash
git add -A && git commit -m "feat: session manager v1 complete"
```
