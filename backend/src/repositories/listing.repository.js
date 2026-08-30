const pool = require('../config/db');

/**
 * Dynamically build a WHERE clause from provided filters.
 * Returns { whereClause, params } where params are positional ($1, $2, …).
 */
const buildWhereClause = ({ category, minPrice, maxPrice, minDA, maxDA, search, status }) => {
  const conditions = [];
  const params = [];

  // status defaults to 'active' for public browsing
  if (status) {
    params.push(status);
    conditions.push(`l.status = $${params.length}`);
  }

  if (category) {
    params.push(category);
    conditions.push(`l.category = $${params.length}`);
  }

  if (minPrice !== undefined && minPrice !== null && minPrice !== '') {
    params.push(Number(minPrice));
    conditions.push(`l.price >= $${params.length}`);
  }

  if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
    params.push(Number(maxPrice));
    conditions.push(`l.price <= $${params.length}`);
  }

  if (minDA !== undefined && minDA !== null && minDA !== '') {
    params.push(Number(minDA));
    conditions.push(`l.domain_authority >= $${params.length}`);
  }

  if (maxDA !== undefined && maxDA !== null && maxDA !== '') {
    params.push(Number(maxDA));
    conditions.push(`l.domain_authority <= $${params.length}`);
  }

  if (search) {
    params.push(`%${search}%`);
    conditions.push(
      `(l.title ILIKE $${params.length} OR l.description ILIKE $${params.length} OR l.category ILIKE $${params.length})`
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params };
};

/**
 * Paginated listing search with optional filters.
 */
const findAll = async ({
  page = 1,
  limit = 20,
  category,
  minPrice,
  maxPrice,
  minDA,
  maxDA,
  search,
  status = 'active',
} = {}) => {
  const offset = (page - 1) * limit;
  const { whereClause, params } = buildWhereClause({
    category,
    minPrice,
    maxPrice,
    minDA,
    maxDA,
    search,
    status,
  });

  const countParams = [...params];
  const dataParams = [...params, limit, offset];

  const [countResult, dataResult] = await Promise.all([
    pool.query(
      `SELECT COUNT(*) FROM listings l ${whereClause}`,
      countParams
    ),
    pool.query(
      `SELECT l.*, u.name AS seller_name
       FROM listings l
       JOIN users u ON l.seller_id = u.id
       ${whereClause}
       ORDER BY l.created_at DESC
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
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
 * Find a single listing by id, joined with seller info.
 * @param {string} id
 * @returns {object|null}
 */
const findById = async (id) => {
  const result = await pool.query(
    `SELECT l.*, u.name AS seller_name, u.email AS seller_email
     FROM listings l
     JOIN users u ON l.seller_id = u.id
     WHERE l.id = $1`,
    [id]
  );
  return result.rows[0] || null;
};

/**
 * Get all listings for a given seller, paginated.
 * @param {string} sellerId
 * @param {{ page?: number, limit?: number }} options
 */
const findBySellerId = async (sellerId, { page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;

  const [countResult, dataResult] = await Promise.all([
    pool.query('SELECT COUNT(*) FROM listings WHERE seller_id = $1', [sellerId]),
    pool.query(
      `SELECT * FROM listings WHERE seller_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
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
 * Create a new listing.
 */
const create = async (
  sellerId,
  { title, description, category, price, website_url, domain_authority, domain_rating, delivery_time_days }
) => {
  const result = await pool.query(
    `INSERT INTO listings
       (seller_id, title, description, category, price, website_url,
        domain_authority, domain_rating, delivery_time_days)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      sellerId,
      title,
      description,
      category,
      price,
      website_url,
      domain_authority ?? null,
      domain_rating ?? null,
      delivery_time_days ?? null,
    ]
  );
  return result.rows[0];
};

/**
 * Partial update of a listing.
 * Only sets fields that are present in updateData.
 * @param {string} id
 * @param {object} updateData
 * @returns {object|null}
 */
const update = async (id, updateData) => {
  const allowedFields = [
    'title',
    'description',
    'category',
    'price',
    'website_url',
    'domain_authority',
    'domain_rating',
    'delivery_time_days',
  ];

  const setClauses = [];
  const params = [];

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(updateData, field)) {
      params.push(updateData[field]);
      setClauses.push(`${field} = $${params.length}`);
    }
  }

  if (setClauses.length === 0) return null;

  params.push(id);
  const result = await pool.query(
    `UPDATE listings SET ${setClauses.join(', ')} WHERE id = $${params.length} RETURNING *`,
    params
  );
  return result.rows[0] || null;
};

/**
 * Set listing status (active/inactive).
 * @param {string} id
 * @param {string} status
 * @returns {object|null}
 */
const setStatus = async (id, status) => {
  const result = await pool.query(
    'UPDATE listings SET status = $1 WHERE id = $2 RETURNING *',
    [status, id]
  );
  return result.rows[0] || null;
};

/**
 * Check if a listing has any active (pending or approved) orders.
 * @param {string} listingId
 * @returns {boolean}
 */
const hasActiveOrders = async (listingId) => {
  const result = await pool.query(
    `SELECT 1 FROM orders
     WHERE listing_id = $1 AND status IN ('pending', 'approved')
     LIMIT 1`,
    [listingId]
  );
  return result.rowCount > 0;
};

module.exports = { findAll, findById, findBySellerId, create, update, setStatus, hasActiveOrders };
