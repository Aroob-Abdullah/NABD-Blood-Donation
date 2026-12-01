import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../utils/constants'
import { PageLoader } from '../components/ui/States'

export const homeFor = (user) => (user?.role === ROLES.STAFF ? '/staff' : '/donor')

/**
 * NFR-05 / NFR-07: private pages need a logged-in user with the right role.
 * After logout, opening a protected page (or pressing Back) sends the user to the login page (TC-07a / TC-07b).
 */
export function RequireRole({ role, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <PageLoader />
  if (!user) {
    const loginPath = role === ROLES.STAFF ? '/staff/login' : '/login'
    return <Navigate to={loginPath} replace state={{ from: location.pathname }} />
  }
  if (user.role !== role) return <Navigate to={homeFor(user)} replace />
  return children
}

/** Welcome / login / register pages: logged-in users go straight to their home page. */
export function GuestOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <PageLoader />
  if (user) return <Navigate to={homeFor(user)} replace />
  return children
}
