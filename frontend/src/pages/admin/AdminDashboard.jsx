import { useState, useEffect } from 'react';
import api from '../../api/axios.js';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

function StatCard({ label, value, color = 'text-gray-900', subtitle }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
        {label}
      </p>
      <p className={`text-3xl font-extrabold ${color}`}>{value ?? 0}</p>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/admin/stats');
        setStats(data.stats ?? data);
      } catch {
        setError('Failed to load stats.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <DashboardLayout role="admin">
      <div className="max-w-5xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Admin Dashboard</h1>
        <p className="text-gray-500 text-sm mb-6">Platform-wide overview</p>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <p className="text-red-500 text-sm">{error}</p>
        ) : (
          <div className="space-y-6">
            {/* User stats */}
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Users
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <StatCard
                  label="Total Users"
                  value={stats?.users?.total ?? stats?.totalUsers}
                  color="text-gray-900"
                />
                <StatCard
                  label="Buyers"
                  value={stats?.users?.buyers ?? stats?.totalBuyers}
                  color="text-blue-600"
                />
                <StatCard
                  label="Sellers"
                  value={stats?.users?.sellers ?? stats?.totalSellers}
                  color="text-purple-600"
                />
              </div>
            </div>

            {/* Order stats */}
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Orders
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <StatCard
                  label="Pending"
                  value={stats?.orders?.pending ?? stats?.pendingOrders}
                  color="text-yellow-600"
                />
                <StatCard
                  label="Approved"
                  value={stats?.orders?.approved ?? stats?.approvedOrders}
                  color="text-green-600"
                />
                <StatCard
                  label="Rejected"
                  value={stats?.orders?.rejected ?? stats?.rejectedOrders}
                  color="text-red-600"
                />
                <StatCard
                  label="Completed"
                  value={stats?.orders?.completed ?? stats?.completedOrders}
                  color="text-blue-600"
                />
              </div>
            </div>

            {/* Revenue */}
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Revenue
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <StatCard
                  label="Total Revenue (Completed Orders)"
                  value={`₹${Number(
                    stats?.revenue?.total ?? stats?.totalRevenue ?? 0
                  ).toLocaleString('en-IN')}`}
                  color="text-green-700"
                  subtitle="Sum of all completed order amounts"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
