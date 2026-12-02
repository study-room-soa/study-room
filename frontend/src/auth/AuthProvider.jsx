import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { onSessionEnd } from '../api/client.js'
import { AuthContext } from './context.js'
import { clearToken, decodeToken, readToken, saveToken } from './token.js'

export default function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [token, setToken] = useState(readToken)

  const user = useMemo(() => (token ? decodeToken(token) : null), [token])

  const signIn = useCallback((newToken) => {
    saveToken(newToken)
    setToken(newToken)
  }, [])

  const signOut = useCallback(() => {
    clearToken()
    setToken(null)
    navigate('/prijava', { replace: true })
  }, [navigate])

  useEffect(() => {
    onSessionEnd(signOut)
  }, [signOut])

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut])

  return <AuthContext value={value}>{children}</AuthContext>
}
