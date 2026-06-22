import { useRef, useEffect, useState } from "react"
import gsap from "gsap"
import type { Project, Session } from "@session-manager/shared"

const toolColors: Record<string, string> = { mimo: "var(--tag-mimo)", claude: "var(--tag-cla)", codex: "var(--tag-codex)" }

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
}

type SortKey = "name" | "messages" | "time"

interface Props {
  projects: Project[]
  selectedId: string | null
  selectedIds: Set<string>
  onSelect: (session: Session) => void
  onCheck: (session: Session, checked: boolean) => void
  onResume: (session: Session) => void
  onDelete: (session: Session) => void
  onContextMenu: (e: React.MouseEvent, session: Session) => void
}

export function ExplorerView({ projects, selectedId, selectedIds, onSelect, onCheck, onResume, onDelete, onContextMenu }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [openProject, setOpenProject] = useState<Project | null>(null)
  const [sortKey, setSortKey] = useState<SortKey>("time")
  const [sortAsc, setSortAsc] = useState(false)

  // Animate on mount and project change
  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(ref.current.querySelectorAll("[data-item]"), { opacity: 0, y: 6, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.2, stagger: 0.025, ease: "back.out(1.3)" })
  }, [openProject, projects])

  const sortedSessions = openProject
    ? [...openProject.sessions].sort((a, b) => {
      let cmp = 0
      switch (sortKey) {
        case "name": cmp = a.title.localeCompare(b.title); break
        case "messages": cmp = a.messageCount - b.messageCount; break
        case "time": cmp = a.updatedAt - b.updatedAt; break
      }
      return sortAsc ? cmp : -cmp
    })
    : []

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc)
    else { setSortKey(key); setSortAsc(false) }
  }

  const SortIcon = ({ active, asc }: { active: boolean; asc: boolean }) => (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke={active ? "var(--fg)" : "var(--fg-2)"} strokeWidth="1.5" style={{ opacity: active ? 1 : 0.3 }}>
      {asc ? <path d="M2 6.5l3-3 3 3" /> : <path d="M2 3.5l3 3 3-3" />}
    </svg>
  )

  // Folder view: show projects as folders
  if (!openProject) {
    return (
      <div ref={ref} style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        {/* Address bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--fg-2)" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
          <span style={{ fontSize: 12, color: "var(--fg-1)", fontWeight: 500 }}>此电脑</span>
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="var(--fg-2)" strokeWidth="1.5"><path d="M3.5 2l3.5 3-3.5 3" /></svg>
          <span style={{ fontSize: 12, color: "var(--fg)", fontWeight: 600 }}>会话</span>
        </div>

        {/* Folder grid */}
        <div ref={ref} style={{ flex: 1, overflowY: "auto", padding: "16px 12px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 8, alignContent: "start" }}>
          {projects.length === 0 ? (
            <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", justifyContent: "center", height: 200, color: "var(--fg-2)", fontSize: 13 }}>暂无项目</div>
          ) : (
            projects.map((project) => {
              const toolTag = project.sessions[0]?.tool
              const toolColor = { mimo: "var(--tag-mimo)", claude: "var(--tag-cla)", codex: "var(--tag-codex)" }[toolTag || ""] || "var(--fg-2)"
              return (
                <div
                  key={project.path}
                  data-item
                  onDoubleClick={() => setOpenProject(project)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 6,
                    padding: "14px 8px 10px",
                    borderRadius: 10,
                    cursor: "pointer",
                    transition: "background 0.12s ease",
                    userSelect: "none",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-2)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  {/* Folder icon */}
                  <div style={{ position: "relative", width: 52, height: 44 }}>
                    <svg width="52" height="44" viewBox="0 0 52 44" fill="none">
                      <path d="M4 8C4 5.79 5.79 4 8 4h12l4 4h20c2.21 0 4 1.79 4 4v24c0 2.21-1.79 4-4 4H8c-2.21 0-4-1.79-4-4V8z" fill={toolColor} opacity={0.15} />
                      <path d="M4 8C4 5.79 5.79 4 8 4h12l4 4h20c2.21 0 4 1.79 4 4v24c0 2.21-1.79 4-4 4H8c-2.21 0-4-1.79-4-4V8z" stroke={toolColor} strokeWidth="1.5" fill="none" />
                      <path d="M4 16h44" stroke={toolColor} strokeWidth="1" opacity={0.3} />
                    </svg>
                    {/* Session count badge */}
                    <div style={{ position: "absolute", top: -4, right: -4, fontSize: 9, fontWeight: 700, color: "#fff", background: toolColor, borderRadius: 8, padding: "1px 5px", minWidth: 16, textAlign: "center" }}>{project.sessions.length}</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 500, color: "var(--fg)", textAlign: "center", lineHeight: 1.3, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", width: "100%" }}>{project.name}</span>
                </div>
              )
            })
          )}
        </div>
      </div>
    )
  }

  // File list view: show sessions inside a project
  return (
    <div ref={ref} style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Address bar with back */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
        <button onClick={() => setOpenProject(null)} style={{ width: 26, height: 26, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-2)", color: "var(--fg-1)", transition: "all 0.12s ease" }} onMouseEnter={(e) => (e.currentTarget.style.background = "var(--border)")} onMouseLeave={(e) => (e.currentTarget.style.background = "var(--bg-2)")}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--fg-2)" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
        <span onClick={() => setOpenProject(null)} style={{ fontSize: 12, color: "var(--fg-1)", cursor: "pointer", padding: "2px 4px", borderRadius: 4, transition: "all 0.12s ease" }} onMouseEnter={(e) => { e.currentTarget.style.color = "var(--accent)"; e.currentTarget.style.background = "var(--accent-soft)" }} onMouseLeave={(e) => { e.currentTarget.style.color = "var(--fg-1)"; e.currentTarget.style.background = "transparent" }}>会话</span>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="var(--fg-2)" strokeWidth="1.5"><path d="M3.5 2l3.5 3-3.5 3" /></svg>
        <span style={{ fontSize: 12, color: "var(--fg)", fontWeight: 600 }}>{openProject.name}</span>
        <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--fg-2)" }}>{sortedSessions.length} 个会话</span>
      </div>

      {/* Column headers */}
      <div style={{ display: "grid", gridTemplateColumns: "32px 1fr 70px 50px 130px", padding: "5px 12px", fontSize: 11, fontWeight: 600, color: "var(--fg-2)", textTransform: "uppercase", letterSpacing: "0.05em", borderBottom: "1px solid var(--border)", userSelect: "none" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <input type="checkbox" onChange={(e) => sortedSessions.forEach((s) => onCheck(s, e.target.checked))} style={{ width: 13, height: 13, accentColor: "var(--accent)", cursor: "pointer" }} />
        </div>
        <div style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }} onClick={() => toggleSort("name")}>名称 <SortIcon active={sortKey === "name"} asc={sortAsc} /></div>
        <div style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }} onClick={() => toggleSort("messages")}>消息 <SortIcon active={sortKey === "messages"} asc={sortAsc} /></div>
        <div>工具</div>
        <div style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }} onClick={() => toggleSort("time")}>时间 <SortIcon active={sortKey === "time"} asc={sortAsc} /></div>
      </div>

      {/* Session rows */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {sortedSessions.map((s) => {
          const id = `${s.tool}-${s.id}`
          const isSelected = selectedId === id
          const isChecked = selectedIds.has(id)
          return (
            <div
              key={id}
              data-item
              onClick={() => onSelect(s)}
              onDoubleClick={() => onResume(s)}
              onContextMenu={(e) => onContextMenu(e, s)}
              style={{
                display: "grid",
                gridTemplateColumns: "32px 1fr 70px 50px 130px",
                padding: "6px 12px",
                fontSize: 12,
                alignItems: "center",
                borderBottom: "1px solid var(--border)",
                cursor: "pointer",
                transition: "background 0.1s ease",
                background: isChecked ? "var(--accent-soft)" : isSelected ? "var(--bg-2)" : "transparent",
              }}
              onMouseEnter={(e) => { if (!isSelected && !isChecked) e.currentTarget.style.background = "var(--bg-2)" }}
              onMouseLeave={(e) => { if (!isSelected && !isChecked) e.currentTarget.style.background = "transparent" }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                <input type="checkbox" checked={isChecked} onChange={(e) => { e.stopPropagation(); onCheck(s, e.target.checked) }} onClick={(e) => e.stopPropagation()} style={{ width: 13, height: 13, accentColor: "var(--accent)", cursor: "pointer" }} />
              </div>
              <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: isSelected ? 600 : 400 }}>
                <span style={{ fontSize: 10, marginRight: 6, opacity: 0.6 }}>{s.tool === "mimo" ? "◈" : s.tool === "claude" ? "◇" : "◆"}</span>
                {s.title}
              </div>
              <div style={{ fontSize: 11, color: "var(--fg-1)", textAlign: "center" }}>{s.messageCount}</div>
              <div>
                <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 5px", borderRadius: 4, background: toolColors[s.tool], color: "#fff", letterSpacing: "0.06em" }}>{s.tool.toUpperCase()}</span>
              </div>
              <div style={{ fontSize: 11, color: "var(--fg-2)" }}>{formatDate(s.updatedAt)}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
