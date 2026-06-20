import { useRef, useEffect, useState } from "react"
import gsap from "gsap"
import type { Session } from "@session-manager/shared"

const toolColors: Record<string, string> = { mimo: "var(--tag-mimo)", claude: "var(--tag-cla)", codex: "var(--tag-codex)" }

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
}

type SortKey = "tool" | "title" | "messages" | "time"

interface Props {
  sessions: Session[]
  selectedId: string | null
  selectedIds: Set<string>
  onSelect: (session: Session) => void
  onCheck: (session: Session, checked: boolean) => void
  onResume: (session: Session) => void
  onDelete: (session: Session) => void
  onContextMenu: (e: React.MouseEvent, session: Session) => void
}

export function ExplorerView({ sessions, selectedId, selectedIds, onSelect, onCheck, onResume, onDelete, onContextMenu }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [sortKey, setSortKey] = useState<SortKey>("time")
  const [sortAsc, setSortAsc] = useState(false)

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(ref.current.querySelectorAll("[data-row]"), { opacity: 0, x: -4 }, { opacity: 1, x: 0, duration: 0.12, stagger: 0.015, ease: "power2.out" })
  }, [sessions, sortKey, sortAsc])

  const sorted = [...sessions].sort((a, b) => {
    let cmp = 0
    switch (sortKey) {
      case "tool": cmp = a.tool.localeCompare(b.tool); break
      case "title": cmp = a.title.localeCompare(b.title); break
      case "messages": cmp = a.messageCount - b.messageCount; break
      case "time": cmp = a.updatedAt - b.updatedAt; break
    }
    return sortAsc ? cmp : -cmp
  })

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc)
    else { setSortKey(key); setSortAsc(false) }
  }

  const SortIcon = ({ active, asc }: { active: boolean; asc: boolean }) => (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke={active ? "var(--fg)" : "var(--fg-2)"} strokeWidth="1.5" style={{ opacity: active ? 1 : 0.3, transition: "all 0.15s ease" }}>
      {asc ? <path d="M2 6.5l3-3 3 3" /> : <path d="M2 3.5l3 3 3-3" />}
    </svg>
  )

  return (
    <div ref={ref} style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Column headers */}
      <div className="explorer-header">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <input type="checkbox" onChange={(e) => {
            if (e.target.checked) sessions.forEach((s) => onCheck(s, true))
            else sessions.forEach((s) => onCheck(s, false))
          }} style={{ width: 13, height: 13, accentColor: "var(--accent)", cursor: "pointer" }} />
        </div>
        <div className="explorer-col-header" onClick={() => toggleSort("title")}>名称 <SortIcon active={sortKey === "title"} asc={sortAsc} /></div>
        <div className="explorer-col-header" onClick={() => toggleSort("tool")}>工具 <SortIcon active={sortKey === "tool"} asc={sortAsc} /></div>
        <div className="explorer-col-header" onClick={() => toggleSort("messages")}>消息 <SortIcon active={sortKey === "messages"} asc={sortAsc} /></div>
        <div className="explorer-col-header" onClick={() => toggleSort("time")}>修改时间 <SortIcon active={sortKey === "time"} asc={sortAsc} /></div>
      </div>

      {/* Rows */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {sorted.map((s) => {
          const id = `${s.tool}-${s.id}`
          const isSelected = selectedId === id
          const isChecked = selectedIds.has(id)
          return (
            <div
              key={id}
              data-row
              className={`explorer-row${isSelected ? " selected" : ""}${isChecked ? " checked" : ""}`}
              onClick={() => onSelect(s)}
              onContextMenu={(e) => onContextMenu(e, s)}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                <input type="checkbox" checked={isChecked} onChange={(e) => { e.stopPropagation(); onCheck(s, e.target.checked) }} onClick={(e) => e.stopPropagation()} style={{ width: 13, height: 13, accentColor: "var(--accent)", cursor: "pointer" }} />
              </div>
              <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: isSelected ? 600 : 400 }}>
                <span style={{ fontSize: 11, marginRight: 8, opacity: 0.6 }}>{s.tool === "mimo" ? "◈" : s.tool === "claude" ? "◇" : "◆"}</span>
                {s.title}
              </div>
              <div>
                <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 4, background: toolColors[s.tool], color: "#fff", letterSpacing: "0.06em" }}>{s.tool.toUpperCase()}</span>
              </div>
              <div style={{ fontSize: 11, color: "var(--fg-1)", textAlign: "center" }}>{s.messageCount}</div>
              <div style={{ fontSize: 11, color: "var(--fg-2)" }}>{formatDate(s.updatedAt)}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
