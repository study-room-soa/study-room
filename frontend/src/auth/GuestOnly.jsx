import { Navigate, Outlet } from 'react-router'
import { useAuth } from './context.js'

export default function GuestOnly() {
  const { user } = useAuth()

  if (user) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
