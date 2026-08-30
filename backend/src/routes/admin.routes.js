const router = require('express').Router();
const adminController = require('../controllers/admin.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

// All admin routes require authentication and admin role
router.use(authenticate, authorize('admin'));

router.get('/users', adminController.getAllUsers);
router.get('/stats', adminController.getDashboardStats);

module.exports = router;
