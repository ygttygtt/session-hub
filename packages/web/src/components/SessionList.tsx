import type { Project, Session } from "@session-manager/shared"
import { SessionCard } from "./SessionCard"

interface Props {
  projects: Project[]
  selectedId: string | null
  onSelect: (session: Session) => void
  onResume: (session: Session) => void
  onDelete: (session: Session) => void
}

export function SessionList({ projects, selectedId, onSelect, onResume, onDelete }: Props) {
  if (projects.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-sm" style={{ color: "var(--text-secondary)" }}>
        No sessions found
      </div>
    )
  }

  return (
    <div className="overflow-y-auto h-full p-2">
      {projects.map((project) => (
        <div key={project.path} className="mb-4">
          <div className="px-3 py-1 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
            📁 {project.name}
            <span className="ml-2 font-normal">({project.sessions.length})</span>
          </div>
          <div className="mt-1 space-y-0.5">
            {project.sessions.map((s) => (
              <SessionCard
                key={`${s.tool}-${s.id}`}
                session={s}
                selected={selectedId === `${s.tool}-${s.id}`}
                onSelect={() => onSelect(s)}
                onResume={() => onResume(s)}
                onDelete={() => onDelete(s)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
