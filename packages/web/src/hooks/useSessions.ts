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

export async function resumeSession(tool: string, id: string, dangerouslySkipPermissions = false, admin = false): Promise<void> {
  await fetch(`/api/sessions/${tool}/${id}/resume`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dangerouslySkipPermissions, admin }),
  })
}

export async function searchSessions(q: string): Promise<Session[]> {
  const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
  return res.json()
}

export async function batchDeleteSessions(sessions: Array<{ tool: string; id: string }>): Promise<Array<{ tool: string; id: string; ok: boolean }>> {
  const res = await fetch("/api/sessions/batch/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessions }),
  })
  const data = await res.json()
  return data.results
}

export async function batchResumeSessions(sessions: Array<{ tool: string; id: string }>, dangerouslySkipPermissions = false, admin = false): Promise<Array<{ tool: string; id: string; ok: boolean }>> {
  const res = await fetch("/api/sessions/batch/resume", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessions, dangerouslySkipPermissions, admin }),
  })
  const data = await res.json()
  return data.results
}
