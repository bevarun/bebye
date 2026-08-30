import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

const STATUS_OPTIONS = ['all', 'pending', 'approved', 'rejected', 'completed'];

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (statusFilter !== 'all') params.status = statusFilter;
      const { data } = await api.get('/orders', { params });
      setOrders(data.orders ?? data.data ?? []);
      setPagination(data.pagination ?? null);
    } catch {
      setError('Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusUpdate = async (orderId, status) => {
    let adminNotes = '';
    if (status === 'rejected') {
      adminNotes = window.prompt('Reason for rejection (optional):') ?? '';
    }
    const key = `${orderId}-${status}`;
    setActionLoading(key);
    try {
      await api.patch(`/orders/${orderId}/status`, {
        status,
        ...(adminNotes ? { admin_notes: adminNotes } : {}),
      });
      toast.success(`Order ${status} successfully!`);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message ?? `Failed to ${status} order.`);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <DashboardLayout role="admin">
      <div className="max-w-7xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Manage Orders</h1>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <p className="text-red-500 text-sm">{error}</p>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-4xl mb-3">📦</p>
            <p className="font-medium text-gray-600">No orders found</p>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
              <table className="w-full text-sm min-w-[900px]">
                <thead>
                  <tr className="bg-gray-50 text-left border-b border-gray-200">
                    <th className="px-4 py-3 font-semibold text-gray-600">ID</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Buyer</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Seller</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Listing</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Amount (₹)</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Status</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Date</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => {
                    const orderId = order.id;
                    const shortId = String(orderId).slice(0, 8);
                    return (
                      <tr
                        key={orderId}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 text-gray-500 font-mono text-xs">
                          {shortId}…
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          {order.buyer_name ?? order.buyer?.name ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          {order.seller_name ?? order.seller?.name ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-gray-700 max-w-[180px] truncate">
                          {order.listing_title ?? order.listing?.title ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          ₹{Number(order.amount ?? order.price ?? 0).toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 py-3 text-gray-500">
                          {order.created_at
                            ? new Date(order.created_at).toLocaleDateString('en-IN')
                            : '—'}
                        </td>
                        <td className="px-4 py-3">
                          {order.status === 'pending' && (
                            <div className="flex gap-2">
                              <button
                                onClick={() =>
                                  handleStatusUpdate(orderId, 'approved')
                                }
                                disabled={
                                  actionLoading === `${orderId}-approved`
                                }
                                className="text-xs px-2.5 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                              >
                                {actionLoading === `${orderId}-approved`
                                  ? '…'
                                  : 'Approve'}
                              </button>
                              <button
                                onClick={() =>
                                  handleStatusUpdate(orderId, 'rejected')
                                }
                                disabled={
                                  actionLoading === `${orderId}-rejected`
                                }
                                className="text-xs px-2.5 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                              >
                                {actionLoading === `${orderId}-rejected`
                                  ? '…'
                                  : 'Reject'}
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={(p) => setPage(p)} />
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
