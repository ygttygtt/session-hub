import type { ToolType } from "@session-manager/shared"

const tabs: Array<{ key: ToolType | "all"; label: string }> = [
  { key: "all", label: "All" },
  { key: "mimo", label: "MiMo-Code" },
  { key: "claude", label: "Claude Code" },
  { key: "codex", label: "Codex" },
]

interface Props {
  active: ToolType | "all"
  onChange: (tool: ToolType | "all") => void
}

export function ToolTabs({ active, onChange }: Props) {
  return (
    <div className="flex gap-1 border-b px-4 py-2" style={{ borderColor: "var(--border)", background: "var(--bg-sidebar)" }}>
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className="px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
          style={{
            background: active === t.key ? "var(--accent)" : "transparent",
            color: active === t.key ? "#fff" : "var(--text-secondary)",
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
