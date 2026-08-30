import { NavLink } from 'react-router-dom';

const NAV_LINKS = {
  buyer: [
    { to: '/buyer/dashboard', label: '📊 Dashboard' },
    { to: '/buyer/orders', label: '📦 My Orders' },
    { to: '/marketplace', label: '🔍 Browse Marketplace' },
  ],
  seller: [
    { to: '/seller/dashboard', label: '📊 Dashboard' },
    { to: '/seller/listings', label: '📋 My Listings' },
    { to: '/seller/listings/create', label: '➕ Create Listing' },
    { to: '/seller/orders', label: '📨 Received Orders' },
  ],
  admin: [
    { to: '/admin/dashboard', label: '📊 Dashboard' },
    { to: '/admin/orders', label: '📦 Manage Orders' },
    { to: '/admin/users', label: '👥 Manage Users' },
  ],
};

/**
 * Sidebar — role-based navigation sidebar.
 * Props:
 *   role: 'buyer' | 'seller' | 'admin'
 */
export default function Sidebar({ role }) {
  const links = NAV_LINKS[role] ?? [];

  return (
    <aside className="w-56 min-h-screen bg-gray-50 border-r border-gray-200 py-6">
      <nav className="flex flex-col gap-1 px-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to.endsWith('/dashboard') || link.to === '/marketplace'}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-200 hover:text-gray-900'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
