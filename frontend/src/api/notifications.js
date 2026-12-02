import { api } from './client.js'

export async function getNotifications(userId) {
  const { data } = await api.get('/notifications', { params: { userId } })
  return data
}

export async function markNotificationRead(id) {
  const { data } = await api.put(`/notifications/${id}/read`)
  return data
}

export async function deleteNotification(id) {
  await api.delete(`/notifications/${id}`)
}

export async function getPreference(userId) {
  try {
    const { data } = await api.get(`/preferences/${userId}`)
    return data
  } catch (error) {
    if (error.response?.status === 404) return null
    throw error
  }
}

export async function savePreference(userId, enabled, exists) {
  const { data } = exists
    ? await api.put(`/preferences/${userId}`, { enabled })
    : await api.post('/preferences', { userId, enabled })
  return data
}
