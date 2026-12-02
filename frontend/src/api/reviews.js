import { api } from './client.js'

export async function getReviews(roomId) {
  const { data } = await api.get('/reviews', { params: { roomId } })
  return data
}

export async function getRating(roomId) {
  const { data } = await api.get(`/reviews/rating/${roomId}`)
  return data
}

export async function createReview({ userId, roomId, rating, comment }) {
  const { data } = await api.post('/reviews', { userId, roomId, rating, comment })
  return data
}

export async function updateReview(id, { rating, comment }) {
  const { data } = await api.put(`/reviews/${id}`, { rating, comment })
  return data
}

export async function deleteReview(id) {
  await api.delete(`/reviews/${id}`)
}

export async function reportIssue({ userId, roomId, description }) {
  const { data } = await api.post('/issues', { userId, roomId, description })
  return data
}
