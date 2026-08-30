const listingRepository = require('../repositories/listing.repository');
const AppError = require('../utils/AppError');

/**
 * Get paginated listings with optional filters.
 */
const getListings = async (filters) => {
  return listingRepository.findAll(filters);
};

/**
 * Get a single listing by id. Throws 404 if not found.
 * @param {string} id
 */
const getListing = async (id) => {
  const listing = await listingRepository.findById(id);
  if (!listing) {
    throw new AppError(404, 'Listing not found');
  }
  return listing;
};

/**
 * Create a new listing for a seller.
 * @param {string} sellerId
 * @param {object} data
 */
const createListing = async (sellerId, data) => {
  return listingRepository.create(sellerId, data);
};

/**
 * Update a listing. Verifies seller ownership before modifying.
 * @param {string} id - Listing id.
 * @param {string} sellerId - Authenticated seller's id.
 * @param {object} data - Fields to update.
 */
const updateListing = async (id, sellerId, data) => {
  const listing = await listingRepository.findById(id);
  if (!listing) {
    throw new AppError(404, 'Listing not found');
  }

  if (listing.seller_id !== sellerId) {
    throw new AppError(403, 'You do not have permission to update this listing');
  }

  const updated = await listingRepository.update(id, data);
  return updated;
};

/**
 * Deactivate a listing. Verifies ownership and that no active orders exist.
 * @param {string} id
 * @param {string} sellerId
 */
const deactivateListing = async (id, sellerId) => {
  const listing = await listingRepository.findById(id);
  if (!listing) {
    throw new AppError(404, 'Listing not found');
  }

  if (listing.seller_id !== sellerId) {
    throw new AppError(403, 'You do not have permission to deactivate this listing');
  }

  const activeOrders = await listingRepository.hasActiveOrders(id);
  if (activeOrders) {
    throw new AppError(400, 'Cannot deactivate listing with pending or approved orders');
  }

  return listingRepository.setStatus(id, 'inactive');
};

/**
 * Get all listings for the authenticated seller.
 * @param {string} sellerId
 * @param {{ page?: number, limit?: number }} pagination
 */
const getMyListings = async (sellerId, pagination) => {
  return listingRepository.findBySellerId(sellerId, pagination);
};

module.exports = { getListings, getListing, createListing, updateListing, deactivateListing, getMyListings };
