const userRepository = require('../repositories/user.repository');
const listingRepository = require('../repositories/listing.repository');
const orderRepository = require('../repositories/order.repository');

/**
 * GET /api/admin/users
 * Returns paginated list of all users (without password_hash).
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const pagination = {
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    };
    const result = await userRepository.findAll(pagination);
    return res.json({ success: true, data: result.data, pagination: result.pagination });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/admin/stats
 * Returns platform statistics: user counts by role, listing total,
 * order counts by status, and total completed revenue.
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [usersByRole, listingsTotals, ordersByStatus, completedRevenue] = await Promise.all([
      userRepository.countByRole(),
      listingRepository.findAll({ page: 1, limit: 1, status: undefined }),
      orderRepository.countByStatus(),
      orderRepository.sumCompletedAmount(),
    ]);

    return res.json({
      success: true,
      data: {
        users: usersByRole,
        listings: {
          total: listingsTotals.pagination.total,
        },
        orders: ordersByStatus,
        revenue: {
          completed: completedRevenue,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, getDashboardStats };
