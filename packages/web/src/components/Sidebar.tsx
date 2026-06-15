import type { Project, Session } from "@session-manager/shared"
import { SessionList } from "./SessionList"

interface Props {
  projects: Project[]
  selectedId: string | null
  onSelect: (session: Session) => void
  onResume: (session: Session) => void
  onDelete: (session: Session) => void
}

export function Sidebar({ projects, selectedId, onSelect, onResume, onDelete }: Props) {
  const total = projects.reduce((sum, p) => sum + p.sessions.length, 0)

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--bg-sidebar)", borderRight: "1px solid var(--border)" }}>
      <div className="p-3 border-b text-xs font-medium" style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}>
        {total} sessions
      </div>
      <SessionList
        projects={projects}
        selectedId={selectedId}
        onSelect={onSelect}
        onResume={onResume}
        onDelete={onDelete}
      />
    </div>
  )
}
