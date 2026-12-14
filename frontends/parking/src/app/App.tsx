import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider'
import { RequireAuth } from '@/features/auth/RequireAuth'
import DayPage from '@/pages/DayPage'
import LoginPage from '@/pages/LoginPage'
import MySpotPage from '@/pages/MySpotPage'
import ParkingAdminPage from '@/pages/ParkingAdminPage'
import UsersPage from '@/pages/UsersPage'
import { AppLayout } from './AppLayout'


// Routes
function AppRoutes() {
  const { user } = useAuth()
  return (
    <AppLayout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<RequireAuth><DayPage /></RequireAuth>} />
        <Route path="/me" element={<RequireAuth><MySpotPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth admin><ParkingAdminPage /></RequireAuth>} />
        <Route path="/users" element={<RequireAuth admin><UsersPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </AppLayout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}