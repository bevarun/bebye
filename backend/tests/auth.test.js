const request = require('supertest');
const app = require('../src/app');
const { getPool, cleanDb } = require('./setup');

let pool;

beforeAll(async () => {
  pool = getPool();
});

afterAll(async () => {
  await pool.end();
});

beforeEach(async () => {
  await cleanDb(pool);
});

// ─── POST /api/auth/register ──────────────────────────────────────────────────

describe('POST /api/auth/register', () => {
  it('should register a buyer successfully (201)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Buyer',
      email: 'buyer@test.com',
      password: 'password123',
      role: 'buyer',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Registration successful');
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.role).toBe('buyer');
    expect(res.body.data.user.password_hash).toBeUndefined();
  });

  it('should register a seller successfully (201)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Seller',
      email: 'seller@test.com',
      password: 'password123',
      role: 'seller',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.user.role).toBe('seller');
    expect(res.body.data.token).toBeDefined();
  });

  it('should reject role=admin (400)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Fake Admin',
      email: 'fakeadmin@test.com',
      password: 'password123',
      role: 'admin',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should reject duplicate email (409)', async () => {
    const body = {
      name: 'User One',
      email: 'dupe@test.com',
      password: 'password123',
      role: 'buyer',
    };

    await request(app).post('/api/auth/register').send(body);
    const res = await request(app).post('/api/auth/register').send(body);

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('should reject missing required fields (400)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'incomplete@test.com',
      // missing name, password, role
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  it('should reject password shorter than 6 characters (400)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Short Pass',
      email: 'shortpass@test.com',
      password: '123',
      role: 'buyer',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.some((e) => e.field === 'password')).toBe(true);
  });
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Login User',
      email: 'login@test.com',
      password: 'mypassword',
      role: 'buyer',
    });
  });

  it('should login successfully and return a token (200)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login@test.com',
      password: 'mypassword',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe('login@test.com');
    expect(res.body.data.user.password_hash).toBeUndefined();
  });

  it('should return 401 for wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login@test.com',
      password: 'wrongpassword',
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should return 401 for non-existent email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@test.com',
      password: 'mypassword',
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────

describe('GET /api/auth/me', () => {
  let token;

  beforeEach(async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Me User',
      email: 'me@test.com',
      password: 'mypassword',
      role: 'buyer',
    });
    token = res.body.data.token;
  });

  it('should return user data with a valid token (200)', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user).toBeDefined();
    expect(res.body.data.user.role).toBe('buyer');
  });

  it('should return 401 without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should return 401 with an invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer this.is.not.a.valid.jwt');

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
