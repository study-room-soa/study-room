import { api } from './client.js'

export async function register({ name, email, password }) {
  const { data } = await api.post('/users/register', { name, email, password })
  return data
}

export async function login({ email, password }) {
  const { data } = await api.post('/users/login', { email, password })
  return data
}

export async function getUser(id) {
  const { data } = await api.get(`/users/${id}`)
  return data
}
