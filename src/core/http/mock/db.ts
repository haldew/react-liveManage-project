import type { Airtime, Streamer } from '../contracts'
import { seedAirtimes, seedStreamers } from './seed'

export type Role = 'admin' | 'viewer'
export interface User {
  id: string
  email: string
  role: Role
}

export const db: {
  streamers: Streamer[]
  airtimes: Airtime[]
  tokens: Map<string, User>
} = {
  streamers: [],
  airtimes: [],
  tokens: new Map(),
}

export function resetDb() {
  db.streamers = structuredClone(seedStreamers)
  db.airtimes = structuredClone(seedAirtimes)
  db.tokens.clear()
}

resetDb()
