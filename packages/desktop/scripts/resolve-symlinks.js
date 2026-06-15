const fs = require("fs")
const path = require("path")

const src = path.join(__dirname, "..", "..", "server", "node_modules")
const dest = path.join(__dirname, "..", "..", "server", "node_modules_resolved")

function copySync(src, dest) {
  const stat = fs.lstatSync(src)
  if (stat.isSymbolicLink()) {
    const real = fs.realpathSync(src)
    copySync(real, dest)
  } else if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true })
    for (const entry of fs.readdirSync(src)) {
      if (entry === ".bin" || entry === ".pnpm" || entry === ".modules.yaml") continue
      copySync(path.join(src, entry), path.join(dest, entry))
    }
  } else {
    fs.copyFileSync(src, dest)
  }
}

console.log("Resolving pnpm symlinks for server node_modules...")
if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true })
copySync(src, dest)
console.log("Done:", dest)
