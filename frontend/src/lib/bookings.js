const pad = (value) => String(value).padStart(2, '0')

export const checkInLeadMinutes = 15

export function toDateInput(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function toTimeInput(date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function slotFromBooking(booking) {
  const start = new Date(booking.startTime)
  const end = new Date(booking.endTime)
  return { date: toDateInput(start), start: toTimeInput(start), end: toTimeInput(end) }
}

export function slotToIso({ date, start, end }) {
  return {
    startTime: new Date(`${date}T${start}`).toISOString(),
    endTime: new Date(`${date}T${end}`).toISOString(),
  }
}

export function validateSlot({ date, start, end }) {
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

export function isUpcoming(booking, now = new Date()) {
  return booking.status !== 'cancelled' && new Date(booking.endTime) > now
}

export function canCheckIn(booking, now = new Date()) {
  const opensAt = new Date(new Date(booking.startTime).getTime() - checkInLeadMinutes * 60000)
  return booking.status === 'confirmed' && now >= opensAt && now < new Date(booking.endTime)
}

export function canChange(booking, now = new Date()) {
  return booking.status === 'confirmed' && new Date(booking.startTime) > now
}

export const statuses = {
  confirmed: { label: 'Potrjena', className: 'bg-moss/20 text-kombu' },
  checked_in: { label: 'Prihod potrjen', className: 'bg-kombu text-paper' },
  cancelled: { label: 'Odpovedana', className: 'bg-brick/10 text-brick' },
  finished: { label: 'Zaključena', className: 'bg-bone text-noir/70' },
}

export function statusOf(booking, now = new Date()) {
  if (booking.status === 'confirmed' && new Date(booking.endTime) <= now) return statuses.finished
  return statuses[booking.status] ?? statuses.confirmed
}
