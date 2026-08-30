const authService = require('../services/auth.service');

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    return res.json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * Returns the decoded JWT payload attached by the authenticate middleware.
 */
const getMe = async (req, res, next) => {
  try {
    return res.json({
      success: true,
      data: { user: req.user },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe };
