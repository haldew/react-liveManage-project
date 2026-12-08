import { createContext, useContext } from 'react'

export interface SessionUser {
  id: string
  email: string
  role: 'admin' | 'viewer'
}

export interface SessionValue {
  user?: SessionUser
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const SessionContext = createContext<SessionValue | null>(null)

export function useSession() {
  const value = useContext(SessionContext)
  if (!value) throw new Error('useSession 必须在 SessionProvider 内使用')
  return value
}
