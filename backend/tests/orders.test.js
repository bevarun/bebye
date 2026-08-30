const request = require('supertest');
const app = require('../src/app');
const { getPool, getToken, cleanDb } = require('./setup');

let pool;
let buyerToken;
let sellerToken;
let sellerToken2;
let adminToken;
let listingId;
let inactiveListingId;

const LISTING_BODY = {
  title: 'Premium Guest Post Placement',
  description: 'High-quality guest post on our authority site with DA 70+.',
  category: 'Guest Post',
  price: 199.00,
  website_url: 'https://authority-site.example.com',
  domain_authority: 70,
  delivery_time_days: 3,
};

beforeAll(async () => {
  pool = getPool();
});

afterAll(async () => {
  await pool.end();
});

beforeEach(async () => {
  await cleanDb(pool);

  // Create tokens
  buyerToken = await getToken(app, 'buyer');
  sellerToken = await getToken(app, 'seller');
  sellerToken2 = await getToken(app, 'seller');

  // Register admin via direct DB insert (cannot register via API)
  const adminEmail = `admin_${Date.now()}@test.com`;
  const bcrypt = require('bcryptjs');
  const hash = await bcrypt.hash('testpass123', 10);
  await pool.query(
    "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'admin')",
    ['Test Admin', adminEmail, hash]
  );
  const loginRes = await request(app).post('/api/auth/login').send({
    email: adminEmail,
    password: 'testpass123',
  });
  adminToken = loginRes.body.data.token;

  // Create an active listing
  const listingRes = await request(app)
    .post('/api/listings')
    .set('Authorization', `Bearer ${sellerToken}`)
    .send(LISTING_BODY);
  listingId = listingRes.body.data.id;

  // Create an inactive listing (deactivate after creation)
  const inactiveRes = await request(app)
    .post('/api/listings')
    .set('Authorization', `Bearer ${sellerToken2}`)
    .send({
      ...LISTING_BODY,
      title: 'Inactive Listing Test',
      website_url: 'https://inactive.example.com',
    });
  inactiveListingId = inactiveRes.body.data.id;

  await request(app)
    .patch(`/api/listings/${inactiveListingId}/deactivate`)
    .set('Authorization', `Bearer ${sellerToken2}`);
});

// ─── Create order ─────────────────────────────────────────────────────────────

describe('POST /api/orders', () => {
  it('Buyer creates order → 201, status=pending, amount equals listing price', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        listing_id: listingId,
        requirements: 'Please write a 1000-word article about cloud computing trends.',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('pending');
    expect(parseFloat(res.body.data.amount)).toBe(199.00);
    expect(res.body.data.buyer_id).toBeDefined();
  });

  it('Cannot order an inactive listing → 404', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        listing_id: inactiveListingId,
        requirements: 'This should fail because listing is inactive.',
      });

    expect(res.statusCode).toBe(404);
  });
});

// ─── Admin transitions ────────────────────────────────────────────────────────

describe('Admin order transitions', () => {
  let orderId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        listing_id: listingId,
        requirements: 'Article about machine learning in 2025 with dofollow link.',
      });
    orderId = res.body.data.id;
  });

  it('Admin approves pending order → 200, status=approved', async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved', admin_notes: 'Looks good, proceeding.' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('approved');
  });

  it('Admin rejects pending order → 200, status=rejected', async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'rejected', admin_notes: 'Content violates guidelines.' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('rejected');
  });

  it('Cannot transition rejected→approved → 400', async () => {
    // First reject
    await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'rejected' });

    // Now try to approve a rejected order
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });

    expect(res.statusCode).toBe(400);
  });
});

// ─── Seller transitions ───────────────────────────────────────────────────────

describe('Seller order transitions', () => {
  let orderId;

  beforeEach(async () => {
    // Create order
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        listing_id: listingId,
        requirements: 'Please write a detailed review of project management tools.',
      });
    orderId = orderRes.body.data.id;

    // Admin approves it so seller can complete
    await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });
  });

  it('Seller completes approved order → 200, status=completed', async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ status: 'completed' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('completed');
  });

  it('Cannot transition completed→anything → 400', async () => {
    // Complete the order
    await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ status: 'completed' });

    // Try to re-approve (invalid terminal state)
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });

    expect(res.statusCode).toBe(400);
  });

  it('Seller cannot complete a pending order (must be approved first) → 400', async () => {
    // Create fresh pending order
    const freshOrder = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        listing_id: listingId,
        requirements: 'Pending order that seller should not be able to complete.',
      });

    const res = await request(app)
      .patch(`/api/orders/${freshOrder.body.data.id}/status`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ status: 'completed' });

    expect(res.statusCode).toBe(400);
  });
});

// ─── Role restrictions on order transitions ───────────────────────────────────

describe('Order transition role restrictions', () => {
  let orderId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        listing_id: listingId,
        requirements: 'Test requirements for role restriction checks, minimum ten characters.',
      });
    orderId = res.body.data.id;
  });

  it('Buyer cannot transition any order → 403', async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ status: 'approved' });

    expect(res.statusCode).toBe(403);
  });

  it('Seller cannot approve/reject (admin-only) → 400 or 403', async () => {
    // The seller role is allowed to hit the endpoint (authorize passes for seller+admin)
    // but the state machine should reject it as the wrong role for pending→approved
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ status: 'approved' });

    // State machine will reject: seller cannot move pending→approved
    expect([400, 403]).toContain(res.statusCode);
  });

  it('Seller of a different listing cannot complete the order → 403', async () => {
    // Admin approve the order first
    await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });

    // sellerToken2 owns a different listing — should be forbidden
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${sellerToken2}`)
      .send({ status: 'completed' });

    expect(res.statusCode).toBe(403);
  });
});
