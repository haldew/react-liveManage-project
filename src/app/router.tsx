import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/app/layout'
import { AirtimesPage } from '@/pages/airtimes'
import { LoginPage } from '@/pages/login'
import { StreamersPage } from '@/pages/streamers'
import { Spin } from 'antd'
import { useLocation } from 'react-router-dom'
import { useSession } from '@/core/session-context'

function RequireAuth() {
  const { user, loading } = useSession()
  const location = useLocation()
  if (loading) return <Spin fullscreen tip="正在恢复会话" />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <AppLayout />
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth />}>
          <Route path="/streamers" element={<StreamersPage />} />
          <Route path="/airtimes" element={<AirtimesPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/streamers" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
