import { access, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const [moduleName, field, type, option] = process.argv.slice(2)
if (!moduleName || !field || !type || !/^[a-z][a-zA-Z0-9]*$/.test(field)) {
  console.error('用法：pnpm add-field -- <module> <field> <type> [--write-test]')
  process.exit(1)
}

const root = resolve(new URL('..', import.meta.url).pathname)
const moduleDirectory = join(root, 'src', 'ops', moduleName)
try {
  await access(moduleDirectory)
} catch {
  console.error(`模块不存在：src/ops/${moduleName}`)
  process.exit(1)
}

console.log(`字段变更检查单：${moduleName}.${field}: ${type}`)
console.log('1. 更新 specs/requirements.md；为行为分配稳定 REQ ID')
console.log('2. 修改 core/http/contracts.ts（必填性、默认值、兼容策略）')
console.log('3. 先补契约失败测试，再更新 seed 与 handler')
console.log(`4. 更新 ops/${moduleName} 的 schema 重导出、表单、列和 API payload`)
console.log('5. 检查中文文案与 viewer 权限，运行 pnpm verify')
console.log('REQ-HANDOFF-001 要求：不要复制 schema，不要绕过 handler 直接改 db')

if (option === '--write-test') {
  const testPath = join(moduleDirectory, `${field}.handoff.test.ts`)
  await writeFile(
    testPath,
    `import { describe, it } from 'vitest'\n\ndescribe('${moduleName}.${field}', () => {\n  it.todo('REQ-HANDOFF-001：补充合法值、非法值和兼容数据断言')\n})\n`,
    { encoding: 'utf8', flag: 'wx' },
  )
  console.log(`已创建测试提示：src/ops/${moduleName}/${field}.handoff.test.ts`)
} else {
  console.log('提示：追加 --write-test 可生成带 REQ-HANDOFF-001 的测试骨架')
}
