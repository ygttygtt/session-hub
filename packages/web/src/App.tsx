import { useState, useCallback } from "react"
import type { Session, ToolType } from "@session-manager/shared"
import { useSessions, deleteSession, resumeSession, batchDeleteSessions, batchResumeSessions } from "./hooks/useSessions"
import { useThemeStore } from "./stores/theme"
import { Sidebar } from "./components/Sidebar"
import { ExplorerView } from "./components/ExplorerView"
import { SessionDetail } from "./components/SessionDetail"
import { ConfirmDialog } from "./components/ConfirmDialog"
import { Island } from "./components/Island"
import { ContextMenu, type ContextMenuItem } from "./components/ContextMenu"
import { DiscoverView } from "./components/DiscoverView"

export function App() {
  const [tool, setTool] = useState<ToolType | "all">("all")
  const [selected, setSelected] = useState<Session | null>(null)
  const [selectedSessions, setSelectedSessions] = useState<Session[]>([])
  const [deleteTarget, setDeleteTarget] = useState<Session | null>(null)
  const [searchQ, setSearchQ] = useState("")
  const [skipPermissions, setSkipPermissions] = useState(false)
  const [adminMode, setAdminMode] = useState(false)
  const [viewMode, setViewMode] = useState<"tree" | "explorer">("tree")
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; session: Session } | null>(null)
  const [discoverOpen, setDiscoverOpen] = useState(false)
  const { dark, toggle } = useThemeStore()

  const { projects, refresh } = useSessions(tool)

  const filteredProjects = searchQ
    ? projects.map((p) => ({ ...p, sessions: p.sessions.filter((s) => s.title.toLowerCase().includes(searchQ.toLowerCase()) || s.preview.toLowerCase().includes(searchQ.toLowerCase())) })).filter((p) => p.sessions.length > 0)
    : projects

  const allSessions = filteredProjects.flatMap((p) => p.sessions)
  const selectedIds = new Set(selectedSessions.map((s) => `${s.tool}-${s.id}`))

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return
    try {
      if (selectedSessions.length > 1) {
        await batchDeleteSessions(selectedSessions.map((s) => ({ tool: s.tool, id: s.id })))
        setSelectedSessions([])
      } else {
        await deleteSession(deleteTarget.tool, deleteTarget.id)
        if (selected?.id === deleteTarget.id) setSelected(null)
      }
    } catch (err) {
      console.error("Delete failed:", err)
    } finally {
      setDeleteTarget(null)
      refresh()
    }
  }, [deleteTarget, selected, selectedSessions, refresh])

  const handleResume = useCallback(async (session: Session) => {
    try {
      await resumeSession(session.tool, session.id, skipPermissions, adminMode)
    } catch (err) {
      console.error("Resume failed:", err)
    }
  }, [skipPermissions, adminMode])

  const handleSelectSession = useCallback((session: Session, checked: boolean) => {
    setSelectedSessions((prev) => checked ? [...prev, session] : prev.filter((s) => `${s.tool}-${s.id}` !== `${session.tool}-${session.id}`))
  }, [])

  const handleBatchResume = useCallback(async () => {
    try {
      await batchResumeSessions(selectedSessions.map((s) => ({ tool: s.tool, id: s.id })), skipPermissions, adminMode)
    } catch (err) {
      console.error("Batch resume failed:", err)
    }
  }, [selectedSessions, skipPermissions, adminMode])

  const handleContextMenu = useCallback((e: React.MouseEvent, session: Session) => {
    e.preventDefault()
    e.stopPropagation()
    setContextMenu({ x: e.clientX, y: e.clientY, session })
  }, [])

  const getContextMenuItems = useCallback((session: Session): ContextMenuItem[] => {
    const id = `${session.tool}-${session.id}`
    const isSelected = selectedIds.has(id)
    return [
      {
        label: isSelected ? "取消选择" : "选择",
        icon: isSelected
          ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5" /></svg>
          : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" /></svg>,
        onClick: () => handleSelectSession(session, !isSelected),
      },
      {
        label: "恢复会话",
        icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>,
        onClick: () => handleResume(session),
      },
      { separator: true, label: "" },
      {
        label: "选择全部",
        icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 12l2 2 4-4" /></svg>,
        onClick: () => setSelectedSessions(allSessions),
      },
      {
        label: "清除选择",
        icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>,
        onClick: () => setSelectedSessions([]),
        disabled: selectedSessions.length === 0,
      },
      { separator: true, label: "" },
      {
        label: "删除",
        icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>,
        destructive: true,
        onClick: () => setDeleteTarget(session),
      },
    ]
  }, [selectedIds, selectedSessions, allSessions, handleSelectSession, handleResume])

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
        onSelectAll={() => setSelectedSessions(allSessions)}
        viewMode={viewMode}
        onToggleViewMode={() => setViewMode((v) => v === "tree" ? "explorer" : "tree")}
        onDiscover={() => setDiscoverOpen(true)}
      />

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {viewMode === "tree" ? (
          <Sidebar
            projects={filteredProjects}
            selectedId={selected ? `${selected.tool}-${selected.id}` : null}
            selectedSessions={selectedSessions}
            onSelect={setSelected}
            onSelectSession={handleSelectSession}
            onResume={handleResume}
            onDelete={(s) => setDeleteTarget(s)}
            onContextMenu={handleContextMenu}
          />
        ) : (
          <div style={{ padding: "10px 0 10px 10px", flexShrink: 0, display: "flex" }}>
            <div style={{ width: viewMode === "explorer" ? 480 : 380, flexShrink: 0, borderRadius: 14, background: "var(--bg-1)", border: "1px solid var(--border)", overflow: "hidden", display: "flex", flexDirection: "column", transition: "width 0.2s ease" }}>
              <ExplorerView
                projects={filteredProjects}
                selectedId={selected ? `${selected.tool}-${selected.id}` : null}
                selectedIds={selectedIds}
                onSelect={setSelected}
                onCheck={handleSelectSession}
                onResume={handleResume}
                onDelete={(s) => setDeleteTarget(s)}
                onContextMenu={handleContextMenu}
              />
            </div>
          </div>
        )}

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

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={getContextMenuItems(contextMenu.session)}
          onClose={() => setContextMenu(null)}
        />
      )}

      {discoverOpen && (
        <DiscoverView
          sessions={allSessions}
          onBatchDelete={async (sessions) => {
            await batchDeleteSessions(sessions.map((s) => ({ tool: s.tool, id: s.id })))
            setDiscoverOpen(false)
            refresh()
          }}
          onClose={() => setDiscoverOpen(false)}
        />
      )}
    </div>
  )
}
