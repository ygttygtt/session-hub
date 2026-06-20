import { useState, useCallback } from "react"
import type { Session, ToolType } from "@session-manager/shared"
import { useSessions, deleteSession, resumeSession, batchDeleteSessions, batchResumeSessions } from "./hooks/useSessions"
import { useThemeStore } from "./stores/theme"
import { Sidebar } from "./components/Sidebar"
import { SessionDetail } from "./components/SessionDetail"
import { ConfirmDialog } from "./components/ConfirmDialog"
import { Island } from "./components/Island"

export function App() {
  const [tool, setTool] = useState<ToolType | "all">("all")
  const [selected, setSelected] = useState<Session | null>(null)
  const [selectedSessions, setSelectedSessions] = useState<Session[]>([])
  const [deleteTarget, setDeleteTarget] = useState<Session | null>(null)
  const [searchQ, setSearchQ] = useState("")
  const [skipPermissions, setSkipPermissions] = useState(false)
  const [adminMode, setAdminMode] = useState(false)
  const { dark, toggle } = useThemeStore()

  const { projects, refresh } = useSessions(tool)

  const filteredProjects = searchQ
    ? projects.map((p) => ({ ...p, sessions: p.sessions.filter((s) => s.title.toLowerCase().includes(searchQ.toLowerCase()) || s.preview.toLowerCase().includes(searchQ.toLowerCase())) })).filter((p) => p.sessions.length > 0)
    : projects

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return
    if (selectedSessions.length > 1) {
      await batchDeleteSessions(selectedSessions.map((s) => ({ tool: s.tool, id: s.id })))
      setSelectedSessions([])
    } else {
      await deleteSession(deleteTarget.tool, deleteTarget.id)
      if (selected?.id === deleteTarget.id) setSelected(null)
    }
    setDeleteTarget(null)
    refresh()
  }, [deleteTarget, selected, selectedSessions, refresh])

  const handleResume = useCallback(async (session: Session) => {
    await resumeSession(session.tool, session.id, skipPermissions, adminMode)
  }, [skipPermissions, adminMode])

  const handleSelectSession = useCallback((session: Session, checked: boolean) => {
    setSelectedSessions((prev) => checked ? [...prev, session] : prev.filter((s) => `${s.tool}-${s.id}` !== `${session.tool}-${session.id}`))
  }, [])

  const handleBatchResume = useCallback(async () => {
    await batchResumeSessions(selectedSessions.map((s) => ({ tool: s.tool, id: s.id })), skipPermissions, adminMode)
  }, [selectedSessions, skipPermissions, adminMode])

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <Island
        tool={tool}
        onToolChange={(t) => { setTool(t); setSelected(null); setSelectedSessions([]) }}
        searchQ={searchQ}
        onSearch={setSearchQ}
        dark={dark}
        onToggleTheme={toggle}
        selectedCount={selectedSessions.length}
        skipPermissions={skipPermissions}
        onToggleSkipPermissions={() => setSkipPermissions(!skipPermissions)}
        adminMode={adminMode}
        onToggleAdminMode={() => setAdminMode(!adminMode)}
        onBatchResume={selectedSessions.length > 0 ? handleBatchResume : undefined}
        onBatchDelete={selectedSessions.length > 0 ? () => setDeleteTarget(selectedSessions[0]) : undefined}
        onClearSelection={() => setSelectedSessions([])}
        onSelectAll={() => setSelectedSessions(filteredProjects.flatMap((p) => p.sessions))}
      />

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <Sidebar
          projects={filteredProjects}
          selectedId={selected ? `${selected.tool}-${selected.id}` : null}
          selectedSessions={selectedSessions}
          onSelect={setSelected}
          onSelectSession={handleSelectSession}
          onResume={handleResume}
          onDelete={(s) => setDeleteTarget(s)}
        />
        <main style={{ flex: 1, overflow: "hidden" }}>
          <SessionDetail
            session={selected}
            skipPermissions={skipPermissions}
            adminMode={adminMode}
            onResume={() => selected && handleResume(selected)}
            onDelete={() => selected && setDeleteTarget(selected)}
          />
        </main>
      </div>

      {deleteTarget && (
        <ConfirmDialog
          title={selectedSessions.length > 1 ? `删除 ${selectedSessions.length} 个会话？` : `删除「${deleteTarget.title}」？`}
          message="此操作不可撤销"
          onConfirm={handleDelete}
          onCancel={() => { setDeleteTarget(null); setSelectedSessions([]) }}
        />
      )}
    </div>
  )
}
