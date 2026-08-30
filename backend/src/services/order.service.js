const pool = require('../config/db');
const orderRepository = require('../repositories/order.repository');
const listingRepository = require('../repositories/listing.repository');
const AppError = require('../utils/AppError');

/**
 * Order state machine.
 * Keys are current statuses; values map next status → allowed roles.
 */
const STATE_MACHINE = {
  pending: {
    approved: ['admin'],
    rejected: ['admin'],
  },
  approved: {
    completed: ['seller'],
  },
  rejected: {},
  completed: {},
};

/**
 * Create an order for an active listing inside a transaction.
 * Locks the listing row with FOR UPDATE to prevent overselling.
 * @param {string} buyerId
 * @param {string} listingId
 * @param {string} requirements
 * @returns {object} Created order.
 */
const createOrder = async (buyerId, listingId, requirements) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Lock listing row and verify it's active
    const listingResult = await client.query(
      "SELECT * FROM listings WHERE id = $1 AND status = 'active' FOR UPDATE",
      [listingId]
    );

    if (listingResult.rowCount === 0) {
      throw new AppError(404, 'Listing not found or is not active');
    }

    const listing = listingResult.rows[0];

    const order = await orderRepository.create(client, {
      buyerId,
      listingId,
      sellerId: listing.seller_id,
      requirements,
      amount: listing.price,
    });

    await client.query('COMMIT');
    return order;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

/**
 * Transition an order's status using the state machine.
 * @param {string} orderId
 * @param {string} newStatus
 * @param {{ id: string, role: string }} user - Authenticated user.
 * @returns {object} Updated order.
 */
const transitionStatus = async (orderId, newStatus, user) => {
  const order = await orderRepository.findById(orderId);
  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  const currentStatus = order.status;
  const allowedTransitions = STATE_MACHINE[currentStatus] || {};

  // Check if the target status is a valid next state at all
  if (!Object.prototype.hasOwnProperty.call(allowedTransitions, newStatus)) {
    throw new AppError(
      400,
      `Invalid status transition from '${currentStatus}' to '${newStatus}'`
    );
  }

  // Check if the requesting user's role is allowed to make this transition
  const allowedRoles = allowedTransitions[newStatus];
  if (!allowedRoles.includes(user.role)) {
    throw new AppError(
      403,
      `Your role '${user.role}' cannot transition an order from '${currentStatus}' to '${newStatus}'`
    );
  }

  // Sellers can only complete their own orders
  if (user.role === 'seller' && order.seller_id !== user.id) {
    throw new AppError(403, 'You can only update orders assigned to you');
  }

  const adminNotes = user.role === 'admin' ? (user.adminNotes || null) : null;

  const updated = await orderRepository.atomicUpdateStatus(
    orderId,
    currentStatus,
    newStatus,
    adminNotes
  );

  if (!updated) {
    throw new AppError(409, 'Order status changed by a concurrent request. Please refresh and try again.');
  }

  return updated;
};

/**
 * Get paginated orders for the authenticated buyer.
 */
const getMyOrders = async (buyerId, pagination) => {
  return orderRepository.findByBuyerId(buyerId, pagination);
};

/**
 * Get paginated orders for the authenticated seller.
 */
const getSellerOrders = async (sellerId, pagination) => {
  return orderRepository.findBySellerId(sellerId, pagination);
};

/**
 * Get all orders (admin view) with optional status filter.
 */
const getAllOrders = async (filters) => {
  return orderRepository.findAll(filters);
};

module.exports = { createOrder, transitionStatus, getMyOrders, getSellerOrders, getAllOrders };
