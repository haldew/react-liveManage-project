import { z } from 'zod'
import { request } from '@/core/http/request'
import { streamerSchema, type Streamer, type StreamerCreate } from './schema'

const streamerListSchema = z.object({
  items: z.array(streamerSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})
export interface StreamerFilters {
  keyword?: string
  status?: Streamer['status'] | ''
  page: number
  pageSize: number
}

export const streamerApi = {
  list: (filters: StreamerFilters) =>
    request(
      `/streamers?${new URLSearchParams(Object.entries(filters).map(([key, value]) => [key, String(value)]))}`,
      streamerListSchema,
    ),
  create: (input: StreamerCreate) =>
    request('/streamers', streamerSchema, { method: 'POST', body: JSON.stringify(input) }),
  update: (id: string, input: Partial<StreamerCreate>) =>
    request(`/streamers/${id}`, streamerSchema, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  setStatus: (id: string, status: Streamer['status']) =>
    request(`/streamers/${id}`, streamerSchema, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
}
