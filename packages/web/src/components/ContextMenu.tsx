import { useEffect, useRef } from "react"
import gsap from "gsap"

export interface ContextMenuItem {
  label: string
  icon?: React.ReactNode
  destructive?: boolean
  disabled?: boolean
  separator?: boolean
  onClick?: () => void
}

interface Props {
  x: number
  y: number
  items: ContextMenuItem[]
  onClose: () => void
}

export function ContextMenu({ x, y, items, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current) {
      // Clamp position to viewport
      const rect = ref.current.getBoundingClientRect()
      const vw = window.innerWidth
      const vh = window.innerHeight
      if (x + rect.width > vw) ref.current.style.left = `${vw - rect.width - 8}px`
      if (y + rect.height > vh) ref.current.style.top = `${vh - rect.height - 8}px`
    }
  }, [x, y])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    const handleKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    // Delay to avoid immediate close from the same right-click
    const timer = setTimeout(() => {
      document.addEventListener("mousedown", handleClick)
      document.addEventListener("keydown", handleKey)
    }, 0)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("mousedown", handleClick)
      document.removeEventListener("keydown", handleKey)
    }
  }, [onClose])

  return (
    <div ref={ref} className="context-menu" style={{ left: x, top: y }}>
      {items.map((item, i) =>
        item.separator ? (
          <div key={i} className="context-menu-sep" />
        ) : (
          <div
            key={i}
            className={`context-menu-item${item.destructive ? " destructive" : ""}`}
            style={{ opacity: item.disabled ? 0.4 : 1, pointerEvents: item.disabled ? "none" : "auto" }}
            onClick={() => { item.onClick?.(); onClose() }}
          >
            {item.icon && <span style={{ width: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{item.icon}</span>}
            {item.label}
          </div>
        )
      )}
    </div>
  )
}
