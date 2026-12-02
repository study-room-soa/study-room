import { Bell } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { getNotifications } from '../api/notifications.js'
import { useAuth } from '../auth/context.js'
import { onNotificationsChanged } from '../lib/notifications.js'

const refreshMs = 30000

export default function NotificationBell() {
  const { user } = useAuth()
  const location = useLocation()
  const [unread, setUnread] = useState(0)

  const refresh = useCallback(() => {
    getNotifications(user.id)
      .then((items) => setUnread(items.filter((item) => !item.read).length))
      .catch(() => {})
  }, [user.id])

  useEffect(() => {
    refresh()
  }, [refresh, location.pathname])

  useEffect(() => {
    const timer = setInterval(refresh, refreshMs)
    const unsubscribe = onNotificationsChanged(refresh)
    return () => {
      clearInterval(timer)
      unsubscribe()
    }
  }, [refresh])

  const label = unread > 0 ? `Obvestila, neprebrana: ${unread}` : 'Obvestila'

  return (
    <NavLink
      to="/obvestila"
      aria-label={label}
      title={label}
      className={({ isActive }) =>
        `relative grid size-10 place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-bone ${
          isActive ? 'bg-paper/15 text-paper' : 'text-bone/80 hover:bg-paper/10 hover:text-paper'
        }`
      }
    >
      <Bell className="size-5" aria-hidden="true" />
      {unread > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-moss px-1 text-[11px] font-bold text-paper ring-2 ring-kombu">
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </NavLink>
  )
}
