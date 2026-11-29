import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './context.js'

export default function RequireAuth() {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/prijava" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
