import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { setupServer } from 'msw/node'
import { z } from 'zod'
import { request, setAccessToken } from '@/core/http/request'
import { resetDb } from '@/core/http/mock/db'
import { handlers } from '@/core/http/mock/handlers'
import { airtimeApi } from './api'
import { validateAirtimeForm } from './form'

const server = setupServer(...handlers)
beforeAll(() => server.listen())
afterEach(() => {
  resetDb()
  setAccessToken()
})
afterAll(() => server.close())

async function login() {
  const { token } = await request('/auth/login', z.object({ token: z.string() }), {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@live-ops.test', password: 'Admin#Live01' }),
  })
  setAccessToken(token)
}

describe('场次模块集成', () => {
  it('REQ-AIR-001：结束时间必须晚于开始时间', () => {
    expect(
      validateAirtimeForm({
        streamerId: 'str_001',
        title: '错误窗口',
        startsAt: '2026-12-10T12:00:00.000Z',
        endsAt: '2026-12-10T11:00:00.000Z',
      }).success,
    ).toBe(false)
  })

  it('REQ-AIR-002：支持 scheduled 到 live 再到 ended', async () => {
    await login()
    expect((await airtimeApi.act('air_001', 'goLive')).status).toBe('live')
    expect((await airtimeApi.act('air_001', 'end')).status).toBe('ended')
  })

  it('REQ-AIR-003：重复开播返回业务错误', async () => {
    await login()
    await airtimeApi.act('air_001', 'goLive')
    const second = await airtimeApi.create({
      streamerId: 'str_001',
      title: '另一场',
      startsAt: '2026-12-10T13:00:00.000Z',
      endsAt: '2026-12-10T14:00:00.000Z',
    })
    await expect(airtimeApi.act(second.id, 'goLive')).rejects.toMatchObject({
      code: 'STREAMER_ALREADY_LIVE',
    })
  })

  it('REQ-AIR-004：非终态场次不可删除', async () => {
    await login()
    await expect(airtimeApi.remove('air_001')).rejects.toMatchObject({
      code: 'AIRTIME_NOT_TERMINAL',
    })
  })

  it('REQ-AIR-005：重叠窗口返回冲突', async () => {
    await login()
    await expect(
      airtimeApi.create({
        streamerId: 'str_001',
        title: '重叠场次',
        startsAt: '2026-12-10T11:00:00.000Z',
        endsAt: '2026-12-10T13:00:00.000Z',
      }),
    ).rejects.toMatchObject({ code: 'SCHEDULE_CONFLICT' })
  })
})
