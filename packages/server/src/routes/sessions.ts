import { Router } from "express"
import { spawn } from "node:child_process"
import type { Session } from "@session-manager/shared"
import { getMimoSessions, getMimoMessages, deleteMimoSession } from "../readers/mimo"
import { getClaudeSessions, getClaudeMessages, deleteClaudeSession } from "../readers/claude"
import { getCodexSessions, getCodexMessages, deleteCodexSession } from "../readers/codex"

const router = Router()

async function allSessions(): Promise<Session[]> {
  const [mimo, claude, codex] = await Promise.all([
    getMimoSessions(),
    Promise.resolve(getClaudeSessions()),
    getCodexSessions(),
  ])
  return [...mimo, ...claude, ...codex]
}

router.get("/projects", async (_req, res) => {
  const sessions = await allSessions()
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

router.get("/sessions", async (req, res) => {
  const { project, tool } = req.query
  let sessions = await allSessions()
  if (project) sessions = sessions.filter((s) => s.projectPath === project)
  if (tool) sessions = sessions.filter((s) => s.tool === tool)
  res.json(sessions)
})

router.get("/sessions/:tool/:id/messages", async (req, res) => {
  const { tool, id } = req.params
  const limit = Number(req.query.limit) || 20
  let messages
  switch (tool) {
    case "mimo": messages = await getMimoMessages(id, limit); break
    case "claude": messages = getClaudeMessages(id, limit); break
    case "codex": messages = await getCodexMessages(id, limit); break
    default: res.status(400).json({ error: "Unknown tool" }); return
  }
  res.json(messages)
})

router.delete("/sessions/:tool/:id", async (req, res) => {
  const { tool, id } = req.params
  let ok = false
  switch (tool) {
    case "mimo": ok = await deleteMimoSession(id); break
    case "claude": ok = deleteClaudeSession(id); break
    case "codex": ok = await deleteCodexSession(id); break
    default: res.status(400).json({ error: "Unknown tool" }); return
  }
  res.json({ ok })
})

router.post("/sessions/:tool/:id/resume", async (req, res) => {
  const { tool, id } = req.params
  const sessions = await allSessions()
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

router.get("/search", async (req, res) => {
  const q = ((req.query.q as string) || "").toLowerCase()
  if (!q) { res.json([]); return }
  const sessions = await allSessions()
  const filtered = sessions.filter(
    (s) =>
      s.title.toLowerCase().includes(q) ||
      s.projectPath.toLowerCase().includes(q) ||
      s.preview.toLowerCase().includes(q)
  )
  res.json(filtered)
})

export default router
