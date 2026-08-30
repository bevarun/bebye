const { ZodError } = require('zod');
const AppError = require('../utils/AppError');

/**
 * Validation middleware factory using Zod schemas.
 * Validates req.body and passes formatted errors to next() on failure.
 * @param {import('zod').ZodSchema} schema
 * @returns {Function} Express middleware.
 */
const validate = (schema) => {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const errors = err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        return next(new AppError(400, 'Validation failed', errors));
      }
      next(err);
    }
  };
};

module.exports = { validate };
