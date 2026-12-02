import { Bell, BellOff, CalendarCheck, CalendarX, Check, CheckCheck, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import {
  deleteNotification,
  getNotifications,
  getPreference,
  markNotificationRead,
  savePreference,
} from '../api/notifications.js'
import heroImage from '../assets/images/hero-library.jpg'
import { useAuth } from '../auth/context.js'
import Button from '../components/Button.jsx'
import PageBanner from '../components/PageBanner.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import Switch from '../components/Switch.jsx'
import { errorMessage } from '../lib/errors.js'
import { dateFormat, timeFormat } from '../lib/format.js'
import { announceNotificationsChanged, notificationKind, notificationText } from '../lib/notifications.js'

const kinds = {
  confirmed: { icon: CalendarCheck, tile: 'bg-moss/20 text-kombu' },
  cancelled: { icon: CalendarX, tile: 'bg-brick/10 text-brick' },
  general: { icon: Bell, tile: 'bg-bone text-noir' },
}

function FilterButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-moss ${
        active ? 'bg-kombu text-paper' : 'text-kombu hover:bg-moss/10'
      }`}
    >
      {children}
    </button>
  )
}

function NotificationItem({ notification, onRead, onDelete }) {
  const message = notificationText(notification.message)
  const { icon: Icon, tile } = kinds[notificationKind(notification.message)]
  const created = new Date(notification.createdAt)

  return (
    <li
      className={`flex gap-4 rounded-2xl border p-5 transition-colors ${
        notification.read ? 'border-tan/60 bg-white/40' : 'border-moss/50 bg-white/80'
      }`}
    >
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tile}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className={`text-sm leading-relaxed ${notification.read ? 'text-noir/70' : 'font-bold text-noir'}`}>
          {!notification.read && <span className="mr-2 inline-block size-2 rounded-full bg-moss align-middle" />}
          {message}
        </p>
        <p className="mt-1 text-xs text-noir/55">
          {dateFormat.format(created)} ob {timeFormat.format(created)}
        </p>
      </div>

      <div className="flex shrink-0 items-start gap-1">
        {!notification.read && (
          <button
            type="button"
            onClick={() => onRead(notification)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-kombu transition-colors hover:bg-moss/15 focus-visible:outline-2 focus-visible:outline-moss"
          >
            <Check className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Prebrano</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => onDelete(notification)}
          aria-label="Izbriši obvestilo"
          className="grid size-9 place-items-center rounded-lg text-noir/50 transition-colors hover:bg-brick/10 hover:text-brick focus-visible:outline-2 focus-visible:outline-moss"
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}

function PreferenceCard({ userId }) {
  const [preference, setPreference] = useState(undefined)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getPreference(userId)
      .then(setPreference)
      .catch(() => setPreference(null))
  }, [userId])

  const enabled = preference?.enabled ?? true

  async function handleChange(value) {
    setSaving(true)
    try {
      const saved = await savePreference(userId, value, preference != null)
      setPreference(saved)
      toast.success(value ? 'Obvestila so vklopljena.' : 'Obvestila so izklopljena.')
    } catch (error) {
      if (error.response?.status !== 401) toast.error(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-2xl bg-kombu p-6 text-paper">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-paper/10 text-moss">
          {enabled ? <Bell className="size-5" aria-hidden="true" /> : <BellOff className="size-5" aria-hidden="true" />}
        </span>
        <h2 className="text-lg font-bold">Nastavitve obvestil</h2>
      </div>
      <div className="mt-6 border-t border-paper/15 pt-6">
        <Switch
          checked={enabled}
          onChange={handleChange}
          disabled={saving || preference === undefined}
          label="Prejemaj obvestila o rezervacijah"
          description={
            enabled
              ? 'Obvestimo vas, ko je rezervacija potrjena ali odpovedana.'
              : 'Nova obvestila se ne shranjujejo. Obstoječa ostanejo na seznamu.'
          }
        />
      </div>
    </div>
  )
}

export default function NotificationsPage() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState(null)
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const [markingAll, setMarkingAll] = useState(false)

  const load = useCallback(() => {
    return getNotifications(user.id)
      .then((items) => {
        setNotifications(items)
        setError('')
      })
      .catch((err) => setError(errorMessage(err)))
  }, [user.id])

  useEffect(() => {
    load()
  }, [load])

  const unread = notifications?.filter((item) => !item.read) ?? []
  const visible = filter === 'unread' ? unread : (notifications ?? [])

  function replace(updated) {
    setNotifications((items) => items.map((item) => (item.id === updated.id ? updated : item)))
    announceNotificationsChanged()
  }

  async function handleRead(notification) {
    try {
      replace(await markNotificationRead(notification.id))
    } catch (err) {
      if (err.response?.status !== 401) toast.error(errorMessage(err))
    }
  }

  async function handleDelete(notification) {
    try {
      await deleteNotification(notification.id)
      setNotifications((items) => items.filter((item) => item.id !== notification.id))
      announceNotificationsChanged()
      toast.success('Obvestilo je izbrisano.')
    } catch (err) {
      if (err.response?.status !== 401) toast.error(errorMessage(err))
    }
  }

  async function handleReadAll() {
    setMarkingAll(true)
    try {
      await Promise.all(unread.map((item) => markNotificationRead(item.id)))
      await load()
      announceNotificationsChanged()
    } catch (err) {
      if (err.response?.status !== 401) toast.error(errorMessage(err))
    } finally {
      setMarkingAll(false)
    }
  }

  return (
    <>
      <PageBanner title="Obvestila" image={heroImage} crumbs={[{ label: 'Domov', to: '/' }, { label: 'Obvestila' }]} />

      <div className="grid gap-10 px-6 py-14 lg:grid-cols-[1fr_360px] lg:px-12">
        <section className="min-w-0">
          <SectionHeading
            title="Vaša obvestila"
            description="Vse o vaših rezervacijah na enem mestu. Ko je termin potrjen ali odpovedan, vas o tem obvestimo tukaj."
          />

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-1 rounded-full border border-moss/40 bg-white/60 p-1" role="group" aria-label="Filter obvestil">
              <FilterButton active={filter === 'all'} onClick={() => setFilter('all')}>
                Vsa{notifications ? ` (${notifications.length})` : ''}
              </FilterButton>
              <FilterButton active={filter === 'unread'} onClick={() => setFilter('unread')}>
                Neprebrana{notifications ? ` (${unread.length})` : ''}
              </FilterButton>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={handleReadAll}
              loading={markingAll}
              disabled={unread.length === 0}
            >
              <CheckCheck className="size-4" aria-hidden="true" />
              Označi vse kot prebrano
            </Button>
          </div>

          {error && (
            <p role="alert" className="mt-6 rounded-xl border border-brick/30 bg-brick/5 px-4 py-3 text-sm text-brick">
              {error}
            </p>
          )}

          {!error && notifications === null && (
            <div className="mt-6 space-y-3" aria-busy="true">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="h-20 animate-pulse rounded-2xl bg-bone" />
              ))}
            </div>
          )}

          {notifications !== null && visible.length === 0 && (
            <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-moss/50 bg-white/40 px-6 py-16 text-center">
              <Bell className="size-10 text-moss" aria-hidden="true" />
              <p className="mt-4 text-lg font-bold text-noir">
                {filter === 'unread' ? 'Vse je prebrano' : 'Tukaj je še tiho'}
              </p>
              <p className="mt-1 text-sm text-noir/70">
                {filter === 'unread'
                  ? 'Nimate neprebranih obvestil.'
                  : 'Ko rezervirate učilnico, se bo tukaj pojavilo prvo obvestilo.'}
              </p>
            </div>
          )}

          {visible.length > 0 && (
            <ul className="mt-6 space-y-3">
              {visible.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onRead={handleRead}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          )}
        </section>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <PreferenceCard userId={user.id} />
        </aside>
      </div>
    </>
  )
}
