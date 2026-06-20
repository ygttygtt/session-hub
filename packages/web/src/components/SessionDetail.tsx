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
  const resumeRef = useRef<HTMLButtonElement>(null)
  const deleteRef = useRef<HTMLButtonElement>(null)

  useEffect(() => { if (hdrRef.current) gsap.fromTo(hdrRef.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.25, ease: "power3.out" }) }, [session?.id])
  useEffect(() => { if (msgsRef.current?.children.length) gsap.fromTo(Array.from(msgsRef.current.children), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.12, stagger: 0.02, ease: "power2.out" }) }, [messages])

  const openExplorer = () => session && fetch("/api/open-explorer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: session.projectPath }) })

  if (!session) return (
    <div style={{ padding: "12px 12px 12px 0", height: "100%" }}>
      <div style={{ height: "100%", borderRadius: 12, background: "var(--bg-1)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, background: "var(--bg-2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--fg-2)" strokeWidth="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
        </div>
        <span style={{ color: "var(--fg-2)", fontSize: 14 }}>选择一个会话</span>
      </div>
    </div>
  )

  return (
    <div style={{ padding: "12px 12px 12px 0", height: "100%" }}>
      <div style={{ height: "100%", borderRadius: 12, background: "var(--bg-1)", border: "1px solid var(--border)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Header */}
        <div ref={hdrRef} style={{ padding: "18px 20px 14px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 style={{ margin: "0 0 8px", fontSize: 17, fontWeight: 600, lineHeight: 1.3, color: "var(--fg)" }}>{session.title}</h2>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <Pill color={getToolColor(session.tool)}>{session.tool.toUpperCase()}</Pill>
                <Pill muted>{session.messageCount} 条消息</Pill>
                <Pill muted>{new Date(session.createdAt).toLocaleDateString()}</Pill>
                {adminMode && <Pill color="var(--destructive)">管理员</Pill>}
                {skipPermissions && <Pill color="var(--fg-2)">跳过权限</Pill>}
              </div>
              <div onClick={openExplorer} title="在资源管理器中打开" style={{ marginTop: 10, fontSize: 12, color: "var(--fg-1)", fontFamily: "ui-monospace, monospace", padding: "7px 12px", borderRadius: 8, background: "var(--bg)", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", transition: "background 0.12s ease", border: "1px solid var(--border)" }} onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-2)")} onMouseLeave={(e) => (e.currentTarget.style.background = "var(--bg)")}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
                {session.projectPath}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0, paddingTop: 4 }}>
              <button ref={resumeRef} onClick={onResume} onMouseDown={() => resumeRef.current && gsap.to(resumeRef.current, { scale: 0.94, duration: 0.06 })} onMouseUp={() => resumeRef.current && gsap.to(resumeRef.current, { scale: 1, duration: 0.15, ease: "back.out(2)" })} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 18px", borderRadius: 10, fontSize: 13, fontWeight: 600, background: "var(--fg)", color: "var(--bg)", transition: "opacity 0.1s ease" }} onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")} onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M2 1v10l8-5z" /></svg>
                恢复
              </button>
              <button ref={deleteRef} onClick={onDelete} onMouseDown={() => deleteRef.current && gsap.to(deleteRef.current, { scale: 0.94, duration: 0.06 })} onMouseUp={() => deleteRef.current && gsap.to(deleteRef.current, { scale: 1, duration: 0.15, ease: "back.out(2)" })} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 18px", borderRadius: 10, fontSize: 13, fontWeight: 600, background: "var(--destructive)", color: "var(--destructive-fg)", transition: "opacity 0.1s ease" }} onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")} onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}>
                删除
              </button>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div ref={msgsRef} style={{ flex: 1, overflowY: "auto", padding: "14px 20px" }}>
          {loading ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--fg-2)" }}>
                <div style={{ width: 16, height: 16, border: "2px solid var(--border)", borderTopColor: "var(--fg-2)", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />
                加载中...
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200, color: "var(--fg-2)" }}>暂无消息</div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} style={{ marginBottom: 8, padding: "11px 13px", borderRadius: 10, background: msg.role === "user" ? "var(--fg)" : "var(--bg)", color: msg.role === "user" ? "var(--bg)" : "var(--fg)", fontSize: 13, lineHeight: 1.65, border: msg.role === "user" ? "none" : "1px solid var(--border)" }}>
                <div style={{ fontSize: 10, fontWeight: 600, marginBottom: 3, opacity: 0.35, textTransform: "uppercase", letterSpacing: "0.06em" }}>{msg.role === "user" ? "你" : "助手"}</div>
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
  return <span style={{ padding: "2px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600, background: muted ? "var(--bg-2)" : (color || "var(--fg)"), color: muted ? "var(--fg-1)" : "var(--bg)", letterSpacing: "0.03em" }}>{children}</span>
}

function getToolColor(tool: string): string {
  return { mimo: "var(--tag-mimo)", claude: "var(--tag-cla)", codex: "var(--tag-codex)" }[tool] || "var(--fg)"
}
