import initSqlJs, { Database } from "sql.js"
import path from "node:path"
import fs from "node:fs"
import os from "node:os"
import type { Session, Message } from "@session-manager/shared"

const MIMO_DIR = path.join(os.homedir(), ".local", "share", "mimocode")
const DB_PATH = path.join(MIMO_DIR, "mimocode.db")

let dbInstance: Database | null = null

async function getDb(): Promise<Database | null> {
  if (dbInstance) return dbInstance
  if (!fs.existsSync(DB_PATH)) return null
  const SQL = await initSqlJs()
  const buf = fs.readFileSync(DB_PATH)
  dbInstance = new SQL.Database(buf)
  return dbInstance
}

export async function getMimoSessions(): Promise<Session[]> {
  const db = await getDb()
  if (!db) return []

  const result = db.exec(`
    SELECT
      s.id,
      s.title,
      s.directory as projectPath,
      s.time_created as createdAt,
      s.time_updated as updatedAt,
      (SELECT COUNT(*) FROM message m WHERE m.session_id = s.id) as messageCount
    FROM session s
    ORDER BY s.time_updated DESC
  `)

  if (!result.length) return []

  return result[0].values.map((row) => ({
    id: row[0] as string,
    tool: "mimo" as const,
    title: row[1] as string,
    projectPath: row[2] as string,
    createdAt: row[3] as number,
    updatedAt: row[4] as number,
    messageCount: row[5] as number,
    preview: "",
  }))
}

export async function getMimoMessages(sessionId: string, limit = 20): Promise<Message[]> {
  const db = await getDb()
  if (!db) return []

  const result = db.exec(`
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
  `, [sessionId, limit])

  if (!result.length) return []

  return result[0].values
    .filter((row) => row[1] && String(row[1]).trim().length > 0)
    .map((row) => ({
      role: row[0] as "user" | "assistant",
      content: String(row[1]).slice(0, 500),
      timestamp: row[2] as number,
    }))
}

export async function deleteMimoSession(sessionId: string): Promise<boolean> {
  const db = await getDb()
  if (!db) return false

  db.run("DELETE FROM part WHERE session_id = ?", [sessionId])
  db.run("DELETE FROM message WHERE session_id = ?", [sessionId])
  db.run("DELETE FROM session WHERE id = ?", [sessionId])

  // Write back to disk
  const data = db.export()
  fs.writeFileSync(DB_PATH, Buffer.from(data))

  // Clean up memory files
  const memDir = path.join(MIMO_DIR, "memory", "sessions", sessionId)
  if (fs.existsSync(memDir)) {
    fs.rmSync(memDir, { recursive: true, force: true })
  }
  return true
}
