import { useRef, useEffect } from "react"
import gsap from "gsap"
import type { ToolType } from "@session-manager/shared"

const tools: { id: ToolType | "all"; label: string; icon: string }[] = [
  { id: "all", label: "全部", icon: "◎" },
  { id: "mimo", label: "MiMo", icon: "◈" },
  { id: "claude", label: "Claude", icon: "◇" },
  { id: "codex", label: "Codex", icon: "◆" },
]

interface Props {
  tool: ToolType | "all"
  onToolChange: (tool: ToolType | "all") => void
  searchQ: string
  onSearch: (q: string) => void
  dark: boolean
  onToggleTheme: () => void
  selectedCount: number
  skipPermissions: boolean
  onToggleSkipPermissions: () => void
  adminMode: boolean
  onToggleAdminMode: () => void
  onBatchResume?: () => void
  onBatchDelete?: () => void
  onClearSelection?: () => void
  onSelectAll?: () => void
}

export function Island(props: Props) {
  const { tool, onToolChange, searchQ, onSearch, dark, onToggleTheme, selectedCount, skipPermissions, onToggleSkipPermissions, adminMode, onToggleAdminMode, onBatchResume, onBatchDelete, onClearSelection, onSelectAll } = props
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(ref.current, { y: -30, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.7)" })
  }, [])

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "14px 20px 6px", position: "relative", zIndex: 50 }}>
      <div
        ref={ref}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "5px 10px",
          borderRadius: 16,
          background: "var(--glass-bg)",
          backdropFilter: "blur(20px) saturate(1.8)",
          WebkitBackdropFilter: "blur(20px) saturate(1.8)",
          border: "1px solid var(--glass-border)",
          boxShadow: "var(--shadow-lg)",
        }}
      >
        {/* Tool pills */}
        <div style={{ display: "flex", gap: 2, padding: 3, borderRadius: 13, background: "var(--bg-2)" }}>
          {tools.map((t) => {
            const active = tool === t.id
            return (
              <ToolPill key={t.id} active={active} onClick={() => onToolChange(t.id)}>
                <span style={{ fontSize: 10, marginRight: 4, opacity: active ? 1 : 0.5 }}>{t.icon}</span>
                {t.label}
              </ToolPill>
            )
          })}
        </div>

        <Sep />

        {/* Search */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 10, background: "var(--bg)", border: "1px solid var(--border)", minWidth: 130, transition: "border-color 0.15s ease" }} onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--fg-2)" strokeWidth="2.5"><circle cx="11" cy="11" r="7" /><path d="m21 21-4-4" /></svg>
          <input type="text" placeholder="搜索会话..." value={searchQ} onChange={(e) => onSearch(e.target.value)} style={{ border: "none", background: "transparent", color: "var(--fg)", outline: "none", width: 110, fontSize: 12 }} />
        </div>

        {/* Batch actions */}
        {selectedCount > 0 && (
          <>
            <Sep />
            <div style={{ display: "flex", alignItems: "center", gap: 4, animation: "fadeIn 0.15s ease" }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--accent)", padding: "2px 8px", borderRadius: 8, background: "var(--accent-soft)", minWidth: 20, textAlign: "center" }}>{selectedCount}</span>
              <SmallBtn onClick={onSelectAll}>全选</SmallBtn>
              <SmallBtn onClick={onClearSelection}>清除</SmallBtn>
              {onBatchResume && <SmallBtn onClick={onBatchResume} accent>恢复</SmallBtn>}
              {onBatchDelete && <SmallBtn onClick={onBatchDelete} destructive>删除</SmallBtn>}
            </div>
          </>
        )}

        <Sep />

        {/* Toggles */}
        <div style={{ display: "flex", gap: 3 }}>
          <CircleBtn active={skipPermissions} onClick={onToggleSkipPermissions} title="跳过权限确认">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />{skipPermissions && <path d="m9 12 2 2 4-4" />}</svg>
          </CircleBtn>
          <CircleBtn active={adminMode} onClick={onToggleAdminMode} title="管理员模式" activeColor="var(--destructive)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" /></svg>
          </CircleBtn>
          <CircleBtn onClick={onToggleTheme} title={dark ? "浅色模式" : "深色模式"}>
            {dark
              ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" /></svg>
              : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>}
          </CircleBtn>
        </div>
      </div>
    </div>
  )
}

function Sep() { return <div style={{ width: 1, height: 22, background: "var(--border)", margin: "0 5px", opacity: 0.6 }} /> }

function ToolPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <button
      ref={ref}
      onClick={onClick}
      onMouseDown={() => ref.current && gsap.to(ref.current, { scale: 0.93, duration: 0.06 })}
      onMouseUp={() => ref.current && gsap.to(ref.current, { scale: 1, duration: 0.2, ease: "back.out(3)" })}
      style={{
        display: "flex",
        alignItems: "center",
        padding: "5px 12px",
        borderRadius: 10,
        fontSize: 12,
        fontWeight: active ? 600 : 400,
        background: active ? "var(--fg)" : "transparent",
        color: active ? "var(--bg)" : "var(--fg-1)",
        transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: active ? "var(--shadow-sm)" : "none",
      }}
    >
      {children}
    </button>
  )
}

function SmallBtn({ onClick, accent, destructive, children }: { onClick?: () => void; accent?: boolean; destructive?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null)
  const bg = destructive ? "var(--destructive-soft)" : accent ? "var(--accent-soft)" : "var(--bg-2)"
  const fg = destructive ? "var(--destructive)" : accent ? "var(--accent)" : "var(--fg-1)"
  const hoverBg = destructive ? "var(--destructive)" : accent ? "var(--accent)" : undefined
  return (
    <button
      ref={ref}
      onClick={onClick}
      onMouseDown={() => ref.current && gsap.to(ref.current, { scale: 0.9, duration: 0.05 })}
      onMouseUp={() => ref.current && gsap.to(ref.current, { scale: 1, duration: 0.2, ease: "back.out(3)" })}
      onMouseEnter={(e) => { if (hoverBg) { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = "var(--bg)" } }}
      onMouseLeave={(e) => { e.currentTarget.style.background = bg; e.currentTarget.style.color = fg }}
      style={{ padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, background: bg, color: fg, transition: "all 0.15s ease" }}
    >
      {children}
    </button>
  )
}

function CircleBtn({ active, onClick, title, activeColor, children }: { active?: boolean; onClick: () => void; title: string; activeColor?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null)
  const bg = active ? (activeColor || "var(--fg)") : "transparent"
  const fg = active ? "var(--bg)" : "var(--fg-2)"
  return (
    <button
      ref={ref}
      onClick={onClick}
      title={title}
      onMouseDown={() => ref.current && gsap.to(ref.current, { scale: 0.8, duration: 0.05 })}
      onMouseUp={() => ref.current && gsap.to(ref.current, { scale: 1, duration: 0.25, ease: "back.out(4)" })}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "var(--bg-2)" }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = bg }}
      style={{ width: 28, height: 28, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", background: bg, color: fg, transition: "all 0.15s ease" }}
    >
      {children}
    </button>
  )
}
