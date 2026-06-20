const fs = require("fs")
const path = require("path")

const src = path.join(__dirname, "..", "..", "server", "node_modules")
const dest = path.join(__dirname, "..", "..", "server", "node_modules_resolved")

// Track copied directories to avoid infinite loops
const copied = new Set()

function copySync(src, dest) {
  // Resolve symlinks to get the real path
  let realSrc
  try {
    realSrc = fs.lstatSync(src).isSymbolicLink() ? fs.realpathSync(src) : src
  } catch {
    return // Skip if we can't stat the file
  }

  // Prevent infinite loops from circular symlinks
  if (copied.has(realSrc)) return
  copied.add(realSrc)

  const stat = fs.lstatSync(realSrc)
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true })
    for (const entry of fs.readdirSync(realSrc)) {
      if (entry === ".bin" || entry === ".modules.yaml") continue
      copySync(path.join(realSrc, entry), path.join(dest, entry))
    }
  } else {
    fs.copyFileSync(realSrc, dest)
  }
}

// First copy the main node_modules
console.log("Resolving pnpm symlinks for server node_modules...")
if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true })
copySync(src, dest)

// Then copy all dependencies from .pnpm to ensure transitive deps are included
const pnpmDir = path.join(__dirname, "..", "..", "..", "node_modules", ".pnpm")
if (fs.existsSync(pnpmDir)) {
  console.log("Copying transitive dependencies from .pnpm...")
  for (const entry of fs.readdirSync(pnpmDir)) {
    const entryPath = path.join(pnpmDir, entry, "node_modules")
    if (!fs.existsSync(entryPath)) continue
    for (const pkg of fs.readdirSync(entryPath)) {
      if (pkg.startsWith(".")) continue
      const pkgSrc = path.join(entryPath, pkg)
      const pkgDest = path.join(dest, pkg)
      if (!fs.existsSync(pkgDest)) {
        copySync(pkgSrc, pkgDest)
      }
    }
  }
}

console.log("Done:", dest)
