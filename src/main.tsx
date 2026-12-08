import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/App'

async function enableMocks() {
  if ((import.meta.env.VITE_API_MODE ?? 'mock') !== 'mock') return
  const { worker } = await import('./mocks/browser')
  await worker.start()
}

await enableMocks()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
