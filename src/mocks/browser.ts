import { setupWorker } from 'msw/browser'
import { handlers } from '@/core/http/mock/handlers'

export const worker = setupWorker(...handlers)
