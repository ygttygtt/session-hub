import initSqlJs, { Database } from "sql.js"
import path from "node:path"
import fs from "node:fs"
import os from "node:os"
import type { Session, Message } from "@session-manager/shared"

const CODEX_DIR = path.join(os.homedir(), ".codex")
const DB_PATH = path.join(CODEX_DIR, "state_5.sqlite")

let dbInstance: Database | null = null

async function getDb(): Promise<Database | null> {
  if (dbInstance) return dbInstance
  if (!fs.existsSync(DB_PATH)) return null
  const SQL = await initSqlJs()
  const buf = fs.readFileSync(DB_PATH)
  dbInstance = new SQL.Database(buf)
  return dbInstance
}

export async function getCodexSessions(): Promise<Session[]> {
  const db = await getDb()
  if (!db) return []

  const result = db.exec(`
    SELECT
      id,
      COALESCE(title, first_user_message, 'Untitled') as title,
      cwd as projectPath,
      created_at_ms as createdAt,
      updated_at_ms as updatedAt,
      first_user_message as preview,
      rollout_path
    FROM threads
    WHERE archived = 0
    ORDER BY updated_at_ms DESC
  `)

  if (!result.length) return []

  return result[0].values.map((row) => {
    const rolloutPath = (row[6] as string) || ""
    let messageCount = 0
    if (rolloutPath && fs.existsSync(rolloutPath)) {
      try {
        const content = fs.readFileSync(rolloutPath, "utf-8")
        for (const line of content.split("\n")) {
          if (!line) continue
          try {
            const record = JSON.parse(line)
            if (record.type === "event_msg" && (record.payload?.type === "user_message" || record.payload?.type === "agent_message")) {
              messageCount++
            }
          } catch { /* skip */ }
        }
      } catch { /* skip */ }
    }

    return {
      id: row[0] as string,
      tool: "codex" as const,
      title: (row[1] as string) || "Untitled",
      projectPath: (row[2] as string) || "",
      createdAt: row[3] as number,
      updatedAt: row[4] as number,
      messageCount,
      preview: ((row[5] as string) || "").slice(0, 120),
    }
  })
}

export async function getCodexMessages(sessionId: string, limit = 20): Promise<Message[]> {
  const db = await getDb()
  if (!db) return []

  const result = db.exec("SELECT rollout_path FROM threads WHERE id = ?", [sessionId])
  if (!result.length || !result[0].values[0]) return []

  const rolloutPath = result[0].values[0][0] as string
  if (!rolloutPath || !fs.existsSync(rolloutPath)) return []

  const messages: Message[] = []
  const content = fs.readFileSync(rolloutPath, "utf-8")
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
}

export async function deleteCodexSession(sessionId: string): Promise<boolean> {
  const db = await getDb()
  if (!db) return false

  const result = db.exec("SELECT rollout_path FROM threads WHERE id = ?", [sessionId])
  if (!result.length || !result[0].values[0]) return false

  const rolloutPath = result[0].values[0][0] as string
  if (rolloutPath && fs.existsSync(rolloutPath)) {
    fs.unlinkSync(rolloutPath)
  }
  db.run("DELETE FROM threads WHERE id = ?", [sessionId])

  // Write back
  const data = db.export()
  fs.writeFileSync(DB_PATH, Buffer.from(data))

  return true
}
