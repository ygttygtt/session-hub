import { useRef, useEffect, useCallback } from "react"
import gsap from "gsap"
import type { ToolType } from "@session-manager/shared"

const tools: { id: ToolType | "all"; label: string; icon: string; color: string }[] = [
  { id: "all", label: "全部", icon: "◎", color: "var(--accent)" },
  { id: "mimo", label: "MiMo", icon: "◈", color: "var(--tag-mimo)" },
  { id: "claude", label: "Claude", icon: "◇", color: "var(--tag-cla)" },
  { id: "codex", label: "Codex", icon: "◆", color: "var(--tag-codex)" },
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
  viewMode: "tree" | "explorer"
  onToggleViewMode: () => void
  onDiscover?: () => void
}

export function Island(props: Props) {
  const { tool, onToolChange, searchQ, onSearch, dark, onToggleTheme, selectedCount, skipPermissions, onToggleSkipPermissions, adminMode, onToggleAdminMode, onBatchResume, onBatchDelete, onClearSelection, onSelectAll, viewMode, onToggleViewMode, onDiscover } = props
  const ref = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const containerRef = useRef<HTMLDivElement>(null)

  // Entrance animation
  useEffect(() => {
    if (!ref.current) return
    const tl = gsap.fromTo(ref.current, { y: -30, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.7)" })
    return () => { tl.kill() }
  }, [])

  // Position cursor to active tab with tool color
  const positionCursor = useCallback(() => {
    const container = containerRef.current
    const cursor = cursorRef.current
    const activeTool = tools.find((t) => t.id === tool)
    const activeTab = tabRefs.current.get(tool)
    if (!container || !cursor || !activeTab || !activeTool) return

    const cr = container.getBoundingClientRect()
    const tr = activeTab.getBoundingClientRect()
    gsap.to(cursor, {
      left: tr.left - cr.left,
      width: tr.width,
      opacity: 1,
      background: activeTool.color,
      duration: 0.3,
      ease: "back.out(1.5)",
      overwrite: "auto",
    })
  }, [tool])

  // Update cursor position when tool changes
  useEffect(() => { positionCursor() }, [tool, positionCursor])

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
        {/* Tool pills with cursor */}
        <div
          ref={containerRef}
          style={{ display: "flex", gap: 2, padding: 3, borderRadius: 12, background: "var(--bg-2)", position: "relative" }}
          onMouseLeave={() => positionCursor()}
        >
          {/* Animated cursor background */}
          <div
            ref={cursorRef}
            style={{
              position: "absolute",
              top: 3,
              height: "calc(100% - 6px)",
              borderRadius: 9,
              background: "var(--accent)",
              opacity: 0,
              pointerEvents: "none",
              zIndex: 0,
              transition: "background 0.15s ease",
            }}
          />
          {tools.map((t) => {
            const active = tool === t.id
            return (
              <button
                key={t.id}
                ref={(el) => { if (el) tabRefs.current.set(t.id, el) }}
                onClick={() => onToolChange(t.id)}
                onMouseEnter={() => {
                  const container = containerRef.current
                  const cursor = cursorRef.current
                  const tab = tabRefs.current.get(t.id)
                  if (!container || !cursor || !tab) return
                  const cr = container.getBoundingClientRect()
                  const tr = tab.getBoundingClientRect()
                  gsap.to(cursor, {
                    left: tr.left - cr.left,
                    width: tr.width,
                    opacity: t.id === tool ? 1 : 0.5,
                    background: t.color,
                    duration: 0.2,
                    ease: "power2.out",
                    overwrite: "auto",
                  })
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "5px 12px 7px",
                  borderRadius: 9,
                  fontSize: 12,
                  fontWeight: active ? 600 : 400,
                  background: "transparent",
                  color: active ? "#fff" : "var(--fg)",
                  position: "relative",
                  zIndex: 1,
                  transition: "color 0.2s ease",
                }}
              >
                <span style={{ fontSize: 10, marginRight: 4, opacity: active ? 1 : 0.5 }}>{t.icon}</span>
                {t.label}
                {/* Active indicator dot */}
                <div style={{
                  position: "absolute",
                  bottom: 2,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: active ? 16 : 0,
                  height: 3,
                  borderRadius: 2,
                  background: t.color,
                  opacity: active ? 1 : 0,
                  transition: "all 0.2s ease",
                }} />
              </button>
            )
          })}
        </div>

        <Sep />

        {/* Search */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 10, background: "var(--bg)", border: "1px solid var(--border)", minWidth: 130, transition: "border-color 0.15s ease" }} onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--fg-2)" strokeWidth="2.5"><circle cx="11" cy="11" r="7" /><path d="m21 21-4-4" /></svg>
          <input type="text" placeholder="搜索会话..." value={searchQ} onChange={(e) => onSearch(e.target.value)} style={{ border: "none", background: "transparent", color: "var(--fg)", outline: "none", width: 110, fontSize: 12 }} />
        </div>

        {/* View mode toggle */}
        <CircleBtn onClick={onToggleViewMode} title={viewMode === "tree" ? "切换到列表视图" : "切换到树形视图"}>
          {viewMode === "tree"
            ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>
            : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>}
        </CircleBtn>

        {/* Discover */}
        {onDiscover && (
          <CircleBtn onClick={onDiscover} title="发掘无用会话">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /><path d="M11 8v6M8 11h6" /></svg>
          </CircleBtn>
        )}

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
