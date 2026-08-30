const { Pool } = require('pg');
const request = require('supertest');
require('dotenv').config({ path: '.env.test' });

/**
 * Returns a pg Pool connected to the test database.
 * Uses TEST_DATABASE_URL env var, falling back to DATABASE_URL.
 */
const getPool = () => {
  return new Pool({
    connectionString: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL,
    ssl: false,
  });
};

/**
 * Register a user and return the JWT token from the response.
 * Uses a unique email based on Date.now() to avoid collision between tests.
 * @param {import('express').Application} app
 * @param {'buyer'|'seller'} role
 * @param {object} extraData - Override any register fields.
 * @returns {Promise<string>} JWT token.
 */
const getToken = async (app, role, extraData = {}) => {
  const email = `test_${role}_${Date.now()}@example.com`;
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      name: `Test ${role}`,
      email,
      password: 'testpass123',
      role,
      ...extraData,
    });

  if (!res.body.data || !res.body.data.token) {
    throw new Error(
      `getToken failed for role=${role}: ${JSON.stringify(res.body)}`
    );
  }

  return res.body.data.token;
};

/**
 * Truncate all data tables in dependency-safe order.
 * @param {import('pg').Pool} pool
 */
const cleanDb = async (pool) => {
  await pool.query('TRUNCATE TABLE orders, listings, users RESTART IDENTITY CASCADE');
};

module.exports = { getPool, getToken, cleanDb };
