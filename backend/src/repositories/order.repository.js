const pool = require('../config/db');

/**
 * Create an order inside an existing transaction (requires client).
 * @param {import('pg').PoolClient} client - Active transaction client.
 * @param {{ buyerId, listingId, sellerId, requirements, amount }} data
 * @returns {object} Created order row.
 */
const create = async (client, { buyerId, listingId, sellerId, requirements, amount }) => {
  const result = await client.query(
    `INSERT INTO orders (buyer_id, listing_id, seller_id, requirements, amount)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [buyerId, listingId, sellerId, requirements, amount]
  );
  return result.rows[0];
};

/**
 * Find an order by id, joined with listing, buyer, and seller names.
 * @param {string} id
 * @returns {object|null}
 */
const findById = async (id) => {
  const result = await pool.query(
    `SELECT o.*,
            l.title  AS listing_title,
            b.name   AS buyer_name,
            s.name   AS seller_name
     FROM orders o
     JOIN listings l ON o.listing_id = l.id
     JOIN users    b ON o.buyer_id   = b.id
     JOIN users    s ON o.seller_id  = s.id
     WHERE o.id = $1`,
    [id]
  );
  return result.rows[0] || null;
};

/**
 * Paginated orders for a buyer.
 * @param {string} buyerId
 * @param {{ page?: number, limit?: number }} options
 */
const findByBuyerId = async (buyerId, { page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;

  const [countResult, dataResult] = await Promise.all([
    pool.query('SELECT COUNT(*) FROM orders WHERE buyer_id = $1', [buyerId]),
    pool.query(
      `SELECT o.*, l.title AS listing_title, s.name AS seller_name
       FROM orders o
       JOIN listings l ON o.listing_id = l.id
       JOIN users    s ON o.seller_id  = s.id
       WHERE o.buyer_id = $1
       ORDER BY o.created_at DESC
       LIMIT $2 OFFSET $3`,
      [buyerId, limit, offset]
    ),
  ]);

  const total = parseInt(countResult.rows[0].count, 10);

  return {
    data: dataResult.rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

/**
 * Paginated orders for a seller.
 * @param {string} sellerId
 * @param {{ page?: number, limit?: number }} options
 */
const findBySellerId = async (sellerId, { page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;

  const [countResult, dataResult] = await Promise.all([
    pool.query('SELECT COUNT(*) FROM orders WHERE seller_id = $1', [sellerId]),
    pool.query(
      `SELECT o.*, l.title AS listing_title, b.name AS buyer_name
       FROM orders o
       JOIN listings l ON o.listing_id = l.id
       JOIN users    b ON o.buyer_id   = b.id
       WHERE o.seller_id = $1
       ORDER BY o.created_at DESC
       LIMIT $2 OFFSET $3`,
      [sellerId, limit, offset]
    ),
  ]);

  const total = parseInt(countResult.rows[0].count, 10);

  return {
    data: dataResult.rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

/**
 * Paginated list of all orders (admin view), with optional status filter.
 * @param {{ page?: number, limit?: number, status?: string }} options
 */
const findAll = async ({ page = 1, limit = 20, status } = {}) => {
  const offset = (page - 1) * limit;

  let baseQuery = `
    FROM orders o
    JOIN listings l ON o.listing_id = l.id
    JOIN users    b ON o.buyer_id   = b.id
    JOIN users    s ON o.seller_id  = s.id`;

  const params = [];
  let whereClause = '';

  if (status) {
    params.push(status);
    whereClause = `WHERE o.status = $${params.length}`;
  }

  const countParams = [...params];
  const dataParams = [...params, limit, offset];

  const [countResult, dataResult] = await Promise.all([
    pool.query(`SELECT COUNT(*) ${baseQuery} ${whereClause}`, countParams),
    pool.query(
      `SELECT o.*, l.title AS listing_title, b.name AS buyer_name, s.name AS seller_name
       ${baseQuery}
       ${whereClause}
       ORDER BY o.created_at DESC
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
    ),
  ]);

  const total = parseInt(countResult.rows[0].count, 10);

  return {
    data: dataResult.rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

/**
 * Atomic status transition using optimistic locking on current status.
 * Returns null if the row was not found or current status did not match.
 * @param {string} id
 * @param {string} currentStatus - Expected current status (prevents race conditions).
 * @param {string} newStatus
 * @param {string|null} adminNotes
 * @returns {object|null}
 */
const atomicUpdateStatus = async (id, currentStatus, newStatus, adminNotes = null) => {
  const result = await pool.query(
    `UPDATE orders
     SET status = $1, admin_notes = $2, updated_at = NOW()
     WHERE id = $3 AND status = $4
     RETURNING *`,
    [newStatus, adminNotes, id, currentStatus]
  );
  return result.rowCount === 0 ? null : result.rows[0];
};

/**
 * Count orders grouped by status.
 * @returns {{ pending: number, approved: number, rejected: number, completed: number }}
 */
const countByStatus = async () => {
  const result = await pool.query(
    'SELECT status, COUNT(*)::int AS count FROM orders GROUP BY status'
  );
  const counts = { pending: 0, approved: 0, rejected: 0, completed: 0 };
  for (const row of result.rows) {
    counts[row.status] = row.count;
  }
  return counts;
};

/**
 * Sum of amounts for all completed orders (total platform revenue).
 * @returns {number}
 */
const sumCompletedAmount = async () => {
  const result = await pool.query(
    "SELECT COALESCE(SUM(amount), 0)::numeric AS total FROM orders WHERE status = 'completed'"
  );
  return parseFloat(result.rows[0].total);
};

module.exports = {
  create,
  findById,
  findByBuyerId,
  findBySellerId,
  findAll,
  atomicUpdateStatus,
  countByStatus,
  sumCompletedAmount,
};
