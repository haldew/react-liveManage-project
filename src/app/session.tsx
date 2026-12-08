import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { z } from 'zod'
import { SessionContext, type SessionUser, type SessionValue } from '@/core/session-context'
import { request, setAccessToken, setUnauthorizedHandler } from '@/core/http/request'

const userSchema = z.object({
  id: z.string(),
  email: z.email(),
  role: z.enum(['admin', 'viewer']),
})
const loginResultSchema = z.object({ token: z.string(), user: userSchema })
const meResultSchema = z.object({ user: userSchema })
const voidSchema = z.void()
export function SessionProvider({ children }: { children: ReactNode }) {
  const [tokenAtStart] = useState(() => sessionStorage.getItem('accessToken') ?? undefined)
  const [user, setUser] = useState<SessionUser>()
  const [loading, setLoading] = useState(Boolean(tokenAtStart))

  useEffect(() => {
    setAccessToken(tokenAtStart)
    setUnauthorizedHandler(() => {
      sessionStorage.removeItem('accessToken')
      setAccessToken()
      setUser(undefined)
    })
    if (!tokenAtStart) return
    request('/auth/me', meResultSchema)
      .then((result) => setUser(result.user))
      .catch(() => setUser(undefined))
      .finally(() => setLoading(false))
    return () => setUnauthorizedHandler()
  }, [tokenAtStart])

  const value = useMemo<SessionValue>(
    () => ({
      user,
      loading,
      login: async (email, password) => {
        const result = await request('/auth/login', loginResultSchema, {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        })
        sessionStorage.setItem('accessToken', result.token)
        setAccessToken(result.token)
        setUser(result.user)
      },
      logout: async () => {
        await request('/auth/logout', voidSchema, { method: 'POST' })
        sessionStorage.removeItem('accessToken')
        setAccessToken()
        setUser(undefined)
      },
    }),
    [loading, user],
  )
  return <SessionContext value={value}>{children}</SessionContext>
}
