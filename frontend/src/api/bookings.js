import { api } from './client.js'

export async function getMyBookings() {
  const { data } = await api.get('/bookings')
  return data
}

export async function createBooking({ userId, roomId, startTime, endTime }) {
  const { data } = await api.post('/bookings', { userId, roomId, startTime, endTime })
  return data
}

export async function updateBooking(id, { userId, roomId, startTime, endTime }) {
  const { data } = await api.put(`/bookings/${id}`, { userId, roomId, startTime, endTime })
  return data
}

export async function checkInBooking(id) {
  const { data } = await api.post(`/bookings/${id}/checkin`)
  return data
}

export async function cancelBooking(id) {
  const { data } = await api.put(`/bookings/${id}/cancel`)
  return data
}

export async function deleteBooking(id) {
  await api.delete(`/bookings/${id}`)
}
