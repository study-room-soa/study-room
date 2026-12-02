import { Building2, CalendarDays, Check, Clock, Pencil, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'react-toastify'
import { cancelBooking, checkInBooking, deleteBooking, updateBooking } from '../api/bookings.js'
import {
  canChange,
  canCheckIn,
  checkInLeadMinutes,
  isUpcoming,
  slotFromBooking,
  slotToIso,
  statusOf,
  toDateInput,
  validateSlot,
} from '../lib/bookings.js'
import { errorMessage } from '../lib/errors.js'
import { dayFormat, timeFormat } from '../lib/format.js'
import { announceNotificationsChanged } from '../lib/notifications.js'
import { roomImage } from '../lib/rooms.js'
import Button from './Button.jsx'
import TextField from './TextField.jsx'

function reportError(error) {
  if (error.response?.status !== 401) toast.error(errorMessage(error))
}

function ChangeForm({ booking, onSaved, onCancel }) {
  const [form, setForm] = useState(slotFromBooking(booking))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const validation = validateSlot(form)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setSaving(true)
    try {
      const updated = await updateBooking(booking.id, {
        userId: booking.userId,
        roomId: booking.roomId,
        ...slotToIso(form),
      })
      toast.success('Termin je spremenjen.')
      onSaved(updated)
    } catch (error) {
      if (error.response?.status !== 401) setFormError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4 border-t border-tan/60 pt-5">
      {formError && (
        <p role="alert" className="rounded-lg border border-brick/30 bg-brick/5 px-4 py-3 text-sm text-brick">
          {formError}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField
          label="Datum"
          type="date"
          min={toDateInput(new Date())}
          value={form.date}
          onChange={update('date')}
          error={errors.date}
        />
        <TextField label="Od" type="time" step="900" value={form.start} onChange={update('start')} error={errors.start} />
        <TextField label="Do" type="time" step="900" value={form.end} onChange={update('end')} error={errors.end} />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={saving}>
          Shrani termin
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Prekliči
        </Button>
      </div>
    </form>
  )
}

export default function BookingCard({ booking, room, building, now, onChanged, onRemoved }) {
  const [busy, setBusy] = useState('')
  const [editing, setEditing] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)

  const start = new Date(booking.startTime)
  const end = new Date(booking.endTime)
  const status = statusOf(booking, now)
  const upcoming = isUpcoming(booking, now)
  const checkInOpen = canCheckIn(booking, now)
  const changeable = canChange(booking, now)
  const cancellable = booking.status === 'confirmed' && upcoming

  async function run(action, work) {
    setBusy(action)
    try {
      await work()
    } catch (error) {
      reportError(error)
    } finally {
      setBusy('')
    }
  }

  const handleCheckIn = () =>
    run('checkin', async () => {
      onChanged(await checkInBooking(booking.id))
      toast.success('Prihod je potrjen. Uspešno delo!')
    })

  const handleCancel = () =>
    run('cancel', async () => {
      onChanged(await cancelBooking(booking.id))
      announceNotificationsChanged()
      setConfirmCancel(false)
      toast.success('Rezervacija je odpovedana.')
    })

  const handleRemove = () =>
    run('remove', async () => {
      await deleteBooking(booking.id)
      onRemoved(booking.id)
      toast.success('Rezervacija je odstranjena s seznama.')
    })

  return (
    <li
      className={`overflow-hidden rounded-2xl border bg-white/60 ${
        upcoming ? 'border-moss/40' : 'border-tan/60 opacity-90'
      }`}
    >
      <div className="flex flex-col sm:flex-row">
        <Link to={`/ucilnice/${booking.roomId}`} className="shrink-0 bg-bone sm:w-48">
          <img src={roomImage(booking.roomId)} alt="" loading="lazy" className="aspect-[16/10] size-full object-cover sm:aspect-auto" />
        </Link>

        <div className="flex-1 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
              <h3 className="mt-2 text-lg font-bold text-noir">
                <Link to={`/ucilnice/${booking.roomId}`} className="hover:text-kombu">
                  {room?.name ?? `Učilnica #${booking.roomId}`}
                </Link>
              </h3>
              {building && (
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-noir/65">
                  <Building2 className="size-4 text-moss" aria-hidden="true" />
                  {building.name}
                </p>
              )}
            </div>
            <div className="text-sm text-noir/80 sm:text-right">
              <p className="flex items-center gap-1.5 font-semibold text-noir sm:justify-end">
                <CalendarDays className="size-4 text-moss" aria-hidden="true" />
                {dayFormat.format(start)}
              </p>
              <p className="mt-1 flex items-center gap-1.5 sm:justify-end">
                <Clock className="size-4 text-moss" aria-hidden="true" />
                {timeFormat.format(start)}–{timeFormat.format(end)}
              </p>
            </div>
          </div>

          {!editing && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {checkInOpen && (
                <Button type="button" onClick={handleCheckIn} loading={busy === 'checkin'}>
                  <Check className="size-4" aria-hidden="true" />
                  Potrdi prihod
                </Button>
              )}
              {changeable && (
                <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
                  <Pencil className="size-4" aria-hidden="true" />
                  Spremeni termin
                </Button>
              )}
              {cancellable &&
                (confirmCancel ? (
                  <>
                    <Button type="button" variant="danger" onClick={handleCancel} loading={busy === 'cancel'}>
                      Potrdi odpoved
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => setConfirmCancel(false)}>
                      Ne
                    </Button>
                  </>
                ) : (
                  <Button type="button" variant="ghost" onClick={() => setConfirmCancel(true)}>
                    <X className="size-4" aria-hidden="true" />
                    Odpovej
                  </Button>
                ))}
              {!upcoming && (
                <Button type="button" variant="ghost" onClick={handleRemove} loading={busy === 'remove'}>
                  <Trash2 className="size-4" aria-hidden="true" />
                  Odstrani
                </Button>
              )}
              {booking.status === 'confirmed' && upcoming && !checkInOpen && (
                <p className="text-xs text-noir/60">Prihod lahko potrdite {checkInLeadMinutes} minut pred začetkom.</p>
              )}
            </div>
          )}

          {editing && (
            <ChangeForm
              booking={booking}
              onCancel={() => setEditing(false)}
              onSaved={(updated) => {
                setEditing(false)
                onChanged(updated)
              }}
            />
          )}
        </div>
      </div>
    </li>
  )
}
