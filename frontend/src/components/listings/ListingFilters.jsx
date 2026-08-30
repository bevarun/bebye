import { useState } from 'react';

const CATEGORIES = [
  'All',
  'Guest Post',
  'Link Insertion',
  'Sponsored Post',
  'Homepage Link',
  'Niche Edit',
];

/**
 * ListingFilters — controlled filter form for the marketplace.
 * Props:
 *   filters: { search, category, minPrice, maxPrice, minDA }
 *   onFilterChange: (filters) => void
 */
export default function ListingFilters({ filters, onFilterChange }) {
  const [local, setLocal] = useState({ ...filters });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocal((prev) => ({ ...prev, [name]: value }));
  };

  const handleApply = (e) => {
    e.preventDefault();
    onFilterChange({ ...local, page: 1 });
  };

  const handleReset = () => {
    const reset = {
      search: '',
      category: 'All',
      minPrice: '',
      maxPrice: '',
      minDA: '',
      page: 1,
    };
    setLocal(reset);
    onFilterChange(reset);
  };

  return (
    <form onSubmit={handleApply} className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-4">
      <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
        Filters
      </h2>

      {/* Search */}
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          Search
        </label>
        <input
          type="text"
          name="search"
          value={local.search ?? ''}
          onChange={handleChange}
          placeholder="Title or keyword..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          Category
        </label>
        <select
          name="category"
          value={local.category ?? 'All'}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Price range */}
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          Price (₹)
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            name="minPrice"
            value={local.minPrice ?? ''}
            onChange={handleChange}
            placeholder="Min"
            min="0"
            className="w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="number"
            name="maxPrice"
            value={local.maxPrice ?? ''}
            onChange={handleChange}
            placeholder="Max"
            min="0"
            className="w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Min DA */}
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          Min Domain Authority
        </label>
        <input
          type="number"
          name="minDA"
          value={local.minDA ?? ''}
          onChange={handleChange}
          placeholder="e.g. 30"
          min="0"
          max="100"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          className="flex-1 bg-blue-600 text-white text-sm font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Apply
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="flex-1 bg-gray-100 text-gray-700 text-sm font-medium py-2 rounded-lg hover:bg-gray-200 transition-colors"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
