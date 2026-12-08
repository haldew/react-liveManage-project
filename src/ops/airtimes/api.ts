import { z } from 'zod'
import { request } from '@/core/http/request'
import { airtimeSchema, type Airtime, type AirtimeAction, type AirtimeCreate } from './schema'

const airtimeListSchema = z.object({
  items: z.array(airtimeSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})
export interface AirtimeFilters {
  status?: Airtime['status'] | ''
  page: number
  pageSize: number
}

export const airtimeApi = {
  list: (filters: AirtimeFilters) =>
    request(
      `/airtimes?${new URLSearchParams(Object.entries(filters).map(([key, value]) => [key, String(value)]))}`,
      airtimeListSchema,
    ),
  create: (input: AirtimeCreate) =>
    request('/airtimes', airtimeSchema, { method: 'POST', body: JSON.stringify(input) }),
  act: (id: string, action: AirtimeAction) =>
    request(`/airtimes/${id}/action`, airtimeSchema, {
      method: 'POST',
      body: JSON.stringify({ action }),
    }),
  remove: (id: string) => request(`/airtimes/${id}`, z.void(), { method: 'DELETE' }),
}
