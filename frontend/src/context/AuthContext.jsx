import { useCallback, useEffect, useState } from 'react'
import { getStoredToken, setStoredToken } from '../services/api'
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
} from '../services/authService'
import { AuthContext } from './authContextValue'

/**
 * Provides authentication state, session hydration via GET /api/auth/me,
 * and login/register/logout actions across the application.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => getStoredToken())
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()))

  const clearSession = useCallback(() => {
    setStoredToken(null)
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    let active = true

    async function hydrateSession() {
      const savedToken = getStoredToken()
      if (!savedToken) {
        if (active) setLoading(false)
        return
      }

      try {
        const res = await fetchCurrentUser()
        if (active) {
          setUser(res.data?.user || null)
          setToken(savedToken)
        }
      } catch {
        // Clear expired or invalid token gracefully
        if (active) {
          clearSession()
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    hydrateSession()

    return () => {
      active = false
    }
  }, [clearSession])

  const login = useCallback(async ({ email, password }) => {
    const res = await loginUser({ email, password })
    const nextToken = res.data?.token
    const nextUser = res.data?.user
    setStoredToken(nextToken)
    setToken(nextToken)
    setUser(nextUser)
    return res
  }, [])

  const register = useCallback(async ({ name, email, password }) => {
    return registerUser({ name, email, password })
  }, [])

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
