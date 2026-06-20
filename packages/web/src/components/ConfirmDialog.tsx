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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel()
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onCancel])

  useEffect(() => {
    if (overlay.current) gsap.fromTo(overlay.current, { opacity: 0 }, { opacity: 1, duration: 0.15 })
    if (dialog.current) gsap.fromTo(dialog.current, { scale: 0.94, opacity: 0, y: 8 }, { scale: 1, opacity: 1, y: 0, duration: 0.25, ease: "back.out(1.5)" })
  }, [])

  return (
    <div ref={overlay} onClick={onCancel} style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.35)" }}>
      <div ref={dialog} onClick={(e) => e.stopPropagation()} style={{ background: "var(--bg)", borderRadius: 16, padding: "24px 28px", maxWidth: 340, width: "100%", border: "1px solid var(--border)" }}>
        <h3 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 600, color: "var(--fg)" }}>{title}</h3>
        <p style={{ margin: "0 0 22px", fontSize: 13, color: "var(--fg-1)" }}>{message}</p>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button onClick={onCancel} style={{ padding: "7px 16px", borderRadius: 8, fontSize: 13, fontWeight: 500, background: "var(--bg-1)", color: "var(--fg)", border: "1px solid var(--border)" }}>取消</button>
          <button ref={confirmRef} onClick={onConfirm} onMouseDown={() => confirmRef.current && gsap.to(confirmRef.current, { scale: 0.94, duration: 0.06 })} onMouseUp={() => confirmRef.current && gsap.to(confirmRef.current, { scale: 1, duration: 0.15, ease: "back.out(2)" })} style={{ padding: "7px 16px", borderRadius: 8, fontSize: 13, fontWeight: 500, background: "var(--destructive)", color: "var(--destructive-fg)" }}>删除</button>
        </div>
      </div>
    </div>
  )
}
