import { useRef, useEffect } from "react"
import gsap from "gsap"
import type { Session } from "@session-manager/shared"
import { useMessages } from "../hooks/useSessions"

interface Props {
  session: Session | null
  skipPermissions: boolean
  adminMode: boolean
  onResume: () => void
  onDelete: () => void
}

export function SessionDetail({ session, skipPermissions, adminMode, onResume, onDelete }: Props) {
  const { messages, loading } = useMessages(session?.tool || "", session?.id || null)
  const msgsRef = useRef<HTMLDivElement>(null)
  const hdrRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const resumeRef = useRef<HTMLButtonElement>(null)
  const deleteRef = useRef<HTMLButtonElement>(null)

  // Panel + header entrance on session switch
  useEffect(() => {
    if (!session) return
    if (panelRef.current) gsap.fromTo(panelRef.current, { opacity: 0.6, scale: 0.98 }, { opacity: 1, scale: 1, duration: 0.25, ease: "power2.out" })
    if (hdrRef.current) gsap.fromTo(hdrRef.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(1.3)" })
    // Scroll messages to top
    if (msgsRef.current) msgsRef.current.scrollTop = 0
  }, [session?.id])

  // Messages staggered entrance
  useEffect(() => {
    if (!msgsRef.current?.children.length) return
    gsap.fromTo(Array.from(msgsRef.current.children), { opacity: 0, y: 10, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.2, stagger: 0.03, ease: "back.out(1.2)" })
  }, [messages])

  const openExplorer = () => session && fetch("/api/open-explorer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: session.projectPath }) })

  if (!session) return (
    <div style={{ padding: "10px 10px 10px 0", height: "100%" }}>
      <div style={{ height: "100%", borderRadius: 14, background: "var(--bg-1)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 14 }}>
        <div style={{ width: 60, height: 60, borderRadius: 16, background: "var(--bg-2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--fg-2)" strokeWidth="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
        </div>
        <span style={{ color: "var(--fg-2)", fontSize: 13, fontWeight: 500 }}>选择一个会话查看详情</span>
      </div>
    </div>
  )

  return (
    <div style={{ padding: "10px 10px 10px 0", height: "100%" }}>
      <div ref={panelRef} style={{ height: "100%", borderRadius: 14, background: "var(--bg-1)", border: "1px solid var(--border)", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "var(--shadow-sm)" }}>
        {/* Header */}
        <div ref={hdrRef} style={{ padding: "18px 22px 16px", borderBottom: "1px solid var(--border)", flexShrink: 0, background: "var(--bg-1)" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 style={{ margin: "0 0 10px", fontSize: 18, fontWeight: 700, lineHeight: 1.35, color: "var(--fg)" }}>{session.title}</h2>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                <Pill color={getToolColor(session.tool)}>{session.tool.toUpperCase()}</Pill>
                <Pill muted>💬 {session.messageCount} 条消息</Pill>
                <Pill muted>📅 {new Date(session.createdAt).toLocaleDateString("zh-CN")}</Pill>
                {adminMode && <Pill color="var(--destructive)">⚡ 管理员</Pill>}
                {skipPermissions && <Pill color="var(--fg-2)">🔓 跳过权限</Pill>}
              </div>
              <div onClick={openExplorer} title="在资源管理器中打开" style={{ marginTop: 12, fontSize: 12, color: "var(--fg-1)", fontFamily: "ui-monospace, 'SF Mono', monospace", padding: "8px 14px", borderRadius: 10, background: "var(--bg)", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", transition: "all 0.15s ease", border: "1px solid var(--border)" }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.background = "var(--accent-soft)" }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.background = "var(--bg)" }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
                {session.projectPath}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0, paddingTop: 4 }}>
              <button ref={resumeRef} onClick={onResume} onMouseDown={() => resumeRef.current && gsap.to(resumeRef.current, { scale: 0.94, duration: 0.06 })} onMouseUp={() => resumeRef.current && gsap.to(resumeRef.current, { scale: 1, duration: 0.2, ease: "back.out(2)" })} style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "9px 20px", borderRadius: 11, fontSize: 13, fontWeight: 600, background: "var(--fg)", color: "var(--bg)", transition: "all 0.15s ease", boxShadow: "var(--shadow-sm)" }} onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")} onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M2 1v10l8-5z" /></svg>
                恢复
              </button>
              <button ref={deleteRef} onClick={onDelete} onMouseDown={() => deleteRef.current && gsap.to(deleteRef.current, { scale: 0.94, duration: 0.06 })} onMouseUp={() => deleteRef.current && gsap.to(deleteRef.current, { scale: 1, duration: 0.2, ease: "back.out(2)" })} style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "9px 20px", borderRadius: 11, fontSize: 13, fontWeight: 600, background: "var(--destructive-soft)", color: "var(--destructive)", transition: "all 0.15s ease" }} onMouseEnter={(e) => { e.currentTarget.style.background = "var(--destructive)"; e.currentTarget.style.color = "var(--destructive-fg)" }} onMouseLeave={(e) => { e.currentTarget.style.background = "var(--destructive-soft)"; e.currentTarget.style.color = "var(--destructive)" }}>
                删除
              </button>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div ref={msgsRef} style={{ flex: 1, overflowY: "auto", padding: "16px 22px" }}>
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "4px 0" }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ padding: "12px 14px", borderRadius: 12, background: "var(--bg-2)", height: i === 1 ? 48 : 64, animation: "pulse 1.5s ease-in-out infinite", animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200, flexDirection: "column", gap: 10, animation: "fadeIn 0.3s ease" }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: "var(--bg-2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--fg-2)" strokeWidth="1.5" opacity={0.5}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
              </div>
              <span style={{ color: "var(--fg-2)", fontSize: 12, fontWeight: 500 }}>暂无消息</span>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} style={{
                marginBottom: 10,
                padding: "12px 14px",
                borderRadius: 12,
                background: msg.role === "user" ? "var(--fg)" : "var(--bg)",
                color: msg.role === "user" ? "var(--bg)" : "var(--fg)",
                fontSize: 13,
                lineHeight: 1.7,
                border: msg.role === "user" ? "none" : "1px solid var(--border)",
                boxShadow: msg.role === "user" ? "var(--shadow-sm)" : "none",
                maxWidth: "92%",
                marginLeft: msg.role === "user" ? "auto" : 0,
              }}>
                <div style={{ fontSize: 10, fontWeight: 700, marginBottom: 4, opacity: 0.4, textTransform: "uppercase", letterSpacing: "0.08em" }}>{msg.role === "user" ? "You" : "Assistant"}</div>
                <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{msg.content}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function Pill({ children, color, muted }: { children: React.ReactNode; color?: string; muted?: boolean }) {
  return <span style={{ padding: "3px 9px", borderRadius: 7, fontSize: 10, fontWeight: 600, background: muted ? "var(--bg-2)" : (color || "var(--fg)"), color: muted ? "var(--fg-1)" : "var(--bg)", letterSpacing: "0.03em", display: "inline-flex", alignItems: "center", gap: 4 }}>{children}</span>
}

function getToolColor(tool: string): string {
  return { mimo: "var(--tag-mimo)", claude: "var(--tag-cla)", codex: "var(--tag-codex)" }[tool] || "var(--fg)"
}
