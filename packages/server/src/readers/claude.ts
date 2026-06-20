import path from "node:path"
import fs from "node:fs"
import os from "node:os"
import type { Session, Message } from "@session-manager/shared"

const CLAUDE_DIR = path.join(os.homedir(), ".claude", "projects")

function decodeProjectPath(dirName: string): string {
  // Claude encodes paths by replacing \ and _ with - (lossy).
  // E-ObsidianPlugin -> E:\ObsidianPlugin
  // E--YGTT-Project-Mimo-Session -> E:\YGTT_Project\Mimo_Session (guessed)
  const parts = dirName.split("-").filter(Boolean)
  if (parts.length < 2 || parts[0].length !== 1) {
    return dirName.replace(/-/g, path.sep)
  }

  const drive = parts[0] + ":\\"
  const rest = parts.slice(1)
  const direct = drive + rest.join("\\")
  if (fs.existsSync(direct)) return direct

  // Try underscore combinations (2^(n-1) possibilities, but n is usually small)
  for (let mask = 0; mask < 1 << (rest.length - 1); mask++) {
    let candidate = rest[0]
    for (let i = 1; i < rest.length; i++) {
      candidate += (mask & (1 << (i - 1))) ? "_" : "\\"
      candidate += rest[i]
    }
    const full = drive + candidate
    if (fs.existsSync(full)) return full
  }

  return direct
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
  title?: string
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
              title = record.title || title
            } else if (record.type === "system" && !createdAt && ts) {
              createdAt = ts
            }
          } catch { /* skip malformed lines */ }
        }

        if (!title || title === sessionId) {
          title = preview
            ? preview.slice(0, 50) + (preview.length > 50 ? "..." : "")
            : sessionId.slice(0, 12)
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
          const text = typeof c === "string"
            ? c
            : c.filter((p) => p.type === "text").map((p) => p.text).join("")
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
