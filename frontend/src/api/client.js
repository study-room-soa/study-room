import axios from 'axios'
import { toast } from 'react-toastify'
import { readToken } from '../auth/token.js'

const sessionMessages = {
  token_expired: 'Vaša seja je potekla. Prijavite se znova.',
  invalid_token: 'Prijava ni več veljavna. Prijavite se znova.',
  missing_token: 'Za ogled te strani se morate prijaviti.',
}

let handleSessionEnd = () => {}

export function onSessionEnd(handler) {
  handleSessionEnd = handler
}

export const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = readToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const code = error.response?.data?.error

    if (error.response?.status === 401 && sessionMessages[code]) {
      toast.error(sessionMessages[code], { toastId: 'session' })
      handleSessionEnd()
    }

    return Promise.reject(error)
  },
)
