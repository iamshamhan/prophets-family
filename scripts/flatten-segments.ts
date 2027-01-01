// On Windows, Next 16.5 exports page data to "__next.p/$d$id/__PAGE__.txt", while browsers
// ask for "__next.p.$d$id.__PAGE__.txt". This moves the files to the names that are asked for.
// On Vercel (Linux) they are already right, so it does nothing.
import { existsSync, readdirSync, renameSync, rmSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const out = 'out'
if (existsSync(out)) {
  const folders = readdirSync(out, { recursive: true, withFileTypes: true })
    .filter(e => e.isDirectory() && e.name.startsWith('__next.'))
    .map(e => ({ parent: e.parentPath, path: join(e.parentPath, e.name) }))
  for (const { parent, path } of folders) {
    for (const f of readdirSync(path, { recursive: true, withFileTypes: true }).filter(e => e.isFile())) {
      const from = join(f.parentPath, f.name)
      renameSync(from, join(parent, relative(parent, from).split(sep).join('.')))
    }
    rmSync(path, { recursive: true })
  }
}
