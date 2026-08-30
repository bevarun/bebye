const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/user.repository');
const { generateToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');

/**
 * Strip password_hash from a user object before returning it to the client.
 * @param {object} user
 * @returns {object}
 */
const safeUser = (user) => {
  // eslint-disable-next-line no-unused-vars
  const { password_hash, ...rest } = user;
  return rest;
};

/**
 * Register a new buyer or seller.
 * @param {{ name, email, password, role }} data
 * @returns {{ user: object, token: string }}
 */
const register = async ({ name, email, password, role }) => {
  const existing = await userRepository.findByEmail(email);
  if (existing) {
    throw new AppError(409, 'Email address is already registered');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await userRepository.create({ name, email, passwordHash, role });

  const token = generateToken({ id: user.id, email: user.email, role: user.role });

  return { user: safeUser(user), token };
};

/**
 * Login with email + password.
 * @param {{ email, password }} data
 * @returns {{ user: object, token: string }}
 */
const login = async ({ email, password }) => {
  const user = await userRepository.findByEmail(email);

  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const passwordMatch = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatch) {
    throw new AppError(401, 'Invalid email or password');
  }

  const token = generateToken({ id: user.id, email: user.email, role: user.role });

  return { user: safeUser(user), token };
};

module.exports = { register, login };
