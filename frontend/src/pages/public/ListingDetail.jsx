import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/axios.js";
import { useAuth } from "../../hooks/useAuth.js";
import Navbar from "../../components/layout/Navbar.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";

export default function ListingDetail() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [requirements, setRequirements] = useState("");
  const [ordering, setOrdering] = useState(false);
  const [orderError, setOrderError] = useState("");

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const { data } = await api.get(`/listings/${id}`);
        setListing(data.data ?? data);
      } catch {
        setError("Listing not found or unavailable.");
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!requirements.trim()) {
      setOrderError("Please describe your requirements.");
      return;
    }
    setOrdering(true);
    setOrderError("");
    try {
      await api.post("/orders", {
        listing_id: listing.id,
        requirements: requirements.trim(),
      });
      toast.success("Order placed successfully!");
      navigate("/buyer/orders");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to place order. Please try again.";
      setOrderError(msg);
    } finally {
      setOrdering(false);
    }
  };

  if (loading)
    return (
      <>
        <Navbar />
        <LoadingSpinner size="lg" fullScreen />
      </>
    );
  if (error)
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex flex-col items-center justify-center text-gray-500">
          <p className="text-5xl mb-4">😕</p>
          <p className="text-lg font-medium">{error}</p>
        </div>
      </>
    );

  const isBuyer = isAuthenticated && user?.role === "buyer";

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <p className="text-sm text-gray-400 mb-4">
          <a href="/marketplace" className="hover:text-blue-600">
            Marketplace
          </a>{" "}
          / <span className="text-gray-600">{listing.title}</span>
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main info */}
          <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-2xl font-bold text-gray-900">
                {listing.title}
              </h1>
              <StatusBadge status={listing.status} />
            </div>

            <span className="inline-block self-start px-3 py-1 bg-indigo-50 text-indigo-700 text-sm font-medium rounded-full">
              {listing.category}
            </span>

            {listing.description && (
              <div>
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Description
                </h2>
                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">
                  {listing.description}
                </p>
              </div>
            )}

            {listing.website_url && (
              <div>
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  Website
                </h2>
                <a
                  href={listing.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-sm break-all"
                >
                  {listing.website_url}
                </a>
              </div>
            )}

            {listing.seller_name && (
              <div>
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  Seller
                </h2>
                <p className="text-gray-700 text-sm">{listing.seller_name}</p>
              </div>
            )}
          </div>

          {/* Pricing sidebar */}
          <div className="flex flex-col gap-4">
            {/* Price card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
              <p className="text-3xl font-extrabold text-blue-600 mb-1">
                ₹{Number(listing.price).toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-gray-400 mb-4">per guest post</p>

              <div className="grid grid-cols-2 gap-3 text-center mb-4">
                <div className="bg-gray-50 rounded-xl py-2">
                  <p className="text-xs text-gray-500 mb-0.5">DA</p>
                  <p className="text-lg font-bold text-gray-800">
                    {listing.domain_authority ?? "—"}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl py-2">
                  <p className="text-xs text-gray-500 mb-0.5">DR</p>
                  <p className="text-lg font-bold text-gray-800">
                    {listing.domain_rating ?? "—"}
                  </p>
                </div>
              </div>

              <p className="text-sm text-gray-600 text-center">
                ⏱ Delivery in{" "}
                <span className="font-semibold">
                  {listing.delivery_time_days} day(s)
                </span>
              </p>
            </div>

            {/* Order form — buyers only */}
            {isBuyer && listing.status === "active" && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
                <h2 className="text-base font-semibold text-gray-900 mb-3">
                  Place an Order
                </h2>
                <form onSubmit={handleOrder} className="flex flex-col gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Your Requirements *
                    </label>
                    <textarea
                      rows={4}
                      value={requirements}
                      onChange={(e) => {
                        setRequirements(e.target.value);
                        setOrderError("");
                      }}
                      placeholder="Describe your topic, anchor text, target URL, and any special instructions…"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>
                  {orderError && (
                    <p className="text-xs text-red-600">{orderError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={ordering}
                    className="w-full bg-blue-600 text-white font-semibold py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
                  >
                    {ordering ? "Placing Order…" : "Place Order"}
                  </button>
                </form>
              </div>
            )}

            {!isAuthenticated && (
              <div className="bg-blue-50 rounded-xl p-4 text-center">
                <p className="text-sm text-gray-600 mb-2">
                  Sign in as a buyer to place an order
                </p>
                <a
                  href="/login"
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  Sign In →
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
