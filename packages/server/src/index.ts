import express from "express"
import path from "node:path"
import cors from "cors"
import sessionsRouter from "./routes/sessions"

export function startServer(port = 3456, staticDir?: string): Promise<void> {
  const app = express()
  app.use(cors())
  app.use(express.json())
  app.use("/api", sessionsRouter)

  if (staticDir) {
    app.use(express.static(staticDir))
    app.get("*", (_req, res) => {
      res.sendFile(path.join(staticDir, "index.html"))
    })
  }

  return new Promise((resolve) => {
    app.listen(port, () => {
      console.log(`Session Manager API running on http://localhost:${port}`)
      resolve()
    })
  })
}

if (require.main === module) {
  startServer()
}
