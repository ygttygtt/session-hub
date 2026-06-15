interface Props {
  message: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ message, onConfirm, onCancel }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.5)" }}>
      <div className="rounded-lg p-6 max-w-sm w-full shadow-xl" style={{ background: "var(--bg-primary)", border: "1px solid var(--border)" }}>
        <p className="text-sm mb-4" style={{ color: "var(--text-primary)" }}>{message}</p>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="px-3 py-1.5 rounded-md text-sm" style={{ color: "var(--text-secondary)" }}>
            Cancel
          </button>
          <button onClick={onConfirm} className="px-3 py-1.5 rounded-md text-sm text-white" style={{ background: "var(--danger)" }}>
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
