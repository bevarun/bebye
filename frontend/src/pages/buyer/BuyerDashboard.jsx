import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios.js';
import { useAuth } from '../../hooks/useAuth.js';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

function StatCard({ label, value, color, to }) {
  const card = (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col gap-2 hover:shadow-md transition-shadow`}
    >
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-3xl font-extrabold ${color}`}>{value ?? 0}</p>
    </div>
  );
  return to ? <Link to={to}>{card}</Link> : card;
}

export default function BuyerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/orders/my', { params: { limit: 100 } });
        const orders = data.orders ?? data.data ?? [];
        const count = (status) =>
          orders.filter((o) => o.status === status).length;
        setStats({
          total: orders.length,
          pending: count('pending'),
          approved: count('approved'),
          completed: count('completed'),
        });
      } catch {
        setStats({ total: 0, pending: 0, approved: 0, completed: 0 });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <DashboardLayout role="buyer">
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="text-gray-500 text-sm mb-6">Here&apos;s an overview of your orders.</p>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard
              label="Total Orders"
              value={stats?.total}
              color="text-gray-900"
              to="/buyer/orders"
            />
            <StatCard
              label="Pending"
              value={stats?.pending}
              color="text-yellow-600"
              to="/buyer/orders"
            />
            <StatCard
              label="Approved"
              value={stats?.approved}
              color="text-green-600"
              to="/buyer/orders"
            />
            <StatCard
              label="Completed"
              value={stats?.completed}
              color="text-blue-600"
              to="/buyer/orders"
            />
          </div>
        )}

        <div className="mt-8 flex gap-4">
          <Link
            to="/marketplace"
            className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
          >
            Browse Marketplace
          </Link>
          <Link
            to="/buyer/orders"
            className="px-5 py-2.5 bg-white text-gray-700 text-sm font-semibold border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            View My Orders
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
