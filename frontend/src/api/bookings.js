import { api } from './client.js'

export async function createBooking({ userId, roomId, startTime, endTime }) {
  const { data } = await api.post('/bookings', { userId, roomId, startTime, endTime })
  return data
}
