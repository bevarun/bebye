const jwt = require('jsonwebtoken');
const AppError = require('./AppError');

/**
 * Signs a JWT access token with the given payload.
 * @param {object} payload - Data to embed (id, email, role).
 * @returns {string} Signed JWT string.
 */
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });
};

/**
 * Verifies a JWT and returns the decoded payload.
 * Throws AppError(401) on invalid or expired tokens.
 * @param {string} token
 * @returns {object} Decoded payload.
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError(401, 'Token expired, please login again');
    }
    throw new AppError(401, 'Invalid token');
  }
};

module.exports = { generateToken, verifyToken };
