const { ZodError } = require('zod');
const AppError = require('../utils/AppError');

/**
 * Global Express error handler (4-argument signature).
 * Handles AppError, ZodError, PostgreSQL errors, and unknown errors.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // ── Already-formatted operational errors ─────────────────────────────────
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors || undefined,
    });
  }

  // ── Zod validation errors (if not caught by validate middleware) ──────────
  if (err instanceof ZodError) {
    const errors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // ── JWT library errors ─────────────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired, please login again' });
  }

  // ── PostgreSQL errors ──────────────────────────────────────────────────────
  if (err.code) {
    switch (err.code) {
      case '23505': // unique_violation
        return res.status(409).json({
          success: false,
          message: 'Resource already exists',
          detail: process.env.NODE_ENV !== 'production' ? err.detail : undefined,
        });

      case '23503': // foreign_key_violation
        return res.status(400).json({
          success: false,
          message: 'Referenced resource does not exist',
          detail: process.env.NODE_ENV !== 'production' ? err.detail : undefined,
        });

      case '23514': // check_violation
        return res.status(400).json({
          success: false,
          message: 'Data validation constraint failed',
          detail: process.env.NODE_ENV !== 'production' ? err.detail : undefined,
        });

      default:
        break;
    }
  }

  // ── Unknown / programmer errors ────────────────────────────────────────────
  console.error('UNHANDLED ERROR:', err);

  return res.status(500).json({
    success: false,
    message:
      process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred. Please try again later.'
        : err.message,
    stack: process.env.NODE_ENV !== 'production' ? err.stack : undefined,
  });
};

module.exports = { errorHandler };
