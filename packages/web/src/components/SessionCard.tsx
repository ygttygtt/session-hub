import type { Session } from "@session-manager/shared"

const toolColors: Record<string, string> = {
  mimo: "var(--tag-mimo)",
  claude: "var(--tag-cla)",
  codex: "var(--tag-codex)",
}

const toolLabels: Record<string, string> = {
  mimo: "MiMo",
  claude: "Claude",
  codex: "Codex",
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts
  const min = Math.floor(diff / 60000)
  if (min < 1) return "just now"
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  const d = Math.floor(hr / 24)
  if (d < 7) return `${d}d ago`
  return `${Math.floor(d / 7)}w ago`
}

interface Props {
  session: Session
  selected: boolean
  onSelect: () => void
  onResume: () => void
  onDelete: () => void
}

export function SessionCard({ session, selected, onSelect, onResume, onDelete }: Props) {
  return (
    <div
      onClick={onSelect}
      className="px-3 py-2.5 cursor-pointer rounded-md transition-colors"
      style={{
        background: selected ? "var(--bg-secondary)" : "transparent",
        borderLeft: selected ? "2px solid var(--accent)" : "2px solid transparent",
      }}
    >
      <div className="flex items-center gap-2 mb-1">
        <span
          className="text-xs px-1.5 py-0.5 rounded font-medium"
          style={{ background: toolColors[session.tool], color: "#fff" }}
        >
          {toolLabels[session.tool]}
        </span>
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
          {timeAgo(session.updatedAt)}
        </span>
      </div>
      <div className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
        {session.title}
      </div>
      <div className="flex items-center justify-between mt-1">
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
          {session.messageCount} msgs
        </span>
        <div className="flex gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); onResume() }}
            className="text-xs px-2 py-0.5 rounded"
            style={{ background: "var(--accent)", color: "#fff" }}
            title="Restore in terminal"
          >
            ▶
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete() }}
            className="text-xs px-2 py-0.5 rounded"
            style={{ background: "var(--danger)", color: "#fff" }}
            title="Delete session"
          >
            🗑
          </button>
        </div>
      </div>
    </div>
  )
}
