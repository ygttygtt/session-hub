import { useState, useRef, useEffect } from "react"
import gsap from "gsap"
import type { Session } from "@session-manager/shared"

const toolColors: Record<string, string> = { mimo: "var(--tag-mimo)", claude: "var(--tag-cla)", codex: "var(--tag-codex)" }

function timeAgo(ts: number): string {
  const d = Date.now() - ts, m = Math.floor(d / 60000)
  if (m < 1) return "刚刚"
  if (m < 60) return `${m}分钟前`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}小时前`
  const dd = Math.floor(h / 24)
  return dd < 7 ? `${dd}天前` : `${Math.floor(dd / 7)}周前`
}

interface Props {
  sessions: Session[]
  onBatchDelete: (sessions: Session[]) => void
  onClose: () => void
}

export function DiscoverView({ sessions, onBatchDelete, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [threshold, setThreshold] = useState(3)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const useless = sessions.filter((s) => s.messageCount <= threshold && s.messageCount >= 0)

  useEffect(() => {
    if (ref.current) gsap.fromTo(ref.current, { opacity: 0, y: 20, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "back.out(1.5)" })
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const selectAll = () => setSelected(new Set(useless.map((s) => `${s.tool}-${s.id}`)))
  const clearSelection = () => setSelected(new Set())

  const handleDelete = () => {
    const toDelete = useless.filter((s) => selected.has(`${s.tool}-${s.id}`))
    if (toDelete.length > 0) onBatchDelete(toDelete)
  }

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 150, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.35)", backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)" }}>
      <div ref={ref} onClick={(e) => e.stopPropagation()} style={{ background: "var(--bg)", borderRadius: 18, width: 560, maxHeight: "80vh", display: "flex", flexDirection: "column", border: "1px solid var(--border)", boxShadow: "var(--shadow-lg)", overflow: "hidden" }}>
        {/* Header */}
        <div style={{ padding: "18px 22px 14px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "var(--fg)" }}>🔍 发掘无用会话</h2>
            <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-2)", color: "var(--fg-2)", transition: "all 0.12s ease" }} onMouseEnter={(e) => (e.currentTarget.style.background = "var(--border)")} onMouseLeave={(e) => (e.currentTarget.style.background = "var(--bg-2)")}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 12, color: "var(--fg-1)" }}>消息数 ≤</span>
            <input type="range" min={0} max={10} value={threshold} onChange={(e) => { setThreshold(Number(e.target.value)); clearSelection() }} style={{ flex: 1, accentColor: "var(--accent)" }} />
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--accent)", minWidth: 20, textAlign: "center" }}>{threshold}</span>
          </div>
          <div style={{ marginTop: 8, fontSize: 12, color: "var(--fg-2)" }}>
            找到 <span style={{ fontWeight: 700, color: "var(--fg)" }}>{useless.length}</span> 个低质量会话
            {selected.size > 0 && <span> · 已选 <span style={{ fontWeight: 700, color: "var(--destructive)" }}>{selected.size}</span> 个</span>}
          </div>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: "auto", padding: "6px 8px" }}>
          {useless.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 160, flexDirection: "column", gap: 8 }}>
              <span style={{ fontSize: 28 }}>✨</span>
              <span style={{ color: "var(--fg-2)", fontSize: 13 }}>没有找到低质量会话</span>
            </div>
          ) : (
            useless.map((s) => {
              const id = `${s.tool}-${s.id}`
              const isChecked = selected.has(id)
              return (
                <div
                  key={id}
                  onClick={() => toggleSelect(id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 10px",
                    borderRadius: 10,
                    cursor: "pointer",
                    transition: "background 0.1s ease",
                    background: isChecked ? "var(--destructive-soft)" : "transparent",
                    marginBottom: 2,
                  }}
                  onMouseEnter={(e) => { if (!isChecked) e.currentTarget.style.background = "var(--bg-2)" }}
                  onMouseLeave={(e) => { if (!isChecked) e.currentTarget.style.background = "transparent" }}
                >
                  <div style={{ width: 16, height: 16, borderRadius: 4, border: isChecked ? "none" : "1.5px solid var(--border)", background: isChecked ? "var(--destructive)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.12s ease" }}>
                    {isChecked && <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1.5 4l2 2 3-3.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></svg>}
                  </div>
                  <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 5px", borderRadius: 4, background: toolColors[s.tool], color: "#fff", flexShrink: 0 }}>{s.tool.toUpperCase()}</span>
                  <span style={{ fontSize: 12, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--fg)" }}>{s.title}</span>
                  <span style={{ fontSize: 10, color: "var(--fg-2)", flexShrink: 0 }}>{s.messageCount} 条</span>
                  <span style={{ fontSize: 10, color: "var(--fg-2)", flexShrink: 0 }}>{timeAgo(s.updatedAt)}</span>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: "12px 22px", borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <button onClick={selectAll} style={{ padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600, background: "var(--bg-2)", color: "var(--fg-1)", transition: "all 0.12s ease" }} onMouseEnter={(e) => (e.currentTarget.style.background = "var(--border)")} onMouseLeave={(e) => (e.currentTarget.style.background = "var(--bg-2)")}>全选</button>
          <button onClick={clearSelection} style={{ padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600, background: "var(--bg-2)", color: "var(--fg-1)", transition: "all 0.12s ease" }} onMouseEnter={(e) => (e.currentTarget.style.background = "var(--border)")} onMouseLeave={(e) => (e.currentTarget.style.background = "var(--bg-2)")}>清除</button>
          <div style={{ flex: 1 }} />
          <button onClick={handleDelete} disabled={selected.size === 0} style={{ padding: "6px 16px", borderRadius: 8, fontSize: 12, fontWeight: 600, background: selected.size > 0 ? "var(--destructive)" : "var(--bg-2)", color: selected.size > 0 ? "var(--destructive-fg)" : "var(--fg-2)", transition: "all 0.15s ease", opacity: selected.size > 0 ? 1 : 0.5 }}>
            删除选中 ({selected.size})
          </button>
        </div>
      </div>
    </div>
  )
}
