import { Route, Routes } from 'react-router'
import GuestOnly from './auth/GuestOnly.jsx'
import RequireAuth from './auth/RequireAuth.jsx'
import Layout from './components/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MyBookingsPage from './pages/MyBookingsPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import NotificationsPage from './pages/NotificationsPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import RoomDetailPage from './pages/RoomDetailPage.jsx'
import RoomsPage from './pages/RoomsPage.jsx'
import StatusPage from './pages/StatusPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/prijava" element={<LoginPage />} />
        <Route path="/registracija" element={<RegisterPage />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="ucilnice" element={<RoomsPage />} />
          <Route path="ucilnice/:id" element={<RoomDetailPage />} />
          <Route path="rezervacije" element={<MyBookingsPage />} />
          <Route path="obvestila" element={<NotificationsPage />} />
          <Route path="status" element={<StatusPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
