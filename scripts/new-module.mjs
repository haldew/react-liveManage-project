import { access, mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const name = process.argv[2]
if (!name || !/^[a-z][a-z0-9-]*$/.test(name)) {
  console.error('用法：pnpm new-module -- <kebab-case-name>')
  process.exit(1)
}

const root = resolve(new URL('..', import.meta.url).pathname)
const directory = join(root, 'src', 'ops', name)
try {
  await access(directory)
  console.error(`模块已存在：src/ops/${name}`)
  process.exit(1)
} catch {
  await mkdir(directory, { recursive: true })
}

const pascal = name
  .split('-')
  .map((part) => part[0].toUpperCase() + part.slice(1))
  .join('')
const files = {
  'schema.ts': `// 在 core/http/contracts.ts 定义契约后从这里重导出。\nexport type ${pascal} = { id: string }\n`,
  'api.ts': `import { request } from '@/core/http/request'\nimport { z } from 'zod'\n\nexport const list${pascal} = () => request('/${name}', z.object({ items: z.array(z.unknown()) }))\n`,
  'hooks.ts': `// 使用 TanStack Query 包装 api.ts；不要在 hook 中直接 fetch。\nexport const ${name.replaceAll('-', '')}QueryKey = ['${name}'] as const\n`,
  'columns.tsx': `// 在此导出 Ant Design Table 的类型安全列定义。\nexport const columns = []\n`,
  'form.ts': `// 在此放表单值到 API payload 的纯转换函数。\nexport const toPayload = (value: unknown) => value\n`,
  'index.ts': `export * from './api'\nexport * from './schema'\n`,
  [`${name}.test.tsx`]: `import { describe, it } from 'vitest'\n\ndescribe('${name}', () => {\n  it.todo('先在 specs/requirements.md 新增 REQ-<MODULE>-001，再用真实 ID 替换本说明')\n})\n`,
}

await Promise.all(
  Object.entries(files).map(([file, content]) => writeFile(join(directory, file), content, 'utf8')),
)
console.log(`已创建 src/ops/${name}（${Object.keys(files).length} 个文件）`)
console.log('下一步：契约 → 需求 ID 测试 → handler/seed → 注册路由 → 页面 → pnpm verify')
