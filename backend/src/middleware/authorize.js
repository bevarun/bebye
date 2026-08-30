const AppError = require('../utils/AppError');

/**
 * Role-based access control middleware factory.
 * @param {...string} roles - Allowed roles (e.g. 'admin', 'seller').
 * @returns {Function} Express middleware.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required.'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, 'Access denied. Insufficient permissions.'));
    }

    next();
  };
};

module.exports = { authorize };
