import { readdir, readFile } from 'node:fs/promises'
import { dirname, join, normalize, relative, resolve, sep } from 'node:path'

const root = resolve(new URL('..', import.meta.url).pathname)
const src = join(root, 'src')

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  return (
    await Promise.all(
      entries.map((entry) => {
        const path = join(directory, entry.name)
        return entry.isDirectory()
          ? sourceFiles(path)
          : /\.(ts|tsx)$/.test(entry.name)
            ? [path]
            : []
      }),
    )
  ).flat()
}

function classify(path) {
  const parts = relative(src, path).split(sep)
  if (parts[0] === 'app') return { layer: 'app' }
  if (parts[0] === 'pages') return { layer: 'pages' }
  if (parts[0] === 'ops') return { layer: 'ops', module: parts[1] }
  if (parts[0] === 'core') return { layer: 'core' }
  return undefined
}

function violation(importer, imported) {
  const from = classify(importer)
  const to = classify(imported)
  if (!from || !to) return undefined
  const rank = { core: 0, ops: 1, pages: 2, app: 3 }
  if (rank[to.layer] > rank[from.layer]) return `${from.layer} 不得依赖 ${to.layer}`
  if (from.layer === 'ops' && to.layer === 'ops' && from.module !== to.module)
    return `ops/${from.module} 不得依赖 ops/${to.module}`
  return undefined
}

const importPattern = /(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g
const failures = []
for (const file of await sourceFiles(src)) {
  const code = await readFile(file, 'utf8')
  for (const match of code.matchAll(importPattern)) {
    const specifier = match[1]
    if (!specifier.startsWith('@/') && !specifier.startsWith('.')) continue
    const target = specifier.startsWith('@/')
      ? join(src, specifier.slice(2))
      : normalize(resolve(dirname(file), specifier))
    const message = violation(file, target)
    if (message) failures.push(`${relative(root, file)}: ${message} (${specifier})`)
  }
}

const probes = [
  ['ops/airtimes/a.ts', 'ops/streamers/b.ts'],
  ['core/lib/a.ts', 'ops/streamers/b.ts'],
  ['pages/a.ts', 'app/router.tsx'],
  ['ops/streamers/a.ts', 'app/router.tsx'],
]
for (const [from, to] of probes) {
  if (!violation(join(src, from), join(src, to))) {
    failures.push(`负向探针未触发：${from} → ${to}`)
  }
}

if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}
console.log(
  `layer check OK: scanned ${(await sourceFiles(src)).length} files; 4 negative probes blocked`,
)
