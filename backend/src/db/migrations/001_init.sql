-- Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ─── ENUM TYPES ──────────────────────────────────────────────────────────────

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('buyer', 'seller', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE listing_status AS ENUM ('active', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE order_status AS ENUM ('pending', 'approved', 'rejected', 'completed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ─── TABLES ───────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
  id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(255)  UNIQUE NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,
  role          user_role     NOT NULL DEFAULT 'buyer',
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS listings (
  id                  UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id           UUID           NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  title               VARCHAR(255)   NOT NULL,
  description         TEXT           NOT NULL,
  category            VARCHAR(100)   NOT NULL,
  price               DECIMAL(10,2)  NOT NULL CHECK (price > 0),
  website_url         VARCHAR(500)   NOT NULL,
  domain_authority    INTEGER        CHECK (domain_authority BETWEEN 0 AND 100),
  domain_rating       INTEGER        CHECK (domain_rating BETWEEN 0 AND 100),
  delivery_time_days  INTEGER        CHECK (delivery_time_days > 0),
  status              listing_status NOT NULL DEFAULT 'active',
  created_at          TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id            UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id      UUID           NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  listing_id    UUID           NOT NULL REFERENCES listings(id) ON DELETE RESTRICT,
  seller_id     UUID           NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  requirements  TEXT           NOT NULL,
  amount        DECIMAL(10,2)  NOT NULL CHECK (amount > 0),
  status        order_status   NOT NULL DEFAULT 'pending',
  admin_notes   TEXT,
  created_at    TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- ─── INDEXES ──────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_users_email          ON users(email);
CREATE INDEX IF NOT EXISTS idx_listings_seller_id   ON listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_listings_status      ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_category    ON listings(category);
CREATE INDEX IF NOT EXISTS idx_orders_buyer_id      ON orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller_id     ON orders(seller_id);
CREATE INDEX IF NOT EXISTS idx_orders_listing_id    ON orders(listing_id);
CREATE INDEX IF NOT EXISTS idx_orders_status        ON orders(status);

-- ─── UPDATED_AT TRIGGER ───────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_listings_updated_at ON listings;
CREATE TRIGGER trg_listings_updated_at
  BEFORE UPDATE ON listings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
