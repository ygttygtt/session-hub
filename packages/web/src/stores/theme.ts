import { create } from "zustand"

interface ThemeStore {
  dark: boolean
  toggle: () => void
}

const saved = localStorage.getItem("theme")
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
const initial = saved ? saved === "dark" : prefersDark

export const useThemeStore = create<ThemeStore>((set) => ({
  dark: initial,
  toggle: () =>
    set((state) => {
      const next = !state.dark
      document.documentElement.setAttribute("data-theme", next ? "dark" : "")
      localStorage.setItem("theme", next ? "dark" : "light")
      return { dark: next }
    }),
}))

if (initial) {
  document.documentElement.setAttribute("data-theme", "dark")
}
