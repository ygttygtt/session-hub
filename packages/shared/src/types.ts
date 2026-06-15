export type ToolType = "mimo" | "claude" | "codex"

export interface Session {
  id: string
  tool: ToolType
  title: string
  projectPath: string
  createdAt: number
  updatedAt: number
  messageCount: number
  preview: string
}

export interface Project {
  path: string
  name: string
  sessions: Session[]
}

export interface Message {
  role: "user" | "assistant"
  content: string
  timestamp: number
}
