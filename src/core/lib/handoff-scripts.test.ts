import { spawnSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = resolve(process.cwd())

function runNode(script: string, args: string[]) {
  return spawnSync(process.execPath, [join(root, 'scripts', script), ...args], {
    cwd: root,
    encoding: 'utf8',
  })
}

describe('Handoff 脚本抽检', () => {
  it('REQ-HANDOFF-001：add-field 输出检查单与 verify 提示', () => {
    const result = runNode('add-field.mjs', ['streamers', 'tier', 'S|A|B'])
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('字段变更检查单')
    expect(result.stdout).toContain('REQ-HANDOFF-001')
    expect(result.stdout).toContain('pnpm verify')
  })

  it('REQ-HANDOFF-001：new-module 拒绝非法模块名', () => {
    const result = runNode('new-module.mjs', ['Bad Name'])
    expect(result.status).not.toBe(0)
    expect(result.stderr + result.stdout).toMatch(/用法|非法|module/i)
  })
})
