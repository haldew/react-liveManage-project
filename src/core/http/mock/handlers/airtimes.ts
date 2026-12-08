import { http, HttpResponse } from 'msw'
import {
  airtimeActionSchema,
  airtimeCreateSchema,
  airtimeSchema,
  airtimeUpdateSchema,
  type Airtime,
  type AirtimeAction,
} from '../../contracts'
import { db } from '../db'
import { error, guard, id, isResponse, now, terminalStatuses } from '../helpers'

function hasConflict(
  candidate: Pick<Airtime, 'streamerId' | 'startsAt' | 'endsAt'>,
  exceptId?: string,
) {
  return db.airtimes.some(
    (item) =>
      item.id !== exceptId &&
      item.streamerId === candidate.streamerId &&
      !terminalStatuses.has(item.status) &&
      Date.parse(candidate.startsAt) < Date.parse(item.endsAt) &&
      Date.parse(candidate.endsAt) > Date.parse(item.startsAt),
  )
}

function nextStatus(airtime: Airtime, action: AirtimeAction): Airtime['status'] | undefined {
  const transitions: Partial<
    Record<Airtime['status'], Partial<Record<AirtimeAction, Airtime['status']>>>
  > = {
    scheduled: { goLive: 'live', cancel: 'cancelled' },
    live: { end: 'ended', forceEnd: 'ended', drop: 'dropped' },
    dropped: { end: 'ended' },
  }
  return transitions[airtime.status]?.[action]
}

export const airtimeHandlers = [
  http.get('*/api/airtimes', ({ request }) => {
    const auth = guard(request)
    if (isResponse(auth)) return auth
    const url = new URL(request.url)
    const status = url.searchParams.get('status')
    const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize')) || 10)
    const filtered = db.airtimes.filter((item) => !status || item.status === status)
    return HttpResponse.json({
      items: filtered
        .slice((page - 1) * pageSize, page * pageSize)
        .map((item) => airtimeSchema.parse(item)),
      total: filtered.length,
      page,
      pageSize,
    })
  }),
  http.post('*/api/airtimes', async ({ request }) => {
    const auth = guard(request, true)
    if (isResponse(auth)) return auth
    const parsed = airtimeCreateSchema.safeParse(await request.json())
    if (!parsed.success) return error(422, 'VALIDATION_ERROR', '场次字段不合法')
    const streamer = db.streamers.find((item) => item.id === parsed.data.streamerId)
    if (!streamer) return error(404, 'NOT_FOUND', '主播不存在')
    if (streamer.status === 'inactive')
      return error(422, 'STREAMER_INACTIVE', '停用主播不能创建场次')
    if (hasConflict(parsed.data)) return error(409, 'SCHEDULE_CONFLICT', '该主播的场次时间重叠')
    const timestamp = now()
    const airtime = airtimeSchema.parse({
      ...parsed.data,
      id: id('air'),
      status: 'scheduled',
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    db.airtimes.push(airtime)
    return HttpResponse.json(airtime, { status: 201 })
  }),
  http.patch('*/api/airtimes/:id', async ({ request, params }) => {
    const auth = guard(request, true)
    if (isResponse(auth)) return auth
    const index = db.airtimes.findIndex((item) => item.id === params.id)
    if (index < 0) return error(404, 'NOT_FOUND', '场次不存在')
    if (db.airtimes[index].status !== 'scheduled')
      return error(409, 'INVALID_TRANSITION', '仅待开播场次可编辑')
    const parsed = airtimeUpdateSchema.safeParse(await request.json())
    if (!parsed.success) return error(422, 'VALIDATION_ERROR', '场次字段不合法')
    const candidate = { ...db.airtimes[index], ...parsed.data }
    if (hasConflict(candidate, db.airtimes[index].id))
      return error(409, 'SCHEDULE_CONFLICT', '该主播的场次时间重叠')
    const airtime = airtimeSchema.parse({ ...candidate, updatedAt: now() })
    db.airtimes[index] = airtime
    return HttpResponse.json(airtime)
  }),
  http.post('*/api/airtimes/:id/action', async ({ request, params }) => {
    const auth = guard(request, true)
    if (isResponse(auth)) return auth
    const index = db.airtimes.findIndex((item) => item.id === params.id)
    if (index < 0) return error(404, 'NOT_FOUND', '场次不存在')
    const parsed = airtimeActionSchema.safeParse(await request.json())
    if (!parsed.success) return error(422, 'VALIDATION_ERROR', '操作不合法')
    const airtime = db.airtimes[index]
    const status = nextStatus(airtime, parsed.data.action)
    if (!status) return error(409, 'INVALID_TRANSITION', '不允许该状态流转')
    if (parsed.data.action === 'goLive') {
      const streamer = db.streamers.find((item) => item.id === airtime.streamerId)
      if (streamer?.status !== 'active') return error(422, 'STREAMER_INACTIVE', '停用主播不能开播')
      if (
        db.airtimes.some(
          (item) =>
            item.id !== airtime.id &&
            item.streamerId === airtime.streamerId &&
            item.status === 'live',
        )
      )
        return error(409, 'STREAMER_ALREADY_LIVE', '该主播已有直播中的场次')
    }
    const updated = airtimeSchema.parse({
      ...airtime,
      status,
      forceEnded: parsed.data.action === 'forceEnd' ? true : airtime.forceEnded,
      updatedAt: now(),
    })
    db.airtimes[index] = updated
    return HttpResponse.json(updated)
  }),
  http.delete('*/api/airtimes/:id', ({ request, params }) => {
    const auth = guard(request, true)
    if (isResponse(auth)) return auth
    const index = db.airtimes.findIndex((item) => item.id === params.id)
    if (index < 0) return error(404, 'NOT_FOUND', '场次不存在')
    if (!terminalStatuses.has(db.airtimes[index].status))
      return error(409, 'AIRTIME_NOT_TERMINAL', '只有已结束或已取消场次可以删除')
    db.airtimes.splice(index, 1)
    return new HttpResponse(null, { status: 204 })
  }),
]
