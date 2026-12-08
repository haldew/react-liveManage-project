import { spawnSync } from 'node:child_process'

const steps = [
  ['lint', ['lint']],
  ['layers', ['check:layers']],
  ['typecheck', ['typecheck']],
  ['typecheck:node', ['typecheck:node']],
  ['format', ['format:check']],
  ['test', ['test']],
  ['spec', ['check-spec', '--', '--strict']],
  ['build', ['build']],
]

const started = Date.now()
for (const [name, args] of steps) {
  const stepStarted = Date.now()
  const result = spawnSync('pnpm', args, { stdio: 'inherit', shell: process.platform === 'win32' })
  const status = result.status === 0 ? 'PASS' : 'FAIL'
  console.log(`${status} ${name} ${Date.now() - stepStarted}ms`)
  if (result.status !== 0) {
    console.error(`verify FAILED at ${name} in ${Date.now() - started}ms`)
    process.exit(result.status ?? 1)
  }
}

console.log(`verify OK in ${Date.now() - started}ms`)
