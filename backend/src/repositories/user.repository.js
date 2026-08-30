const pool = require('../config/db');

/**
 * Find a user by email (includes password_hash for auth comparison).
 * @param {string} email
 * @returns {object|null}
 */
const findByEmail = async (email) => {
  const result = await pool.query(
    'SELECT id, name, email, password_hash, role, created_at, updated_at FROM users WHERE email = $1',
    [email]
  );
  return result.rows[0] || null;
};

/**
 * Find a user by id (excludes password_hash).
 * @param {string} id
 * @returns {object|null}
 */
const findById = async (id) => {
  const result = await pool.query(
    'SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
};

/**
 * Create a new user.
 * @param {{ name: string, email: string, passwordHash: string, role: string }} data
 * @returns {object} Created user (without password_hash).
 */
const create = async ({ name, email, passwordHash, role }) => {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, passwordHash, role]
  );
  return result.rows[0];
};

/**
 * Paginated list of all users (without password_hash).
 * @param {{ page?: number, limit?: number }} options
 * @returns {{ data: object[], pagination: object }}
 */
const findAll = async ({ page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;

  const [countResult, dataResult] = await Promise.all([
    pool.query('SELECT COUNT(*) FROM users'),
    pool.query(
      'SELECT id, name, email, role, created_at, updated_at FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    ),
  ]);

  const total = parseInt(countResult.rows[0].count, 10);

  return {
    data: dataResult.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Count users grouped by role.
 * @returns {{ buyer: number, seller: number, admin: number }}
 */
const countByRole = async () => {
  const result = await pool.query(
    `SELECT role, COUNT(*)::int AS count FROM users GROUP BY role`
  );

  const counts = { buyer: 0, seller: 0, admin: 0 };
  for (const row of result.rows) {
    counts[row.role] = row.count;
  }
  return counts;
};

module.exports = { findByEmail, findById, create, findAll, countByRole };
