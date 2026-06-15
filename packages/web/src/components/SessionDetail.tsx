import type { Session } from "@session-manager/shared"
import { useMessages } from "../hooks/useSessions"

interface Props {
  session: Session | null
  onDelete: () => void
  onResume: () => void
}

export function SessionDetail({ session, onDelete, onResume }: Props) {
  const { messages, loading } = useMessages(session?.tool || "", session?.id || null)

  if (!session) {
    return (
      <div className="flex items-center justify-center h-full text-sm" style={{ color: "var(--text-secondary)" }}>
        Select a session to view details
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b" style={{ borderColor: "var(--border)" }}>
        <h2 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>{session.title}</h2>
        <div className="flex gap-4 mt-2 text-xs" style={{ color: "var(--text-secondary)" }}>
          <span>Tool: {session.tool}</span>
          <span>Created: {new Date(session.createdAt).toLocaleString()}</span>
          <span>Updated: {new Date(session.updatedAt).toLocaleString()}</span>
          <span>Messages: {session.messageCount}</span>
        </div>
        <div className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
          Path: {session.projectPath}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="text-sm" style={{ color: "var(--text-secondary)" }}>Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-sm" style={{ color: "var(--text-secondary)" }}>No messages to preview</div>
        ) : (
          messages.map((msg, i) => (
            <div
              key={i}
              className="rounded-lg p-3 text-sm"
              style={{
                background: msg.role === "user" ? "var(--accent)" : "var(--bg-secondary)",
                color: msg.role === "user" ? "#fff" : "var(--text-primary)",
              }}
            >
              <div className="text-xs font-medium mb-1 opacity-70">
                {msg.role === "user" ? "You" : "Assistant"}
              </div>
              <div className="whitespace-pre-wrap break-words">{msg.content}</div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t flex gap-2" style={{ borderColor: "var(--border)" }}>
        <button
          onClick={onResume}
          className="px-4 py-2 rounded-md text-sm font-medium text-white"
          style={{ background: "var(--accent)" }}
        >
          ▶ Restore in Terminal
        </button>
        <button
          onClick={onDelete}
          className="px-4 py-2 rounded-md text-sm font-medium text-white"
          style={{ background: "var(--danger)" }}
        >
          🗑 Delete
        </button>
      </div>
    </div>
  )
}
