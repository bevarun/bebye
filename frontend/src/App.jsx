import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { useAuth } from './hooks/useAuth.js';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import Navbar from './components/layout/Navbar.jsx';

// Public pages
import Home from './pages/public/Home.jsx';
import Marketplace from './pages/public/Marketplace.jsx';
import ListingDetail from './pages/public/ListingDetail.jsx';

// Auth pages
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';

// Buyer pages
import BuyerDashboard from './pages/buyer/BuyerDashboard.jsx';
import MyOrders from './pages/buyer/MyOrders.jsx';

// Seller pages
import SellerDashboard from './pages/seller/SellerDashboard.jsx';
import MyListings from './pages/seller/MyListings.jsx';
import CreateListing from './pages/seller/CreateListing.jsx';
import SellerOrders from './pages/seller/SellerOrders.jsx';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import ManageOrders from './pages/admin/ManageOrders.jsx';
import ManageUsers from './pages/admin/ManageUsers.jsx';

// 404
import NotFound from './pages/NotFound.jsx';

const ROLE_DASHBOARD = {
  buyer: '/buyer/dashboard',
  seller: '/seller/dashboard',
  admin: '/admin/dashboard',
};

/**
 * DashboardRedirect — redirects /dashboard to the role-specific dashboard.
 * Must be inside AuthProvider so useAuth works.
 */
function DashboardRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_DASHBOARD[user?.role] ?? '/'} replace />;
}

/**
 * AuthGuard — redirects already-authenticated users away from login/register.
 */
function AuthGuard({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={ROLE_DASHBOARD[user?.role] ?? '/'} replace />;
  }
  return children;
}

/**
 * PublicLayout — wraps public pages that need the Navbar but not the sidebar.
 * Marketplace and ListingDetail have their own Navbar; Home does not need one in
 * the hero but we still add it consistently for the main / route.
 */
function WithNavbar({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* ── Public ──────────────────────────────────────────── */}
        <Route
          path="/"
          element={
            <WithNavbar>
              <Home />
            </WithNavbar>
          }
        />
        {/* Marketplace & ListingDetail manage their own Navbar internally */}
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/listings/:id" element={<ListingDetail />} />

        {/* ── Auth ────────────────────────────────────────────── */}
        <Route
          path="/login"
          element={
            <AuthGuard>
              <Login />
            </AuthGuard>
          }
        />
        <Route
          path="/register"
          element={
            <AuthGuard>
              <Register />
            </AuthGuard>
          }
        />

        {/* ── Buyer (protected) ───────────────────────────────── */}
        <Route element={<ProtectedRoute roles={['buyer']} />}>
          <Route path="/buyer/dashboard" element={<BuyerDashboard />} />
          <Route path="/buyer/orders" element={<MyOrders />} />
        </Route>

        {/* ── Seller (protected) ──────────────────────────────── */}
        <Route element={<ProtectedRoute roles={['seller']} />}>
          <Route path="/seller/dashboard" element={<SellerDashboard />} />
          <Route path="/seller/listings" element={<MyListings />} />
          <Route path="/seller/listings/create" element={<CreateListing />} />
          <Route path="/seller/orders" element={<SellerOrders />} />
        </Route>

        {/* ── Admin (protected) ───────────────────────────────── */}
        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/orders" element={<ManageOrders />} />
          <Route path="/admin/users" element={<ManageUsers />} />
        </Route>

        {/* ── Utility ─────────────────────────────────────────── */}
        <Route path="/dashboard" element={<DashboardRedirect />} />

        {/* ── 404 ─────────────────────────────────────────────── */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}
