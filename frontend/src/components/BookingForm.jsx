import { CalendarCheck } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'react-toastify'
import { createBooking } from '../api/bookings.js'
import { useAuth } from '../auth/context.js'
import { errorMessage } from '../lib/errors.js'
import Button from './Button.jsx'
import TextField from './TextField.jsx'

function toDateInput(date) {
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const timeFormat = new Intl.DateTimeFormat('sl-SI', { hour: '2-digit', minute: '2-digit' })
const dayFormat = new Intl.DateTimeFormat('sl-SI', { weekday: 'long', day: 'numeric', month: 'long' })

function validate({ date, start, end }) {
  const errors = {}
  if (!date) errors.date = 'Izberite datum.'
  if (!start) errors.start = 'Izberite začetek.'
  if (!end) errors.end = 'Izberite konec.'
  if (Object.keys(errors).length > 0) return errors

  const startTime = new Date(`${date}T${start}`)
  const endTime = new Date(`${date}T${end}`)
  if (startTime <= new Date()) errors.start = 'Začetek mora biti v prihodnosti.'
  if (endTime <= startTime) errors.end = 'Konec mora biti za začetkom.'
  return errors
}

export default function BookingForm({ roomId }) {
  const { user } = useAuth()
  const today = toDateInput(new Date())
  const [form, setForm] = useState({ date: today, start: '10:00', end: '12:00' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [confirmed, setConfirmed] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setConfirmed(null)

    const validation = validate(form)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setSubmitting(true)
    try {
      const booking = await createBooking({
        userId: user.id,
        roomId,
        startTime: new Date(`${form.date}T${form.start}`).toISOString(),
        endTime: new Date(`${form.date}T${form.end}`).toISOString(),
      })
      setConfirmed(booking)
      toast.success('Rezervacija je potrjena.')
    } catch (error) {
      if (error.response?.status !== 401) setFormError(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-2xl border border-moss/30 bg-white/60 p-6">
      <h2 className="text-xl font-bold text-noir">Rezervirajte termin</h2>
      <p className="mt-1 text-sm text-noir/70">Termin se potrdi takoj, če je učilnica prosta.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        {formError && (
          <p role="alert" className="rounded-lg border border-brick/30 bg-brick/5 px-4 py-3 text-sm text-brick">
            {formError}
          </p>
        )}

        {confirmed && (
          <div role="status" className="flex gap-3 rounded-xl bg-kombu px-4 py-3 text-sm text-paper">
            <CalendarCheck className="mt-0.5 size-4 shrink-0 text-moss" aria-hidden="true" />
            <p>
              Rezervirano za <span className="font-bold">{dayFormat.format(new Date(confirmed.startTime))}</span>,{' '}
              {timeFormat.format(new Date(confirmed.startTime))}–{timeFormat.format(new Date(confirmed.endTime))}.
            </p>
          </div>
        )}

        <TextField label="Datum" type="date" min={today} value={form.date} onChange={update('date')} error={errors.date} />
        <div className="grid grid-cols-2 gap-4">
          <TextField label="Od" type="time" step="900" value={form.start} onChange={update('start')} error={errors.start} />
          <TextField label="Do" type="time" step="900" value={form.end} onChange={update('end')} error={errors.end} />
        </div>

        <Button type="submit" loading={submitting} className="w-full">
          Rezerviraj
        </Button>
      </form>
    </div>
  )
}
