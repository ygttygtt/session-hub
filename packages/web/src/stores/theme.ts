import { create } from "zustand"

interface ThemeStore {
  dark: boolean
  toggle: () => void
}

const saved = typeof localStorage !== "undefined" && localStorage.getItem("theme") === "dark"
const prefersDark = typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches

export const useThemeStore = create<ThemeStore>((set) => ({
  dark: saved || (!localStorage.getItem("theme") && prefersDark),
  toggle: () =>
    set((state) => {
      const next = !state.dark
      document.documentElement.classList.toggle("dark", next)
      localStorage.setItem("theme", next ? "dark" : "light")
      return { dark: next }
    }),
}))

if (saved || (!localStorage.getItem("theme") && prefersDark)) {
  document.documentElement.classList.add("dark")
}