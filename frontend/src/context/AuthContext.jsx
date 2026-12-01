import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '../services'

/**
 * Holds the logged-in user for the whole app.
 * user = { id, email, role, fullName, phoneNumber, bloodType, region, bankId, bankNameAr, bankNameEn }
 */
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const current = await authService.getCurrentUser()
      setUser(current)
      return current
    } catch {
      setUser(null)
      return null
    }
  }, [])

  useEffect(() => {
    let alive = true
    authService
      .getCurrentUser()
      .then((u) => alive && setUser(u))
      .catch(() => alive && setUser(null))
      .finally(() => alive && setLoading(false))

    const unsubscribe = authService.onAuthChange(async () => {
      const u = await authService.getCurrentUser().catch(() => null)
      if (alive) setUser(u)
    })
    return () => {
      alive = false
      unsubscribe?.()
    }
  }, [])

  const login = useCallback(async (email, password, { staffOnly = false } = {}) => {
    const u = await authService.login(email, password, { staffOnly })
    setUser(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
  }, [])

  const register = useCallback((data) => authService.register(data), [])

  const value = useMemo(
    () => ({ user, loading, login, logout, register, refresh, setUser }),
    [user, loading, login, logout, register, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
