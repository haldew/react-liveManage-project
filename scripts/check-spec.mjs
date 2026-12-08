import { readdir, readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const idPattern = /\bREQ-[A-Z0-9]+-\d{3}\b/g

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name)
      return entry.isDirectory() ? filesUnder(path) : [path]
    }),
  )
  return nested.flat()
}

const requirementsPath = join(root, 'specs/requirements.md')
const requirementIds = new Set((await readFile(requirementsPath, 'utf8')).match(idPattern) ?? [])
const sourceFiles = await filesUnder(join(root, 'src'))
const e2eFiles = await filesUnder(join(root, 'e2e')).catch(() => [])
const testFiles = [...sourceFiles, ...e2eFiles].filter((file) => {
  const normalized = file.replaceAll('\\', '/')
  return (
    /\.(test|spec)\.(ts|tsx)$/.test(normalized) ||
    (normalized.includes('/e2e/') && extname(normalized) === '.ts')
  )
})

const references = new Map()
for (const file of testFiles) {
  for (const id of (await readFile(file, 'utf8')).match(idPattern) ?? []) {
    const files = references.get(id) ?? []
    files.push(file)
    references.set(id, files)
  }
}

const missing = [...requirementIds].filter((id) => !references.has(id))
const orphan = [...references.keys()].filter((id) => !requirementIds.has(id))
const strict = process.argv.includes('--strict')

if (orphan.length) console.error(`孤儿需求 ID（测试存在、规格不存在）：${orphan.join(', ')}`)
if (missing.length) console.error(`未被测试引用的需求 ID：${missing.join(', ')}`)
if (orphan.length || (strict && missing.length)) process.exit(1)

console.log(
  `spec trace OK: ${requirementIds.size - missing.length}/${requirementIds.size} requirements`,
)
