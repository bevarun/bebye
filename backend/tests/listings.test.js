const request = require('supertest');
const app = require('../src/app');
const { getPool, getToken, cleanDb } = require('./setup');

let pool;
let sellerToken;
let sellerToken2;
let buyerToken;

const VALID_LISTING = {
  title: 'Guest Post on My Tech Site',
  description: 'High-quality guest post with dofollow link on our tech blog.',
  category: 'Guest Post',
  price: 99.99,
  website_url: 'https://mytechsite.example.com',
  domain_authority: 55,
  domain_rating: 48,
  delivery_time_days: 5,
};

beforeAll(async () => {
  pool = getPool();
});

afterAll(async () => {
  await pool.end();
});

beforeEach(async () => {
  await cleanDb(pool);
  sellerToken = await getToken(app, 'seller');
  sellerToken2 = await getToken(app, 'seller');
  buyerToken = await getToken(app, 'buyer');
});

// ─── Create listing ───────────────────────────────────────────────────────────

describe('POST /api/listings', () => {
  it('Seller creates listing → 201 with all expected fields', async () => {
    const res = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send(VALID_LISTING);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBeDefined();
    expect(res.body.data.title).toBe(VALID_LISTING.title);
    expect(res.body.data.price).toBe('99.99');
    expect(res.body.data.status).toBe('active');
    expect(res.body.data.domain_authority).toBe(55);
  });

  it('Buyer cannot create listing → 403', async () => {
    const res = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send(VALID_LISTING);

    expect(res.statusCode).toBe(403);
  });
});

// ─── Get listings ─────────────────────────────────────────────────────────────

describe('GET /api/listings', () => {
  beforeEach(async () => {
    await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send(VALID_LISTING);
  });

  it('returns active listings with pagination object', async () => {
    const res = await request(app).get('/api/listings');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.pagination).toBeDefined();
    expect(res.body.pagination.total).toBeGreaterThan(0);
    expect(res.body.pagination.page).toBe(1);
  });

  it('returns listing with seller_name field', async () => {
    const res = await request(app).get('/api/listings');
    expect(res.body.data[0].seller_name).toBeDefined();
  });
});

// ─── Get single listing ───────────────────────────────────────────────────────

describe('GET /api/listings/:id', () => {
  let listingId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send(VALID_LISTING);
    listingId = res.body.data.id;
  });

  it('returns listing with seller info (200)', async () => {
    const res = await request(app).get(`/api/listings/${listingId}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.id).toBe(listingId);
    expect(res.body.data.seller_name).toBeDefined();
    expect(res.body.data.seller_email).toBeDefined();
  });

  it('returns 404 for non-existent listing', async () => {
    const res = await request(app).get('/api/listings/00000000-0000-0000-0000-000000000099');
    expect(res.statusCode).toBe(404);
  });
});

// ─── Update listing ───────────────────────────────────────────────────────────

describe('PUT /api/listings/:id', () => {
  let listingId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send(VALID_LISTING);
    listingId = res.body.data.id;
  });

  it('Seller updates own listing → 200', async () => {
    const res = await request(app)
      .put(`/api/listings/${listingId}`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ title: 'Updated Title For My Listing', price: 149.99 });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.title).toBe('Updated Title For My Listing');
    expect(res.body.data.price).toBe('149.99');
  });

  it("Seller cannot update another seller's listing → 403", async () => {
    const res = await request(app)
      .put(`/api/listings/${listingId}`)
      .set('Authorization', `Bearer ${sellerToken2}`)
      .send({ title: 'Hacked Title Here' });

    expect(res.statusCode).toBe(403);
  });
});

// ─── Deactivate listing ───────────────────────────────────────────────────────

describe('PATCH /api/listings/:id/deactivate', () => {
  let listingId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send(VALID_LISTING);
    listingId = res.body.data.id;
  });

  it('Seller deactivates listing with no orders → 200', async () => {
    const res = await request(app)
      .patch(`/api/listings/${listingId}/deactivate`)
      .set('Authorization', `Bearer ${sellerToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('inactive');
  });

  it('Cannot deactivate listing with pending orders → 400', async () => {
    // Buyer creates an order on this listing, making it have an active order
    await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        listing_id: listingId,
        requirements: 'Please write an article about SaaS tools for startups.',
      });

    const res = await request(app)
      .patch(`/api/listings/${listingId}/deactivate`)
      .set('Authorization', `Bearer ${sellerToken}`);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/pending or approved/i);
  });
});
