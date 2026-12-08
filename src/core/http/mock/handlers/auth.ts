import { http, HttpResponse } from 'msw'
import { z } from 'zod'
import { db, type User } from '../db'
import { currentUser, error } from '../helpers'

const credentials = new Map<string, { password: string; user: User }>([
  [
    'admin@live-ops.test',
    {
      password: 'Admin#Live01',
      user: { id: 'usr_admin', email: 'admin@live-ops.test', role: 'admin' },
    },
  ],
  [
    'viewer@live-ops.test',
    {
      password: 'View#Only02',
      user: { id: 'usr_viewer', email: 'viewer@live-ops.test', role: 'viewer' },
    },
  ],
])

const loginSchema = z.object({ email: z.email(), password: z.string() })

export const authHandlers = [
  http.post('*/api/auth/login', async ({ request }) => {
    const parsed = loginSchema.safeParse(await request.json())
    if (!parsed.success) {
      return error(401, 'UNAUTHORIZED', '邮箱或密码错误')
    }
    const account = credentials.get(parsed.data.email)
    if (!account || account.password !== parsed.data.password) {
      return error(401, 'UNAUTHORIZED', '邮箱或密码错误')
    }
    const token = `token_${account.user.role}_${crypto.randomUUID()}`
    db.tokens.set(token, account.user)
    return HttpResponse.json({ token, user: account.user })
  }),
  http.get('*/api/auth/me', ({ request }) => {
    const user = currentUser(request)
    return user ? HttpResponse.json({ user }) : error(401, 'UNAUTHORIZED', '请先登录')
  }),
  http.post('*/api/auth/logout', ({ request }) => {
    const token = request.headers.get('authorization')?.replace(/^Bearer /, '')
    if (token) db.tokens.delete(token)
    return new HttpResponse(null, { status: 204 })
  }),
]
