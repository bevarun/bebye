import { Link } from "react-router-dom";
import StatusBadge from "../common/StatusBadge.jsx";

/**
 * ListingCard — displays a single listing in grid/card format.
 */
export default function ListingCard({ listing }) {
  const {
    id,
    title,
    category,
    price,
    website_url,
    domain_authority,
    domain_rating,
    delivery_time_days,
    status,
  } = listing;

  const displayUrl = website_url
    ? website_url.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : "";

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow p-5 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-semibold text-gray-900 leading-snug line-clamp-2 flex-1">
          {title}
        </h3>
        <StatusBadge status={status} />
      </div>

      {/* Category */}
      <span className="inline-block self-start px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs font-medium rounded">
        {category}
      </span>

      {/* Website URL */}
      {displayUrl && (
        <p className="text-sm text-gray-500 truncate" title={website_url}>
          🔗 {displayUrl}
        </p>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-gray-50 rounded-lg py-2">
          <p className="text-xs text-gray-500">DA</p>
          <p className="text-sm font-bold text-gray-800">
            {domain_authority ?? "—"}
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg py-2">
          <p className="text-xs text-gray-500">DR</p>
          <p className="text-sm font-bold text-gray-800">
            {domain_rating ?? "—"}
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg py-2">
          <p className="text-xs text-gray-500">Days</p>
          <p className="text-sm font-bold text-gray-800">
            {delivery_time_days ?? "—"}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100">
        <span className="text-lg font-bold text-blue-600">
          ₹{Number(price).toLocaleString("en-IN")}
        </span>
        <Link
          to={`/listings/${id}`}
          className="text-sm font-medium px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
