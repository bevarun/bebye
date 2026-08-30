import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios.js';
import { useAuth } from '../../hooks/useAuth.js';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

function StatCard({ label, value, color, to }) {
  const card = (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col gap-2 hover:shadow-md transition-shadow">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-3xl font-extrabold ${color}`}>{value ?? 0}</p>
    </div>
  );
  return to ? <Link to={to}>{card}</Link> : card;
}

export default function SellerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [listingsRes, ordersRes] = await Promise.all([
          api.get('/listings/my', { params: { limit: 100 } }),
          api.get('/orders/seller', { params: { limit: 100 } }),
        ]);

        const listings = listingsRes.data.listings ?? listingsRes.data.data ?? [];
        const orders = ordersRes.data.orders ?? ordersRes.data.data ?? [];

        setStats({
          totalListings: listings.length,
          activeListings: listings.filter((l) => l.status === 'active').length,
          ordersReceived: orders.length,
          completedOrders: orders.filter((o) => o.status === 'completed').length,
        });
      } catch {
        setStats({
          totalListings: 0,
          activeListings: 0,
          ordersReceived: 0,
          completedOrders: 0,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <DashboardLayout role="seller">
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          Seller Dashboard 📋
        </h1>
        <p className="text-gray-500 text-sm mb-6">
          Hello, {user?.name}! Here&apos;s your performance overview.
        </p>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard
              label="Total Listings"
              value={stats?.totalListings}
              color="text-gray-900"
              to="/seller/listings"
            />
            <StatCard
              label="Active Listings"
              value={stats?.activeListings}
              color="text-green-600"
              to="/seller/listings"
            />
            <StatCard
              label="Orders Received"
              value={stats?.ordersReceived}
              color="text-blue-600"
              to="/seller/orders"
            />
            <StatCard
              label="Completed Orders"
              value={stats?.completedOrders}
              color="text-indigo-600"
              to="/seller/orders"
            />
          </div>
        )}

        <div className="mt-8 flex gap-4">
          <Link
            to="/seller/listings/create"
            className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
          >
            ➕ Create New Listing
          </Link>
          <Link
            to="/seller/orders"
            className="px-5 py-2.5 bg-white text-gray-700 text-sm font-semibold border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            View Orders
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
