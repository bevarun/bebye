import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios.js';
import ListingCard from '../../components/listings/ListingCard.jsx';
import ListingFilters from '../../components/listings/ListingFilters.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import Navbar from '../../components/layout/Navbar.jsx';

const DEFAULT_FILTERS = {
  search: '',
  category: 'All',
  minPrice: '',
  maxPrice: '',
  minDA: '',
  page: 1,
  limit: 12,
};

export default function Marketplace() {
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchListings = useCallback(async (currentFilters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (currentFilters.search) params.search = currentFilters.search;
      if (currentFilters.category && currentFilters.category !== 'All')
        params.category = currentFilters.category;
      if (currentFilters.minPrice) params.minPrice = currentFilters.minPrice;
      if (currentFilters.maxPrice) params.maxPrice = currentFilters.maxPrice;
      if (currentFilters.minDA) params.minDA = currentFilters.minDA;
      params.page = currentFilters.page ?? 1;
      params.limit = currentFilters.limit ?? 12;

      const { data } = await api.get('/listings', { params });
      setListings(data.listings ?? data.data ?? []);
      setPagination(data.pagination ?? null);
    } catch {
      setError('Failed to load listings. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchListings(filters);
  }, [filters, fetchListings]);

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters, page: newFilters.page ?? 1 }));
  };

  const handlePageChange = (newPage) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Marketplace</h1>
          <p className="text-gray-500 text-sm mt-1">
            Browse verified websites available for guest posts
          </p>
        </div>

        <div className="flex gap-6 items-start">
          {/* Sidebar filters */}
          <div className="w-64 flex-shrink-0">
            <ListingFilters filters={filters} onFilterChange={handleFilterChange} />
          </div>

          {/* Main content */}
          <div className="flex-1">
            {loading ? (
              <LoadingSpinner size="lg" />
            ) : error ? (
              <div className="text-center py-16">
                <p className="text-red-500">{error}</p>
                <button
                  onClick={() => fetchListings(filters)}
                  className="mt-4 text-sm text-blue-600 hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : listings.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <p className="text-5xl mb-4">🔍</p>
                <p className="text-lg font-medium text-gray-600">No listings found</p>
                <p className="text-sm">Try adjusting your filters</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {listings.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} />
                  ))}
                </div>
                {pagination && (
                  <Pagination
                    pagination={pagination}
                    onPageChange={handlePageChange}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
