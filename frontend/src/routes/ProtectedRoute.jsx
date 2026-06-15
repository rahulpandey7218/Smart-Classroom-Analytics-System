import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getDashboardRoute, normalizeRole } from '../constants/roles'

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { isAuthenticated, loading, user } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  if (allowedRoles?.length && !allowedRoles.includes(normalizeRole(user?.role))) {
    return <Navigate to={getDashboardRoute(user?.role)} replace />
  }

  return children || <Outlet />
}

export default ProtectedRoute
