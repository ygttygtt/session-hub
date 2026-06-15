import { useState, useCallback } from "react"

interface Props {
  onSearch: (q: string) => void
}

export function SearchBar({ onSearch }: Props) {
  const [value, setValue] = useState("")

  const handleKey = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") onSearch(value)
      if (e.key === "Escape") { setValue(""); onSearch("") }
    },
    [value, onSearch]
  )

  return (
    <input
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKey}
      placeholder="Search sessions..."
      className="px-3 py-1.5 rounded-md text-sm outline-none w-48"
      style={{ background: "var(--bg-secondary)", color: "var(--text-primary)", border: "1px solid var(--border)" }}
    />
  )
}
