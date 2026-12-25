import { api } from './client.js'

export async function getServiceStatuses() {
  const { data } = await api.get('/status')
  return data
}
