import { useEffect, useRef } from "react"
import gsap from "gsap"

interface Props {
  title: string
  message: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ title, message, onConfirm, onCancel }: Props) {
  const overlay = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel()
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onCancel])

  useEffect(() => {
    if (overlay.current) gsap.fromTo(overlay.current, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power2.out" })
    if (dialog.current) gsap.fromTo(dialog.current, { scale: 0.9, opacity: 0, y: 16 }, { scale: 1, opacity: 1, y: 0, duration: 0.35, ease: "back.out(1.7)" })
  }, [])

  return (
    <div ref={overlay} onClick={onCancel} style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)" }}>
      <div ref={dialog} onClick={(e) => e.stopPropagation()} style={{ background: "var(--bg)", borderRadius: 18, padding: "28px 32px", maxWidth: 360, width: "100%", border: "1px solid var(--border)", boxShadow: "var(--shadow-lg)" }}>
        <h3 style={{ margin: "0 0 8px", fontSize: 16, fontWeight: 700, color: "var(--fg)" }}>{title}</h3>
        <p style={{ margin: "0 0 24px", fontSize: 13, color: "var(--fg-1)", lineHeight: 1.6 }}>{message}</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button ref={cancelRef} onClick={onCancel} onMouseDown={() => cancelRef.current && gsap.to(cancelRef.current, { scale: 0.95, duration: 0.05 })} onMouseUp={() => cancelRef.current && gsap.to(cancelRef.current, { scale: 1, duration: 0.15, ease: "back.out(2)" })} style={{ padding: "8px 18px", borderRadius: 10, fontSize: 13, fontWeight: 600, background: "var(--bg-1)", color: "var(--fg)", border: "1px solid var(--border)", transition: "all 0.12s ease" }} onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-2)")} onMouseLeave={(e) => (e.currentTarget.style.background = "var(--bg-1)")}>取消</button>
          <button ref={confirmRef} onClick={onConfirm} onMouseDown={() => confirmRef.current && gsap.to(confirmRef.current, { scale: 0.95, duration: 0.05 })} onMouseUp={() => confirmRef.current && gsap.to(confirmRef.current, { scale: 1, duration: 0.2, ease: "back.out(2)" })} style={{ padding: "8px 18px", borderRadius: 10, fontSize: 13, fontWeight: 600, background: "var(--destructive)", color: "var(--destructive-fg)", transition: "all 0.12s ease", boxShadow: "0 2px 8px rgba(255,59,48,0.3)" }} onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.9")} onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}>删除</button>
        </div>
      </div>
    </div>
  )
}
