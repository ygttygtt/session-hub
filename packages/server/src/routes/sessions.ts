import { Router } from "express"
import { spawn } from "node:child_process"
import fs from "node:fs"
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

router.get("/projects", async (req, res) => {
  const { tool } = req.query
  let sessions = await allSessions()
  if (tool && tool !== "all") sessions = sessions.filter((s) => s.tool === tool)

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
  const { dangerouslySkipPermissions } = req.body
  const sessions = await allSessions()
  const session = sessions.find((s) => s.tool === tool && s.id === id)
  if (!session) { res.status(404).json({ error: "Session not found" }); return }

  const { admin } = req.body
  const cwd = session.projectPath
  let cmd: string
  switch (tool) {
    case "mimo": cmd = "mimocode"; break
    case "claude": cmd = `claude --resume ${id}${dangerouslySkipPermissions ? " --dangerously-skip-permissions" : ""}`; break
    case "codex": cmd = `codex resume ${id}`; break
    default: res.status(400).json({ error: "Unknown tool" }); return
  }

  try {
    if (!fs.existsSync(cwd)) {
      res.status(400).json({ error: `Directory not found: ${cwd}` })
      return
    }

    // Use PowerShell 7 (pwsh) directly — more reliable than wt
    if (admin) {
      spawn("pwsh", ["-NoExit", "-Command", `Set-Location '${cwd}'; ${cmd}`], {
        detached: true,
        stdio: "ignore",
        shell: true,
      }).unref()
    } else {
      spawn("pwsh", ["-NoExit", "-Command", `Set-Location '${cwd}'; ${cmd}`], {
        detached: true,
        stdio: "ignore",
        shell: true,
      }).unref()
    }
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

router.post("/sessions/batch/delete", async (req, res) => {
  const { sessions } = req.body
  if (!Array.isArray(sessions)) { res.status(400).json({ error: "sessions array required" }); return }

  const results = []
  for (const { tool, id } of sessions) {
    let ok = false
    switch (tool) {
      case "mimo": ok = await deleteMimoSession(id); break
      case "claude": ok = deleteClaudeSession(id); break
      case "codex": ok = await deleteCodexSession(id); break
    }
    results.push({ tool, id, ok })
  }
  res.json({ results })
})

router.post("/sessions/batch/resume", async (req, res) => {
  const { sessions, dangerouslySkipPermissions, admin } = req.body
  if (!Array.isArray(sessions)) { res.status(400).json({ error: "sessions array required" }); return }

  const allS = await allSessions()
  const results = []

  for (const { tool, id } of sessions) {
    const session = allS.find((s) => s.tool === tool && s.id === id)
    if (!session) { results.push({ tool, id, ok: false, error: "Not found" }); continue }

    let cmd: string
    switch (tool) {
      case "mimo": cmd = "mimocode"; break
      case "claude": cmd = `claude --resume ${id}${dangerouslySkipPermissions ? " --dangerously-skip-permissions" : ""}`; break
      case "codex": cmd = `codex resume ${id}`; break
      default: results.push({ tool, id, ok: false, error: "Unknown tool" }); continue
    }

    try {
      const cwd = session.projectPath
      if (!fs.existsSync(cwd)) {
        results.push({ tool, id, ok: false, error: `Directory not found: ${cwd}` })
        continue
      }

      spawn("pwsh", ["-NoExit", "-Command", `Set-Location '${cwd}'; ${cmd}`], {
        detached: true,
        stdio: "ignore",
        shell: true,
      }).unref()
      results.push({ tool, id, ok: true, command: cmd, cwd: session.projectPath })
    } catch (err) {
      results.push({ tool, id, ok: false, error: String(err) })
    }
  }
  res.json({ results })
})

router.post("/open-explorer", async (req, res) => {
  const { path } = req.body
  if (!path) { res.status(400).json({ error: "path required" }); return }

  try {
    spawn("explorer", [path], { detached: true, stdio: "ignore", shell: true }).unref()
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: String(err) })
  }
})

export default router
