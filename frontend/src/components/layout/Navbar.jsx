import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import toast from 'react-hot-toast';

const ROLE_DASHBOARD = {
  buyer: '/buyer/dashboard',
  seller: '/seller/dashboard',
  admin: '/admin/dashboard',
};

const ROLE_BADGE_STYLE = {
  buyer: 'bg-blue-100 text-blue-700',
  seller: 'bg-purple-100 text-purple-700',
  admin: 'bg-red-100 text-red-700',
};

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-bold text-blue-600 hover:text-blue-700 transition-colors"
          >
            <span className="text-2xl">🛒</span>
            Marketplace
          </Link>

          {/* Center links */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/marketplace"
              className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
            >
              Browse
            </Link>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {/* Role badge */}
                <span
                  className={`hidden sm:inline-flex px-2 py-0.5 rounded text-xs font-semibold ${
                    ROLE_BADGE_STYLE[user?.role] ?? 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
                </span>

                {/* User name */}
                <span className="text-sm text-gray-700 font-medium hidden sm:block">
                  {user?.name}
                </span>

                {/* Dashboard link */}
                <Link
                  to={ROLE_DASHBOARD[user?.role] ?? '/'}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Dashboard
                </Link>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium px-3 py-1.5 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-medium px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
