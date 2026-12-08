import { z } from 'zod'

export const streamerStatusSchema = z.enum(['active', 'inactive'])
export const streamerTierSchema = z.enum(['S', 'A', 'B'])
export const streamerSchema = z.object({
  id: z.string().startsWith('str_'),
  displayName: z.string().trim().min(2).max(40),
  roomCode: z.string().regex(/^(?:LIVE-\d{4}|[A-Za-z0-9]+)$/),
  status: streamerStatusSchema,
  tier: streamerTierSchema.optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})
export const streamerCreateSchema = streamerSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})
export const streamerUpdateSchema = streamerCreateSchema.partial()

export const airtimeStatusSchema = z.enum(['scheduled', 'live', 'ended', 'cancelled', 'dropped'])
const airtimeBaseSchema = z.object({
  id: z.string().startsWith('air_'),
  streamerId: z.string().startsWith('str_'),
  title: z.string().trim().min(2).max(80),
  startsAt: z.iso.datetime(),
  endsAt: z.iso.datetime(),
  status: airtimeStatusSchema,
  forceEnded: z.boolean().optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})
const validTimeRange = (value: { startsAt: string; endsAt: string }) =>
  Date.parse(value.endsAt) > Date.parse(value.startsAt)
export const airtimeSchema = airtimeBaseSchema.refine(validTimeRange, {
  message: '结束时间必须晚于开始时间',
  path: ['endsAt'],
})
const airtimeCreateBaseSchema = airtimeBaseSchema.omit({
  id: true,
  status: true,
  forceEnded: true,
  createdAt: true,
  updatedAt: true,
})
export const airtimeCreateSchema = airtimeCreateBaseSchema.refine(validTimeRange, {
  message: '结束时间必须晚于开始时间',
  path: ['endsAt'],
})
export const airtimeUpdateSchema = airtimeCreateBaseSchema.partial()
export const airtimeActionSchema = z.object({
  action: z.enum(['goLive', 'cancel', 'end', 'forceEnd', 'drop']),
})

export const errorCodeSchema = z.enum([
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'STREAMER_ALREADY_LIVE',
  'INVALID_TRANSITION',
  'AIRTIME_NOT_TERMINAL',
  'STREAMER_INACTIVE',
  'SCHEDULE_CONFLICT',
])
export const apiErrorSchema = z.object({
  code: errorCodeSchema,
  message: z.string(),
  fields: z.record(z.string(), z.string()).optional(),
})

export type Streamer = z.infer<typeof streamerSchema>
export type StreamerCreate = z.infer<typeof streamerCreateSchema>
export type Airtime = z.infer<typeof airtimeSchema>
export type AirtimeCreate = z.infer<typeof airtimeCreateSchema>
export type AirtimeAction = z.infer<typeof airtimeActionSchema>['action']
export type ErrorCode = z.infer<typeof errorCodeSchema>
