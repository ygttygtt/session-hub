# Session Hub API & Frontend Conventions

## REST API

Base URL: `http://localhost:3456`

### Projects

```
GET /api/projects
Query: ?tool=mimo|claude|codex
Response: Project[]

Project {
  path: string        // e.g. "E:\MyProject"
  name: string        // e.g. "MyProject" (last segment)
  sessions: Session[]
}
```

### Sessions

```
GET /api/sessions
Query: ?project=<path>&tool=<tool>
Response: Session[]

Session {
  id: string
  tool: "mimo" | "claude" | "codex"
  title: string
  projectPath: string
  createdAt: number   // Unix timestamp ms
  updatedAt: number
  messageCount: number
  preview: string     // first ~120 chars of first message
}
```

### Messages

```
GET /api/sessions/:tool/:id/messages
Query: ?limit=20 (default 20)
Response: Message[]

Message {
  role: "user" | "assistant"
  content: string     // truncated to 500 chars
  timestamp: number
}
```

### Resume Session

```
POST /api/sessions/:tool/:id/resume
Body: { dangerouslySkipPermissions?: boolean, admin?: boolean }
Response: { ok: boolean, command: string, cwd: string }

Opens Windows Terminal + pwsh7 in the session's project directory.
```

### Delete Session

```
DELETE /api/sessions/:tool/:id
Response: { ok: boolean }
```

### Batch Operations

```
POST /api/sessions/batch/delete
Body: { sessions: Array<{ tool: string, id: string }> }
Response: { results: Array<{ tool, id, ok, error? }> }

POST /api/sessions/batch/resume
Body: { sessions: Array<{ tool, id }>, dangerouslySkipPermissions?: boolean, admin?: boolean }
Response: { results: Array<{ tool, id, ok, error? }> }
```

### Search

```
GET /api/search
Query: ?q=<keyword>
Response: Session[]
// Searches title, projectPath, preview
```

### Open in Explorer

```
POST /api/open-explorer
Body: { path: string }
Response: { ok: boolean }
```

---

## Frontend Architecture

### Tech Stack
- React 19 + TypeScript
- Vite (bundler)
- GSAP (animations)
- Zustand (theme store only)
- Tailwind CSS (base styles + utilities)
- Inline styles for component-specific styling

### Directory Structure

```
packages/web/src/
├── App.tsx                  # Root component, state management
├── main.tsx                 # Entry point
├── index.css                # CSS variables, Tailwind directives, keyframes
├── hooks/
│   └── useSessions.ts       # Data fetching hooks + API helpers
├── stores/
│   └── theme.ts             # Dark/light theme (Zustand)
└── components/
    ├── Island.tsx            # Top nav bar (tool tabs, search, toggles)
    ├── Sidebar.tsx           # Project tree view (left panel)
    ├── ExplorerView.tsx      # Windows Explorer-style view (folders + file list)
    ├── SessionCard.tsx       # Individual session card in sidebar
    ├── SessionDetail.tsx     # Right panel: session header + messages
    ├── ContextMenu.tsx       # Right-click context menu
    ├── ConfirmDialog.tsx     # Delete confirmation modal
    └── DiscoverView.tsx      # Find low-quality sessions
```

### Component API Reference

#### Island
```tsx
<Island
  tool={ToolType | "all"}           // Active tool filter
  onToolChange={(t) => void}
  searchQ={string}                  // Search query
  onSearch={(q) => void}
  dark={boolean}                    // Theme
  onToggleTheme={() => void}
  selectedCount={number}            // Batch selection count
  skipPermissions={boolean}         // Skip --dangerously-skip-permissions
  onToggleSkipPermissions={() => void}
  adminMode={boolean}               // Admin mode
  onToggleAdminMode={() => void}
  onBatchResume?={() => void}       // Batch actions (null = hidden)
  onBatchDelete?={() => void}
  onClearSelection?={() => void}
  onSelectAll?={() => void}
  viewMode={"tree" | "explorer"}    // View mode toggle
  onToggleViewMode={() => void}
  onDiscover?={() => void}          // Open discover panel
/>
```

#### Sidebar
```tsx
<Sidebar
  projects={Project[]}
  selectedId={string | null}        // "tool-id" format
  selectedSessions={Session[]}
  onSelect={(s) => void}
  onSelectSession={(s, checked) => void}
  onResume={(s) => void}
  onDelete={(s) => void}
  onContextMenu={(e, s) => void}
/>
```

#### ExplorerView
```tsx
<ExplorerView
  projects={Project[]}              // Folder view: shows projects as folders
  selectedId={string | null}
  selectedIds={Set<string>}
  onSelect={(s) => void}
  onCheck={(s, checked) => void}
  onResume={(s) => void}
  onDelete={(s) => void}
  onContextMenu={(e, s) => void}
/>
```

#### SessionDetail
```tsx
<SessionDetail
  session={Session | null}
  skipPermissions={boolean}
  adminMode={boolean}
  onResume={() => void}
  onDelete={() => void}
/>
```

#### DiscoverView
```tsx
<DiscoverView
  sessions={Session[]}              // All sessions to scan
  onBatchDelete={(sessions) => void}
  onClose={() => void}
/>
```

#### ContextMenu
```tsx
<ContextMenu
  x={number}                        // Position
  y={number}
  items={ContextMenuItem[]}         // Menu items
  onClose={() => void}
/>

ContextMenuItem {
  label: string
  icon?: React.ReactNode
  destructive?: boolean
  disabled?: boolean
  separator?: boolean
  onClick?: () => void
}
```

#### ConfirmDialog
```tsx
<ConfirmDialog
  title={string}
  message={string}
  onConfirm={() => void}
  onCancel={() => void}
/>
```

---

## Design Tokens (CSS Variables)

### Colors
```css
--bg: #fff          --fg: #1d1d1f
--bg-1: #f5f5f7     --fg-1: #6e6e73
--bg-2: #e8e8ed     --fg-2: #aeaeb2
--border: #d2d2d7

--accent: #0071e3   --accent-soft: rgba(0,113,227,0.1)
--destructive: #ff3b30 --destructive-soft: rgba(255,59,48,0.1)

--tag-mimo: #FF6900    (小米黄)
--tag-cla: #D97706     (Claude琥珀)
--tag-codex: #8B5CF6   (Codex蓝紫)
```

### Shadows
```css
--shadow-sm: 0 1px 2px rgba(0,0,0,0.04)
--shadow-md: 0 4px 12px rgba(0,0,0,0.06)
--shadow-lg: 0 8px 30px rgba(0,0,0,0.08)
```

### Glass Effect
```css
--glass-bg: rgba(255,255,255,0.72)
--glass-border: rgba(255,255,255,0.5)
```

### Radii
- Large panels: 14px
- Cards/buttons: 10px
- Small elements: 8-9px
- Badges: 4-6px

---

## Key Patterns

### Animation
- Use GSAP for all animations (not CSS transitions for complex sequences)
- `overwrite: "auto"` on all gsap.to() to prevent animation conflicts
- Entry animations: `opacity: 0, y: -8` → `opacity: 1, y: 0` with `stagger`
- Click feedback: `scale: 0.94` on mousedown, `back.out` on mouseup
- Panel transitions: `opacity + scale: 0.98` on session switch

### State Management
- React useState for all local state
- Zustand only for theme (global)
- No Redux, no Context API needed
- Data fetching via custom hooks (useSessions, useMessages)

### Error Handling
- All API calls wrapped in try/catch
- AbortController for race conditions (useMessages)
- res.ok checks on all fetch responses
- UI shows loading skeletons, not spinners

### Styling
- Inline styles for component-specific styles
- CSS variables for colors, shadows, glass effects
- Tailwind for base/reset styles only
- GSAP for hover/press animations (not CSS :hover for complex ones)
