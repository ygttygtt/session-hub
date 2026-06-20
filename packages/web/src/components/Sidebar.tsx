import { useRef, useEffect, useState, useCallback } from "react"
import gsap from "gsap"
import type { Project, Session } from "@session-manager/shared"
import { SessionCard } from "./SessionCard"

interface Props {
  projects: Project[]
  selectedId: string | null
  selectedSessions: Session[]
  onSelect: (session: Session) => void
  onSelectSession: (session: Session, checked: boolean) => void
  onResume: (session: Session) => void
  onDelete: (session: Session) => void
}

export function Sidebar({ projects, selectedId, selectedSessions, onSelect, onSelectSession, onResume, onDelete }: Props) {
  const selectedIds = new Set(selectedSessions.map((s) => `${s.tool}-${s.id}`))
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const [width, setWidth] = useState(270)
  const [resizing, setResizing] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(ref.current.querySelectorAll("[data-item]"), { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.15, stagger: 0.02, ease: "power2.out" })
  }, [projects])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setResizing(true)
    const startX = e.clientX
    const startW = width
    const onMove = (e: MouseEvent) => setWidth(Math.min(Math.max(startW + (e.clientX - startX), 200), 400))
    const onUp = () => { setResizing(false); document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp) }
    document.addEventListener("mousemove", onMove)
    document.addEventListener("mouseup", onUp)
  }, [width])

  return (
    <div style={{ padding: "12px 0 12px 12px", flexShrink: 0, display: "flex" }}>
      <aside
        ref={ref}
        style={{
          width,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          position: "relative",
          borderRadius: 12,
          background: "var(--bg-1)",
          border: "1px solid var(--border)",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: "var(--fg-2)", textTransform: "uppercase", letterSpacing: "0.08em" }}>项目</span>
          <div style={{ display: "flex", gap: 4 }}>
            <PillBtn onClick={() => setCollapsed(new Set())} title="展开"><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 3.5l3 3 3-3" /></svg></PillBtn>
            <PillBtn onClick={() => setCollapsed(new Set(projects.map((p) => p.path)))} title="收纳"><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 6.5l3-3 3 3" /></svg></PillBtn>
          </div>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "6px 8px" }}>
          {projects.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 120, color: "var(--fg-2)", fontSize: 13 }}>暂无会话</div>
          ) : (
            projects.map((project) => {
              const isCollapsed = collapsed.has(project.path)
              return (
                <div key={project.path} data-item style={{ marginBottom: 4 }}>
                  {/* Project header */}
                  <div
                    onClick={() => setCollapsed((p) => { const n = new Set(p); n.has(project.path) ? n.delete(project.path) : n.add(project.path); return n })}
                    style={{ display: "flex", alignItems: "center", padding: "7px 10px", borderRadius: 8, cursor: "pointer", transition: "background 0.12s ease", marginBottom: 2 }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-2)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="var(--fg-2)" strokeWidth="1.5" style={{ transform: isCollapsed ? "rotate(-90deg)" : "rotate(0deg)", transition: "transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)", marginRight: 8, flexShrink: 0 }}><path d="M1.5 2.5l2.5 2.5 2.5-2.5" /></svg>
                    <span style={{ fontSize: 12, fontWeight: 500, color: "var(--fg)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{project.name}</span>
                    <span style={{ fontSize: 10, color: "var(--fg-2)", marginLeft: 8, padding: "1px 6px", borderRadius: 10, background: "var(--bg)", fontWeight: 500 }}>{project.sessions.length}</span>
                  </div>

                  {/* Sessions */}
                  {!isCollapsed && (
                    <div style={{ marginLeft: 8 }}>
                      {project.sessions.map((s, i) => (
                        <div key={`${s.tool}-${s.id}`} style={{ position: "relative", paddingLeft: 10 }}>
                          <div style={{ position: "absolute", left: 14, top: 0, bottom: i === project.sessions.length - 1 ? "50%" : 0, width: 1, background: "var(--border)" }} />
                          <div style={{ position: "absolute", left: 14, top: "50%", width: 8, height: 1, background: "var(--border)" }} />
                          <SessionCard session={s} selected={selectedId === `${s.tool}-${s.id}`} checked={selectedIds.has(`${s.tool}-${s.id}`)} onSelect={() => onSelect(s)} onCheck={(c) => onSelectSession(s, c)} onResume={() => onResume(s)} onDelete={() => onDelete(s)} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Resize handle */}
        <div onMouseDown={handleMouseDown} style={{ position: "absolute", top: 0, right: -2, bottom: 0, width: 4, cursor: "col-resize", borderRadius: 2, background: resizing ? "var(--fg-2)" : "transparent", transition: "background 0.1s ease", zIndex: 10 }} onMouseEnter={(e) => { if (!resizing) e.currentTarget.style.background = "var(--border)" }} onMouseLeave={(e) => { if (!resizing) e.currentTarget.style.background = "transparent" }} />
      </aside>
    </div>
  )
}

function PillBtn({ onClick, title, children }: { onClick: () => void; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <button ref={ref} onClick={onClick} title={title} onMouseDown={() => ref.current && gsap.to(ref.current, { scale: 0.82, duration: 0.06 })} onMouseUp={() => ref.current && gsap.to(ref.current, { scale: 1, duration: 0.15, ease: "back.out(3)" })} style={{ width: 22, height: 22, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)", color: "var(--fg-2)", transition: "background 0.1s ease" }} onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-2)")} onMouseLeave={(e) => (e.currentTarget.style.background = "var(--bg)")}>
      {children}
    </button>
  )
}
