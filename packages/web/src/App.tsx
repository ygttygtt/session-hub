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
