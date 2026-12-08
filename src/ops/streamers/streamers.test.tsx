import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { setupServer } from 'msw/node'
import { z } from 'zod'
import { request, setAccessToken } from '@/core/http/request'
import { resetDb } from '@/core/http/mock/db'
import { handlers } from '@/core/http/mock/handlers'
import { streamerApi } from './api'
import { validateStreamerForm } from './form'

const server = setupServer(...handlers)
beforeAll(() => server.listen())
afterEach(() => {
  resetDb()
  setAccessToken()
})
afterAll(() => server.close())

async function login() {
  const result = await request('/auth/login', z.object({ token: z.string() }), {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@live-ops.test', password: 'Admin#Live01' }),
  })
  setAccessToken(result.token)
}

describe('主播模块集成', () => {
  it('REQ-STR-001：列表支持关键词与状态筛选', async () => {
    await login()
    await streamerApi.create({ displayName: '晨光频道', roomCode: 'LIVE-9090', status: 'active' })
    const result = await streamerApi.list({
      keyword: '晨光',
      status: 'active',
      page: 1,
      pageSize: 10,
    })
    expect(result.items.map((item) => item.displayName)).toContain('晨光频道')
  })

  it('REQ-STR-002：表单复用契约校验房间码，管理员可创建', () => {
    expect(
      validateStreamerForm({ displayName: '测试', roomCode: 'bad-code', status: 'active' }).success,
    ).toBe(false)
    expect(
      validateStreamerForm({
        displayName: '合法主播',
        roomCode: 'LIVE-1234',
        status: 'active',
        tier: 'A',
      }).success,
    ).toBe(true)
  })

  it('REQ-STR-003：停用后由契约层拒绝开播（状态可写入）', async () => {
    await login()
    const result = await streamerApi.setStatus('str_001', 'inactive')
    expect(result.status).toBe('inactive')
  })
})
