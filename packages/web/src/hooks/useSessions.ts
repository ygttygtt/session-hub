import { useState, useEffect, useCallback } from "react"
import type { Project, Session, Message, ToolType } from "@session-manager/shared"

export function useSessions(tool?: ToolType | "all") {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const url = tool && tool !== "all" ? `/api/projects?tool=${tool}` : "/api/projects"
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      setProjects(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "读取会话失败")
      // Keep previous data on error
    } finally {
      setLoading(false)
    }
  }, [tool])

  useEffect(() => { fetchProjects() }, [fetchProjects])

  return { projects, loading, error, refresh: fetchProjects }
}

export function useMessages(tool: string, id: string | null) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!id) { setMessages([]); return }
    const controller = new AbortController()
    setLoading(true)
    fetch(`/api/sessions/${tool}/${id}/messages?limit=30`, { signal: controller.signal })
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then((data) => { setMessages(data); setLoading(false) })
      .catch((err) => { if (err.name !== "AbortError") setLoading(false) })
    return () => controller.abort()
  }, [tool, id])

  return { messages, loading }
}

export async function deleteSession(tool: string, id: string): Promise<boolean> {
  const res = await fetch(`/api/sessions/${tool}/${id}`, { method: "DELETE" })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  return data.ok
}

export async function resumeSession(tool: string, id: string, dangerouslySkipPermissions = false, admin = false): Promise<void> {
  const res = await fetch(`/api/sessions/${tool}/${id}/resume`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dangerouslySkipPermissions, admin }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
}

export async function searchSessions(q: string): Promise<Session[]> {
  const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export async function batchDeleteSessions(sessions: Array<{ tool: string; id: string }>): Promise<Array<{ tool: string; id: string; ok: boolean }>> {
  const res = await fetch("/api/sessions/batch/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessions }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  return data.results
}

export async function batchResumeSessions(sessions: Array<{ tool: string; id: string }>, dangerouslySkipPermissions = false, admin = false): Promise<Array<{ tool: string; id: string; ok: boolean }>> {
  const res = await fetch("/api/sessions/batch/resume", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessions, dangerouslySkipPermissions, admin }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  return data.results
}
