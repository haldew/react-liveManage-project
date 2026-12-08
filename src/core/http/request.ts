import { z } from 'zod'
import { HttpError } from './http-error'

let accessToken: string | undefined
let unauthorizedHandler: (() => void) | undefined

export function setAccessToken(token?: string) {
  accessToken = token
}

export function setUnauthorizedHandler(handler?: () => void) {
  unauthorizedHandler = handler
}

export async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${import.meta.env.VITE_API_BASE_URL ?? '/api'}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...init.headers,
    },
  })
  if (!response.ok) {
    if (response.status === 401) unauthorizedHandler?.()
    throw await HttpError.fromResponse(response)
  }
  if (response.status === 204) return undefined as T
  return schema.parse(await response.json())
}
