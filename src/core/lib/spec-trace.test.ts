import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = resolve(process.cwd())
const idPattern = /\bREQ-[A-Z0-9]+-\d{3}\b/g

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  })
}

describe('Spec-Trace 门禁抽检', () => {
  it('REQ-HANDOFF-001：规格中的 REQ 均能在测试文件中找到引用', () => {
    const requirements = readFileSync(join(root, 'specs/requirements.md'), 'utf8')
    const ids = [...new Set(requirements.match(idPattern) ?? [])]
    expect(ids.length).toBeGreaterThan(0)

    const testFiles = walk(join(root, 'src')).filter((file) =>
      /\.(test|spec)\.(ts|tsx)$/.test(file),
    )
    const blob = testFiles.map((file) => readFileSync(file, 'utf8')).join('\n')
    const missing = ids.filter((id) => !blob.includes(id))
    expect(missing).toEqual([])
  })

  it('测试中不应出现规格未声明的孤儿 REQ ID', () => {
    const requirements = readFileSync(join(root, 'specs/requirements.md'), 'utf8')
    const known = new Set(requirements.match(idPattern) ?? [])
    const testFiles = walk(join(root, 'src')).filter((file) =>
      /\.(test|spec)\.(ts|tsx)$/.test(file),
    )
    const orphans = new Set<string>()
    for (const file of testFiles) {
      for (const id of readFileSync(file, 'utf8').match(idPattern) ?? []) {
        if (!known.has(id)) orphans.add(id)
      }
    }
    expect([...orphans]).toEqual([])
  })
})
