import { useRef, useEffect, useState } from "react"
import gsap from "gsap"
import type { ToolType } from "@session-manager/shared"

const tools: { id: ToolType | "all"; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "mimo", label: "MiMo" },
  { id: "claude", label: "Claude" },
  { id: "codex", label: "Codex" },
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
    gsap.fromTo(ref.current, { y: -20, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.5)" })
  }, [])

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "16px 24px 8px", position: "relative", zIndex: 50 }}>
      <div
        ref={ref}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          padding: "6px 8px",
          borderRadius: 22,
          background: "var(--bg-1)",
          border: "1px solid var(--border)",
        }}
      >
        {/* Tool pills */}
        <div style={{ display: "flex", gap: 2, padding: 2, borderRadius: 16, background: "var(--bg-2)" }}>
          {tools.map((t) => (
            <button
              key={t.id}
              onClick={() => onToolChange(t.id)}
              style={{
                padding: "5px 14px",
                borderRadius: 14,
                fontSize: 12,
                fontWeight: tool === t.id ? 600 : 400,
                background: tool === t.id ? "var(--fg)" : "transparent",
                color: tool === t.id ? "var(--bg)" : "var(--fg-1)",
                transition: "all 0.2s ease",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <Sep />

        {/* Search */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 14, background: "var(--bg)", minWidth: 120 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--fg-2)" strokeWidth="2.5"><circle cx="11" cy="11" r="7" /><path d="m21 21-4-4" /></svg>
          <input type="text" placeholder="搜索" value={searchQ} onChange={(e) => onSearch(e.target.value)} style={{ border: "none", background: "transparent", color: "var(--fg)", outline: "none", width: 100, fontSize: 12 }} />
        </div>

        {/* Batch */}
        {selectedCount > 0 && (
          <>
            <Sep />
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--accent)", padding: "0 4px" }}>{selectedCount}</span>
            <SmallBtn onClick={onSelectAll}>全选</SmallBtn>
            <SmallBtn onClick={onClearSelection}>清除</SmallBtn>
            {onBatchResume && <SmallBtn onClick={onBatchResume} accent>恢复</SmallBtn>}
            {onBatchDelete && <SmallBtn onClick={onBatchDelete} destructive>删除</SmallBtn>}
          </>
        )}

        <Sep />

        {/* Toggles */}
        <CircleBtn active={skipPermissions} onClick={onToggleSkipPermissions} title="跳过权限">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />{skipPermissions && <path d="m9 12 2 2 4-4" />}</svg>
        </CircleBtn>
        <CircleBtn active={adminMode} onClick={onToggleAdminMode} title="管理员" activeColor="var(--destructive)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" /></svg>
        </CircleBtn>
        <CircleBtn onClick={onToggleTheme} title={dark ? "浅色" : "深色"}>
          {dark ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" /></svg>
            : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>}
        </CircleBtn>
      </div>
    </div>
  )
}

function Sep() { return <div style={{ width: 1, height: 20, background: "var(--border)", margin: "0 4px" }} /> }

function SmallBtn({ onClick, accent, destructive, children }: { onClick?: () => void; accent?: boolean; destructive?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null)
  const bg = destructive ? "var(--destructive)" : accent ? "var(--accent)" : "var(--bg-2)"
  const fg = destructive ? "var(--destructive-fg)" : accent ? "var(--accent-fg)" : "var(--fg-1)"
  return (
    <button ref={ref} onClick={onClick} onMouseDown={() => ref.current && gsap.to(ref.current, { scale: 0.92, duration: 0.06 })} onMouseUp={() => ref.current && gsap.to(ref.current, { scale: 1, duration: 0.12, ease: "back.out(3)" })} style={{ padding: "4px 10px", borderRadius: 10, fontSize: 11, fontWeight: 500, background: bg, color: fg }}>
      {children}
    </button>
  )
}

function CircleBtn({ active, onClick, title, activeColor, children }: { active?: boolean; onClick: () => void; title: string; activeColor?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <button ref={ref} onClick={onClick} title={title} onMouseDown={() => ref.current && gsap.to(ref.current, { scale: 0.85, duration: 0.06 })} onMouseUp={() => ref.current && gsap.to(ref.current, { scale: 1, duration: 0.15, ease: "back.out(3)" })} style={{ width: 28, height: 28, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", background: active ? (activeColor || "var(--fg)") : "transparent", color: active ? "var(--bg)" : "var(--fg-2)", transition: "all 0.15s ease" }}>
      {children}
    </button>
  )
}
