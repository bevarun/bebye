import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import LoadingSpinner from './LoadingSpinner.jsx';

/**
 * ProtectedRoute — wraps routes that require authentication.
 * Props:
 *   roles: string[] — optional array of allowed roles. If omitted, any authenticated user passes.
 */
export default function ProtectedRoute({ roles }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user?.role)) {
    // Authenticated but wrong role — send to their own dashboard
    const dashboardMap = {
      buyer: '/buyer/dashboard',
      seller: '/seller/dashboard',
      admin: '/admin/dashboard',
    };
    const redirectTo = dashboardMap[user?.role] || '/';
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
