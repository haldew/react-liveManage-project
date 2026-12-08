import { http, HttpResponse } from 'msw'
import { streamerCreateSchema, streamerSchema, streamerUpdateSchema } from '../../contracts'
import { db } from '../db'
import { error, guard, id, isResponse, now } from '../helpers'

export const streamerHandlers = [
  http.get('*/api/streamers', ({ request }) => {
    const auth = guard(request)
    if (isResponse(auth)) return auth
    const url = new URL(request.url)
    const keyword = url.searchParams.get('keyword')?.toLowerCase() ?? ''
    const status = url.searchParams.get('status')
    const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize')) || 10)
    const filtered = db.streamers.filter(
      (item) =>
        (!keyword ||
          item.displayName.toLowerCase().includes(keyword) ||
          item.roomCode.toLowerCase().includes(keyword)) &&
        (!status || item.status === status),
    )
    return HttpResponse.json({
      items: filtered
        .slice((page - 1) * pageSize, page * pageSize)
        .map((item) => streamerSchema.parse(item)),
      total: filtered.length,
      page,
      pageSize,
    })
  }),
  http.get('*/api/streamers/:id', ({ request, params }) => {
    const auth = guard(request)
    if (isResponse(auth)) return auth
    const streamer = db.streamers.find((item) => item.id === params.id)
    return streamer
      ? HttpResponse.json(streamerSchema.parse(streamer))
      : error(404, 'NOT_FOUND', '主播不存在')
  }),
  http.post('*/api/streamers', async ({ request }) => {
    const auth = guard(request, true)
    if (isResponse(auth)) return auth
    const parsed = streamerCreateSchema.safeParse(await request.json())
    if (!parsed.success) return error(422, 'VALIDATION_ERROR', '主播字段不合法')
    const timestamp = now()
    const streamer = streamerSchema.parse({
      ...parsed.data,
      id: id('str'),
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    db.streamers.push(streamer)
    return HttpResponse.json(streamer, { status: 201 })
  }),
  http.patch('*/api/streamers/:id', async ({ request, params }) => {
    const auth = guard(request, true)
    if (isResponse(auth)) return auth
    const index = db.streamers.findIndex((item) => item.id === params.id)
    if (index < 0) return error(404, 'NOT_FOUND', '主播不存在')
    const parsed = streamerUpdateSchema.safeParse(await request.json())
    if (!parsed.success) return error(422, 'VALIDATION_ERROR', '主播字段不合法')
    const streamer = streamerSchema.parse({
      ...db.streamers[index],
      ...parsed.data,
      updatedAt: now(),
    })
    db.streamers[index] = streamer
    return HttpResponse.json(streamer)
  }),
]
