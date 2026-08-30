const request = require('supertest');
const app = require('../src/app');
const { getPool, getToken, cleanDb } = require('./setup');

let pool;
let buyerToken;
let sellerToken;

beforeAll(async () => {
  pool = getPool();
});

afterAll(async () => {
  await pool.end();
});

beforeEach(async () => {
  await cleanDb(pool);
  // Create fresh tokens for each test (users are re-created after cleanDb)
  buyerToken = await getToken(app, 'buyer');
  sellerToken = await getToken(app, 'seller');
});

// ─── Unauthenticated access ───────────────────────────────────────────────────

describe('Unauthenticated access', () => {
  it('should return 401 for GET /api/auth/me without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });

  it('should return 401 for POST /api/listings without token', async () => {
    const res = await request(app).post('/api/listings').send({});
    expect(res.statusCode).toBe(401);
  });

  it('should return 401 for GET /api/orders/my without token', async () => {
    const res = await request(app).get('/api/orders/my');
    expect(res.statusCode).toBe(401);
  });

  it('should return 401 for GET /api/admin/users without token', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.statusCode).toBe(401);
  });
});

// ─── Buyer role restrictions ──────────────────────────────────────────────────

describe('Buyer role restrictions', () => {
  it('Buyer cannot POST /api/listings → 403', async () => {
    const res = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        title: 'My Listing',
        description: 'Test description here',
        category: 'Guest Post',
        price: 99.99,
        website_url: 'https://example.com',
      });

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('Buyer cannot GET /api/orders/seller → 403', async () => {
    const res = await request(app)
      .get('/api/orders/seller')
      .set('Authorization', `Bearer ${buyerToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('Buyer cannot GET /api/admin/users → 403', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${buyerToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('Buyer cannot GET /api/admin/stats → 403', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${buyerToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });
});

// ─── Seller role restrictions ─────────────────────────────────────────────────

describe('Seller role restrictions', () => {
  it('Seller cannot GET /api/admin/users → 403', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${sellerToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('Seller cannot GET /api/orders (admin route) → 403', async () => {
    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${sellerToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('Seller cannot GET /api/orders/my (buyer route) → 403', async () => {
    const res = await request(app)
      .get('/api/orders/my')
      .set('Authorization', `Bearer ${sellerToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('Seller cannot POST /api/orders → 403', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ listing_id: '00000000-0000-0000-0000-000000000099', requirements: 'Some requirements here' });

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });
});
