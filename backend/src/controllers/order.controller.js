const orderService = require('../services/order.service');

/**
 * POST /api/orders
 * Buyer only – create a new order for an active listing.
 */
const createOrder = async (req, res, next) => {
  try {
    const { listing_id, requirements } = req.body;
    const order = await orderService.createOrder(req.user.id, listing_id, requirements);
    return res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders/my
 * Buyer only – get own orders with pagination.
 */
const getMyOrders = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const pagination = {
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    };
    const result = await orderService.getMyOrders(req.user.id, pagination);
    return res.json({ success: true, data: result.data, pagination: result.pagination });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders/seller
 * Seller only – get orders assigned to this seller.
 */
const getSellerOrders = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const pagination = {
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    };
    const result = await orderService.getSellerOrders(req.user.id, pagination);
    return res.json({ success: true, data: result.data, pagination: result.pagination });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/orders
 * Admin only – get all orders with optional status filter and pagination.
 */
const getAllOrders = async (req, res, next) => {
  try {
    const { page, limit, status } = req.query;
    const filters = {
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
      status,
    };
    const result = await orderService.getAllOrders(filters);
    return res.json({ success: true, data: result.data, pagination: result.pagination });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/orders/:id/status
 * Admin or Seller – transition order status via state machine.
 * admin_notes from body is forwarded on the user object for the service layer.
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, admin_notes } = req.body;
    // Attach admin_notes to user so the service can use it without extra params
    const userWithNotes = { ...req.user, adminNotes: admin_notes };
    const order = await orderService.transitionStatus(req.params.id, status, userWithNotes);
    return res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

module.exports = { createOrder, getMyOrders, getSellerOrders, getAllOrders, updateOrderStatus };
