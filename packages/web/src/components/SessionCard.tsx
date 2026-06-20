import { useRef, useState } from "react"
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
  session: Session
  selected: boolean
  checked: boolean
  onSelect: () => void
  onCheck: (checked: boolean) => void
  onResume: () => void
  onDelete: () => void
}

export function SessionCard({ session, selected, checked, onSelect, onCheck, onResume, onDelete }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState(false)

  const handleClick = () => {
    if (ref.current) gsap.fromTo(ref.current, { scale: 0.97 }, { scale: 1, duration: 0.2, ease: "back.out(2)" })
    onSelect()
  }

  // Selected: dark background with white text
  // Normal: transparent, hover shows bg-2
  const bg = selected ? "var(--fg)" : hovered ? "var(--bg-2)" : "transparent"
  const textColor = selected ? "var(--bg)" : "var(--fg)"
  const subColor = selected ? "var(--bg-1)" : "var(--fg-2)"

  return (
    <div
      ref={ref}
      data-item
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: "7px 10px",
        marginBottom: 1,
        borderRadius: 8,
        background: bg,
        cursor: "pointer",
        transition: "background 0.12s ease",
      }}
    >
      {/* Row 1: badge + time */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
        <div onClick={(e) => { e.stopPropagation(); onCheck(!checked) }} style={{ width: 13, height: 13, borderRadius: 3, border: checked ? "none" : `1.5px solid ${selected ? "var(--bg-1)" : "var(--border)"}`, background: checked ? (selected ? "var(--bg)" : "var(--fg)") : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, opacity: checked || hovered ? 1 : 0, transition: "opacity 0.1s ease" }}>
          {checked && <svg width="7" height="7" viewBox="0 0 8 8" fill="none"><path d="M1.5 4l2 2 3-3.5" stroke={selected ? "var(--fg)" : "var(--bg)"} strokeWidth="2" strokeLinecap="round" /></svg>}
        </div>
        <span style={{ fontSize: 9, fontWeight: 600, padding: "1px 5px", borderRadius: 3, background: selected ? "var(--bg-2)" : toolColors[session.tool], color: selected ? "var(--fg)" : "#fff", letterSpacing: "0.05em" }}>{session.tool.toUpperCase()}</span>
        <span style={{ fontSize: 10, color: subColor, marginLeft: "auto" }}>{timeAgo(session.updatedAt)}</span>
      </div>

      {/* Row 2: title */}
      <div style={{ fontSize: 12, fontWeight: selected ? 600 : 400, color: textColor, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 4, paddingLeft: 19 }}>{session.title}</div>

      {/* Row 3: msgs + actions */}
      <div style={{ display: "flex", alignItems: "center", paddingLeft: 19 }}>
        <span style={{ fontSize: 10, color: subColor }}>{session.messageCount} 条</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 3, opacity: hovered || selected ? 1 : 0, transition: "opacity 0.12s ease" }}>
          <CircleBtn onClick={onResume} selected={selected} title="恢复">
            <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor"><path d="M1.5 0.5v7l5.5-3.5z" /></svg>
          </CircleBtn>
          <CircleBtn onClick={onDelete} selected={selected} destructive title="删除">
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 2l4 4M6 2l-4 4" /></svg>
          </CircleBtn>
        </div>
      </div>
    </div>
  )
}

function CircleBtn({ onClick, selected, destructive, title, children }: { onClick: (e: React.MouseEvent) => void; selected: boolean; destructive?: boolean; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null)
  const bg = selected ? "var(--bg-2)" : destructive ? "var(--destructive)" : "var(--fg)"
  const fg = selected ? (destructive ? "var(--destructive)" : "var(--fg)") : "var(--bg)"
  return (
    <button ref={ref} onClick={(e) => { e.stopPropagation(); onClick(e) }} title={title} onMouseDown={(e) => { e.stopPropagation(); ref.current && gsap.to(ref.current, { scale: 0.7, duration: 0.05 }) }} onMouseUp={() => ref.current && gsap.to(ref.current, { scale: 1, duration: 0.2, ease: "back.out(4)" })} style={{ width: 18, height: 18, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", background: bg, color: fg }}>
      {children}
    </button>
  )
}
