import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';

/**
 * DashboardLayout — wraps all dashboard pages with Navbar + Sidebar.
 * Props:
 *   role: 'buyer' | 'seller' | 'admin'
 *   children: React.ReactNode
 */
export default function DashboardLayout({ children, role }) {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar role={role} />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
