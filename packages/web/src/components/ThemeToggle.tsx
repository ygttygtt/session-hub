import { useThemeStore } from "../stores/theme"

export function ThemeToggle() {
  const { dark, toggle } = useThemeStore()
  return (
    <button onClick={toggle} className="p-2 rounded-md text-lg" style={{ color: "var(--text-secondary)" }}>
      {dark ? "☀️" : "🌙"}
    </button>
  )
}
