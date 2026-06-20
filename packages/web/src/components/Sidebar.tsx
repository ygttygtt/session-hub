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
  onContextMenu: (e: React.MouseEvent, session: Session) => void
}

export function Sidebar({ projects, selectedId, selectedSessions, onSelect, onSelectSession, onResume, onDelete, onContextMenu }: Props) {
  const selectedIds = new Set(selectedSessions.map((s) => `${s.tool}-${s.id}`))
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const [width, setWidth] = useState(280)
  const [resizing, setResizing] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const expandedRefs = useRef<Map<string, HTMLDivElement>>(new Map())

  // Animate items when projects change
  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(ref.current.querySelectorAll("[data-item]"), { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.2, stagger: 0.02, ease: "power2.out" })
  }, [projects])

  const toggleCollapse = useCallback((path: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev)
      const isCollapsing = !next.has(path)
      if (isCollapsing) {
        next.add(path)
      } else {
        next.delete(path)
        // Animate expand
        requestAnimationFrame(() => {
          const el = expandedRefs.current.get(path)
          if (!el) return
          const children = el.children
          gsap.fromTo(el, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: 0.3, ease: "power2.out" })
          gsap.fromTo(Array.from(children), { opacity: 0, x: -10, scale: 0.96 }, { opacity: 1, x: 0, scale: 1, duration: 0.25, stagger: 0.03, ease: "back.out(1.5)", delay: 0.05 })
        })
      }
      return next
    })
  }, [])

  const cleanupRef = useRef<(() => void) | null>(null)
  useEffect(() => { return () => { cleanupRef.current?.() } }, [])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setResizing(true)
    const startX = e.clientX
    const startW = width
    const onMove = (e: MouseEvent) => setWidth(Math.min(Math.max(startW + (e.clientX - startX), 200), 420))
    const onUp = () => { setResizing(false); document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); cleanupRef.current = null }
    cleanupRef.current = () => { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp) }
    document.addEventListener("mousemove", onMove)
    document.addEventListener("mouseup", onUp)
  }, [width])

  const totalSessions = projects.reduce((s, p) => s + p.sessions.length, 0)

  return (
    <div style={{ padding: "10px 0 10px 10px", flexShrink: 0, display: "flex" }}>
      <aside
        ref={ref}
        style={{
          width,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          position: "relative",
          borderRadius: 14,
          background: "var(--bg-1)",
          border: "1px solid var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--fg-2)", textTransform: "uppercase", letterSpacing: "0.1em" }}>项目</span>
            <span style={{ fontSize: 10, color: "var(--fg-2)", padding: "1px 7px", borderRadius: 8, background: "var(--bg)", fontWeight: 600 }}>{totalSessions}</span>
          </div>
          <div style={{ display: "flex", gap: 3 }}>
            <PillBtn onClick={() => setCollapsed(new Set())} title="全部展开"><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 3.5l3 3 3-3" /></svg></PillBtn>
            <PillBtn onClick={() => setCollapsed(new Set(projects.map((p) => p.path)))} title="全部折叠"><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 6.5l3-3 3 3" /></svg></PillBtn>
          </div>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "4px 6px" }}>
          {projects.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 140, flexDirection: "column", gap: 8 }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--fg-2)" strokeWidth="1.5" opacity={0.4}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
              <span style={{ color: "var(--fg-2)", fontSize: 12 }}>暂无会话</span>
            </div>
          ) : (
            projects.map((project, pi) => {
              const isCollapsed = collapsed.has(project.path)
              const toolTag = project.sessions[0]?.tool
              const toolColor = { mimo: "var(--tag-mimo)", claude: "var(--tag-cla)", codex: "var(--tag-codex)" }[toolTag || ""] || "var(--fg-2)"

              return (
                <div key={project.path} data-item style={{ marginBottom: 2 }}>
                  {/* Project header — Codex style */}
                  <div
                    onClick={() => toggleCollapse(project.path)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "8px 10px",
                      borderRadius: 10,
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                      marginBottom: 1,
                      position: "relative",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-2)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    {/* Left accent line */}
                    <div style={{ position: "absolute", left: 2, top: "25%", height: "50%", width: 3, borderRadius: 2, background: toolColor, opacity: isCollapsed ? 0.3 : 0.8, transition: "opacity 0.2s ease" }} />

                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="var(--fg-2)" strokeWidth="1.5" style={{ transform: isCollapsed ? "rotate(-90deg)" : "rotate(0deg)", transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)", marginRight: 8, flexShrink: 0 }}><path d="M1.5 2.5l2.5 2.5 2.5-2.5" /></svg>

                    {/* Folder icon */}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={toolColor} strokeWidth="2" style={{ marginRight: 8, flexShrink: 0, opacity: 0.7 }}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>

                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--fg)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{project.name}</span>
                    <span style={{ fontSize: 10, color: "var(--fg-2)", marginLeft: 8, padding: "1px 7px", borderRadius: 10, background: "var(--bg)", fontWeight: 600 }}>{project.sessions.length}</span>
                  </div>

                  {/* Sessions — animated expand */}
                  {!isCollapsed && (
                    <div ref={(el) => { if (el) expandedRefs.current.set(project.path, el); else expandedRefs.current.delete(project.path) }} style={{ marginLeft: 16, paddingLeft: 10, borderLeft: "1px solid var(--border)", overflow: "hidden" }}>
                      {project.sessions.map((s, si) => (
                        <div key={`${s.tool}-${s.id}`} onContextMenu={(e) => onContextMenu(e, s)}>
                          <SessionCard session={s} selected={selectedId === `${s.tool}-${s.id}`} checked={selectedIds.has(`${s.tool}-${s.id}`)} onSelect={() => onSelect(s)} onCheck={(c) => onSelectSession(s, c)} onResume={() => onResume(s)} onDelete={() => onDelete(s)} />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Project separator — Codex style */}
                  {pi < projects.length - 1 && (
                    <div style={{ height: 1, background: "var(--border)", margin: "4px 10px", opacity: 0.5 }} />
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Resize handle */}
        <div onMouseDown={handleMouseDown} style={{ position: "absolute", top: 0, right: -2, bottom: 0, width: 5, cursor: "col-resize", borderRadius: 2, background: resizing ? "var(--accent)" : "transparent", transition: "background 0.1s ease", zIndex: 10, opacity: resizing ? 0.5 : 0 }} onMouseEnter={(e) => { if (!resizing) { e.currentTarget.style.opacity = "1"; e.currentTarget.style.background = "var(--border)" } }} onMouseLeave={(e) => { if (!resizing) { e.currentTarget.style.opacity = "0"; e.currentTarget.style.background = "transparent" } }} />
      </aside>
    </div>
  )
}

function PillBtn({ onClick, title, children }: { onClick: () => void; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <button ref={ref} onClick={onClick} title={title} onMouseDown={() => ref.current && gsap.to(ref.current, { scale: 0.8, duration: 0.05 })} onMouseUp={() => ref.current && gsap.to(ref.current, { scale: 1, duration: 0.2, ease: "back.out(3)" })} style={{ width: 22, height: 22, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)", color: "var(--fg-2)", transition: "all 0.12s ease" }} onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-2)")} onMouseLeave={(e) => (e.currentTarget.style.background = "var(--bg)")}>
      {children}
    </button>
  )
}
