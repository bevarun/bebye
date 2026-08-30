import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios.js';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deactivating, setDeactivating] = useState(null);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/listings/my', {
        params: { page, limit: 10 },
      });
      setListings(data.listings ?? data.data ?? []);
      setPagination(data.pagination ?? null);
    } catch {
      setError('Failed to load listings.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleDeactivate = async (listingId) => {
    if (!window.confirm('Deactivate this listing?')) return;
    setDeactivating(listingId);
    try {
      await api.patch(`/listings/${listingId}/status`, { status: 'inactive' });
      toast.success('Listing deactivated.');
      fetchListings();
    } catch (err) {
      toast.error(
        err.response?.data?.message ?? 'Failed to deactivate listing.'
      );
    } finally {
      setDeactivating(null);
    }
  };

  return (
    <DashboardLayout role="seller">
      <div className="max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Listings</h1>
          <a
            href="/seller/listings/create"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
          >
            ➕ New Listing
          </a>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <p className="text-red-500 text-sm">{error}</p>
        ) : listings.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-4xl mb-3">📋</p>
            <p className="font-medium text-gray-600">No listings yet</p>
            <p className="text-sm">Create your first listing to start receiving orders.</p>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]">
                <thead>
                  <tr className="bg-gray-50 text-left border-b border-gray-200">
                    <th className="px-4 py-3 font-semibold text-gray-600">Title</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Category</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Price (₹)</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">DA</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">DR</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Status</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {listings.map((listing) => (
                    <tr key={listing.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-gray-900 font-medium max-w-xs truncate">
                        {listing.title}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{listing.category}</td>
                      <td className="px-4 py-3 text-gray-700">
                        ₹{Number(listing.price).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {listing.domain_authority ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {listing.domain_rating ?? '—'}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={listing.status} />
                      </td>
                      <td className="px-4 py-3">
                        {listing.status === 'active' && (
                          <button
                            onClick={() => handleDeactivate(listing.id)}
                            disabled={deactivating === listing.id}
                            className="text-xs px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-red-50 hover:text-red-600 disabled:opacity-50 transition-colors"
                          >
                            {deactivating === listing.id
                              ? 'Deactivating…'
                              : 'Deactivate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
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
