// Keeps the signed-in user and token available throughout the application.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api/authApi'
import { TOKEN_KEY } from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState('')

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const refreshSession = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_KEY)
    if (!storedToken) {
      setToken(null)
      setUser(null)
      setSessionError('')
      setLoading(false)
      return
    }

    setLoading(true)
    setSessionError('')
    try {
      const response = await authApi.getCurrentUser()
      setToken(storedToken)
      setUser(response.data)
    } catch (error) {
      if (error.response?.status === 401) {
        clearSession()
      } else {
        setSessionError(error.response?.data?.message || 'Could not restore your session. Check your connection and try again.')
      }
    } finally {
      setLoading(false)
    }
  }, [clearSession])

  useEffect(() => {
    refreshSession()
    const handleUnauthorized = () => {
      clearSession()
      setSessionError('')
      setLoading(false)
    }
    window.addEventListener('udhs:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('udhs:unauthorized', handleUnauthorized)
  }, [clearSession, refreshSession])

  const establishSession = useCallback(async (action, details) => {
    const response = await action(details)
    localStorage.setItem(TOKEN_KEY, response.data.token)
    setToken(response.data.token)
    setUser(response.data.user)
    setSessionError('')
    return response.data.user
  }, [])

  const login = useCallback(
    (credentials) => establishSession(authApi.login, credentials),
    [establishSession],
  )

  const register = useCallback(
    (details) => establishSession(authApi.register, details),
    [establishSession],
  )

  const logout = useCallback(async () => {
    let logoutError
    try {
      if (localStorage.getItem(TOKEN_KEY)) await authApi.logout()
    } catch (error) {
      logoutError = error
    } finally {
      clearSession()
    }
    if (logoutError) throw logoutError
  }, [clearSession])

  const value = useMemo(
    () => ({ user, token, loading, sessionError, login, register, logout, refreshSession }),
    [user, token, loading, sessionError, login, register, logout, refreshSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider.')
  return context
}
