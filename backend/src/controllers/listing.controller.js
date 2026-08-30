const listingService = require('../services/listing.service');

/**
 * GET /api/listings
 * Public route – parse query filters, return paginated listings.
 */
const getListings = async (req, res, next) => {
  try {
    const { page, limit, category, minPrice, maxPrice, minDA, maxDA, search } = req.query;
    const filters = {
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
      category,
      minPrice,
      maxPrice,
      minDA,
      maxDA,
      search,
      status: 'active',
    };

    const result = await listingService.getListings(filters);
    return res.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/listings/:id
 * Public route – return single listing with seller info.
 */
const getListing = async (req, res, next) => {
  try {
    const listing = await listingService.getListing(req.params.id);
    return res.json({ success: true, data: listing });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/listings
 * Seller only – create a new listing.
 */
const createListing = async (req, res, next) => {
  try {
    const listing = await listingService.createListing(req.user.id, req.body);
    return res.status(201).json({ success: true, data: listing });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/listings/:id
 * Seller only – update own listing.
 */
const updateListing = async (req, res, next) => {
  try {
    const listing = await listingService.updateListing(req.params.id, req.user.id, req.body);
    return res.json({ success: true, data: listing });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/listings/:id/deactivate
 * Seller only – deactivate own listing (if no active orders).
 */
const deactivateListing = async (req, res, next) => {
  try {
    const listing = await listingService.deactivateListing(req.params.id, req.user.id);
    return res.json({ success: true, data: listing });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/listings/my
 * Seller only – get own listings with pagination.
 */
const getMyListings = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const pagination = {
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    };

    const result = await listingService.getMyListings(req.user.id, pagination);
    return res.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getListings, getListing, createListing, updateListing, deactivateListing, getMyListings };
