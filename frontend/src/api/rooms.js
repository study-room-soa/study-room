import { api } from './client.js'

export async function getBuildings() {
  const { data } = await api.get('/buildings')
  return data
}

export async function getRooms() {
  const { data } = await api.get('/rooms')
  return data
}

export async function getRoom(id) {
  const { data } = await api.get(`/rooms/${id}`)
  return data
}
