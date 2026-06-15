import { app, BrowserWindow, shell } from "electron"
import path from "node:path"

const isDev = !app.isPackaged
const PORT = 3456

let mainWindow: BrowserWindow | null = null

async function startServer() {
  let startFn: (port: number, staticDir?: string) => Promise<void>

  if (isDev) {
    // Dev: use tsx to require the source directly
    const mod = require(path.join(__dirname, "..", "..", "server", "dist", "index.js"))
    startFn = mod.startServer
  } else {
    // Production: load from extraResources
    const serverPath = path.join(process.resourcesPath, "server", "index.js")
    const mod = require(serverPath)
    startFn = mod.startServer
  }

  let staticDir: string | undefined
  if (!isDev) {
    staticDir = path.join(process.resourcesPath, "web", "dist")
  }

  await startFn(PORT, staticDir)
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    title: "Session Manager",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  if (isDev) {
    mainWindow.loadURL("http://127.0.0.1:15173")
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadURL(`http://localhost:${PORT}`)
  }

  mainWindow.on("closed", () => {
    mainWindow = null
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: "deny" }
  })
}

app.whenReady().then(async () => {
  await startServer()
  createWindow()

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit()
})
