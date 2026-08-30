const router = require('express').Router();
const orderController = require('../controllers/order.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { createOrderSchema, updateOrderStatusSchema } = require('../schemas/order.schema');

// Buyer – create order
router.post(
  '/',
  authenticate,
  authorize('buyer'),
  validate(createOrderSchema),
  orderController.createOrder
);

// Buyer – view own orders
router.get(
  '/my',
  authenticate,
  authorize('buyer'),
  orderController.getMyOrders
);

// Seller – view orders assigned to them
router.get(
  '/seller',
  authenticate,
  authorize('seller'),
  orderController.getSellerOrders
);

// Admin – view all orders
router.get(
  '/',
  authenticate,
  authorize('admin'),
  orderController.getAllOrders
);

// Admin + Seller – transition order status
router.patch(
  '/:id/status',
  authenticate,
  authorize('admin', 'seller'),
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

module.exports = router;
