import { airtimeHandlers } from './airtimes'
import { authHandlers } from './auth'
import { healthHandlers } from './health'
import { streamerHandlers } from './streamers'

export const handlers = [
  ...healthHandlers,
  ...authHandlers,
  ...streamerHandlers,
  ...airtimeHandlers,
]
