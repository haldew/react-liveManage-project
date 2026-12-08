import type { Airtime, Streamer } from '../contracts'

export const seedStreamers: Streamer[] = [
  {
    id: 'str_001',
    displayName: '星河小队',
    roomCode: 'LIVE-1001',
    status: 'active',
    tier: 'S',
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'str_002',
    displayName: '晚风频道',
    roomCode: 'LIVE-1002',
    status: 'inactive',
    tier: 'B',
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
]

export const seedAirtimes: Airtime[] = [
  {
    id: 'air_001',
    streamerId: 'str_001',
    title: '冬日新品首发',
    startsAt: '2026-12-10T10:00:00.000Z',
    endsAt: '2026-12-10T12:00:00.000Z',
    status: 'scheduled',
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
]
