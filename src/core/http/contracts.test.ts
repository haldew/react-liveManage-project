import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { setupServer } from 'msw/node'
import { airtimeSchema, streamerSchema } from './contracts'
import { resetDb } from './mock/db'
import { handlers } from './mock/handlers'

const server = setupServer(...handlers)
const api = (path: string, init?: RequestInit) => fetch(`http://localhost/api${path}`, init)

async function login(email = 'admin@live-ops.test', password = 'Admin#Live01') {
  const response = await api('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const body = (await response.json()) as { token: string }
  return { Authorization: `Bearer ${body.token}`, 'Content-Type': 'application/json' }
}

beforeAll(() => server.listen())
afterEach(() => {
  server.resetHandlers()
  resetDb()
})
afterAll(() => server.close())

describe('直播运营 HTTP 契约', () => {
  it('REQ-STR-001：主播响应符合唯一 Zod 契约', () => {
    expect(
      streamerSchema.safeParse({
        id: 'str_demo',
        displayName: '示例主播',
        roomCode: 'LIVE-1234',
        status: 'active',
        tier: 'S',
        createdAt: '2026-12-01T00:00:00.000Z',
        updatedAt: '2026-12-01T00:00:00.000Z',
      }).success,
    ).toBe(true)
  })

  it('REQ-STR-002：管理员可创建主播并在列表读取', async () => {
    const headers = await login()
    const created = await api('/streamers', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        displayName: '晨光频道',
        roomCode: 'ROOM9000',
        status: 'active',
        tier: 'A',
      }),
    })
    expect(created.status).toBe(201)
    expect(streamerSchema.safeParse(await created.json()).success).toBe(true)
    const listed = await api('/streamers', { headers })
    expect(((await listed.json()) as { items: unknown[] }).items).toHaveLength(3)
  })

  it('REQ-STR-003：停用主播不能创建或开始直播', async () => {
    const headers = await login()
    const response = await api('/airtimes', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        streamerId: 'str_002',
        title: '不应创建的场次',
        startsAt: '2026-12-20T10:00:00.000Z',
        endsAt: '2026-12-20T11:00:00.000Z',
      }),
    })
    expect(response.status).toBe(422)
    expect(await response.json()).toMatchObject({ code: 'STREAMER_INACTIVE' })
  })

  it('REQ-AIR-001：管理员可创建符合契约的待开播场次', async () => {
    const headers = await login()
    const response = await api('/airtimes', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        streamerId: 'str_001',
        title: '午后专场',
        startsAt: '2026-12-11T10:00:00.000Z',
        endsAt: '2026-12-11T11:00:00.000Z',
      }),
    })
    expect(response.status).toBe(201)
    expect(airtimeSchema.parse(await response.json()).status).toBe('scheduled')
  })

  it('REQ-AIR-002：只允许规定状态流转，且 dropped 可收口为 ended', async () => {
    const headers = await login()
    const act = (action: string) =>
      api('/airtimes/air_001/action', {
        method: 'POST',
        headers,
        body: JSON.stringify({ action }),
      })
    expect((await act('goLive')).status).toBe(200)
    expect(airtimeSchema.parse(await (await act('drop')).json()).status).toBe('dropped')
    expect(airtimeSchema.parse(await (await act('end')).json()).status).toBe('ended')
    const invalid = await act('goLive')
    expect(invalid.status).toBe(409)
    expect(await invalid.json()).toMatchObject({ code: 'INVALID_TRANSITION' })
  })

  it('REQ-AIR-003：同一主播最多一个直播中场次', async () => {
    const headers = await login()
    await api('/airtimes/air_001/action', {
      method: 'POST',
      headers,
      body: JSON.stringify({ action: 'goLive' }),
    })
    const created = await api('/airtimes', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        streamerId: 'str_001',
        title: '第二场直播',
        startsAt: '2026-12-10T13:00:00.000Z',
        endsAt: '2026-12-10T14:00:00.000Z',
      }),
    })
    const second = airtimeSchema.parse(await created.json())
    const response = await api(`/airtimes/${second.id}/action`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ action: 'goLive' }),
    })
    expect(await response.json()).toMatchObject({ code: 'STREAMER_ALREADY_LIVE' })
  })

  it('REQ-AIR-004：仅 ended 或 cancelled 场次可删除', async () => {
    const headers = await login()
    const blocked = await api('/airtimes/air_001', { method: 'DELETE', headers })
    expect(await blocked.json()).toMatchObject({ code: 'AIRTIME_NOT_TERMINAL' })
    await api('/airtimes/air_001/action', {
      method: 'POST',
      headers,
      body: JSON.stringify({ action: 'cancel' }),
    })
    expect((await api('/airtimes/air_001', { method: 'DELETE', headers })).status).toBe(204)
  })

  it('REQ-AIR-005：同一主播非终态场次不得时间重叠', async () => {
    const headers = await login()
    const response = await api('/airtimes', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        streamerId: 'str_001',
        title: '冲突场次',
        startsAt: '2026-12-10T11:00:00.000Z',
        endsAt: '2026-12-10T13:00:00.000Z',
      }),
    })
    expect(await response.json()).toMatchObject({ code: 'SCHEDULE_CONFLICT' })
  })

  it('REQ-AUTH-001：viewer 可读但所有写接口返回 403', async () => {
    const headers = await login('viewer@live-ops.test', 'View#Only02')
    expect((await api('/streamers', { headers })).status).toBe(200)
    const response = await api('/streamers', {
      method: 'POST',
      headers,
      body: JSON.stringify({ displayName: '越权', roomCode: 'LIVE-9999', status: 'active' }),
    })
    expect(response.status).toBe(403)
    expect(await response.json()).toMatchObject({ code: 'FORBIDDEN' })
  })

  it('REQ-HANDOFF-001：tier 字段演示遵循 schema→测试→handler→UI→verify 配方', () => {
    expect(streamerSchema.shape.tier.safeParse('A').success).toBe(true)
    expect(streamerSchema.shape.tier.safeParse('C').success).toBe(false)
  })

  it('REQ-AIR-002：forceEnd 进入 ended 并记录 forceEnded', async () => {
    const headers = await login()
    await api('/airtimes/air_001/action', {
      method: 'POST',
      headers,
      body: JSON.stringify({ action: 'goLive' }),
    })
    const response = await api('/airtimes/air_001/action', {
      method: 'POST',
      headers,
      body: JSON.stringify({ action: 'forceEnd' }),
    })
    expect(response.status).toBe(200)
    expect(airtimeSchema.parse(await response.json())).toMatchObject({
      status: 'ended',
      forceEnded: true,
    })
  })

  it('REQ-STR-003：停用主播对已有排期执行开播返回 422', async () => {
    const headers = await login()
    const created = await api('/airtimes', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        streamerId: 'str_001',
        title: '稍后停用再开播',
        startsAt: '2026-12-12T10:00:00.000Z',
        endsAt: '2026-12-12T11:00:00.000Z',
      }),
    })
    const airtime = airtimeSchema.parse(await created.json())
    expect(
      (
        await api(`/streamers/str_001`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ status: 'inactive' }),
        })
      ).status,
    ).toBe(200)
    const response = await api(`/airtimes/${airtime.id}/action`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ action: 'goLive' }),
    })
    expect(response.status).toBe(422)
    expect(await response.json()).toMatchObject({ code: 'STREAMER_INACTIVE' })
  })

  it('REQ-AUTH-001：viewer 不能执行场次流转', async () => {
    const viewer = await login('viewer@live-ops.test', 'View#Only02')
    const response = await api('/airtimes/air_001/action', {
      method: 'POST',
      headers: viewer,
      body: JSON.stringify({ action: 'goLive' }),
    })
    expect(response.status).toBe(403)
    expect(await response.json()).toMatchObject({ code: 'FORBIDDEN' })
  })
})
