import { HttpResponse } from 'msw'
import type { ErrorCode } from '../contracts'
import { db, type User } from './db'

export function error(status: number, code: ErrorCode, message: string) {
  return HttpResponse.json({ code, message }, { status })
}

export function currentUser(request: Request): User | undefined {
  const token = request.headers.get('authorization')?.replace(/^Bearer /, '')
  return token ? db.tokens.get(token) : undefined
}

export function guard(request: Request, write = false): User | Response {
  const user = currentUser(request)
  if (!user) return error(401, 'UNAUTHORIZED', '请先登录')
  if (write && user.role !== 'admin') return error(403, 'FORBIDDEN', '只读账号不能执行写操作')
  return user
}

export function isResponse(value: User | Response): value is Response {
  return value instanceof Response
}

export function now() {
  return new Date().toISOString()
}

export function id(prefix: 'str' | 'air') {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`
}

export const terminalStatuses = new Set(['ended', 'cancelled'])
