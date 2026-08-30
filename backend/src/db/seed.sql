-- ─── SEED DATA ───────────────────────────────────────────────────────────────
-- Passwords (all use bcrypt rounds=10, password = 'password' for all seed accounts):
--   admin@marketplace.com  → 'password'
--   alice@seller.com       → 'password'
--   bob@seller.com         → 'password'
--   carol@buyer.com        → 'password'
-- To use custom passwords, run: node -e "require('bcryptjs').hash('yourpass',10).then(console.log)"

-- ─── USERS ───────────────────────────────────────────────────────────────────

-- Admin user (fixed UUID for test references)
-- password: 'password'
INSERT INTO users (id, name, email, password_hash, role)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Admin User',
  'admin@marketplace.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'admin'
) ON CONFLICT (email) DO NOTHING;

-- Seller 1 – password: seller123
INSERT INTO users (id, name, email, password_hash, role)
VALUES (
  '00000000-0000-0000-0000-000000000002',
  'Alice Seller',
  'alice@seller.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'seller'
) ON CONFLICT (email) DO NOTHING;

-- Seller 2 – password: seller123
INSERT INTO users (id, name, email, password_hash, role)
VALUES (
  '00000000-0000-0000-0000-000000000003',
  'Bob Seller',
  'bob@seller.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'seller'
) ON CONFLICT (email) DO NOTHING;

-- Buyer – password: buyer123
INSERT INTO users (id, name, email, password_hash, role)
VALUES (
  '00000000-0000-0000-0000-000000000004',
  'Carol Buyer',
  'carol@buyer.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'buyer'
) ON CONFLICT (email) DO NOTHING;

-- ─── LISTINGS ────────────────────────────────────────────────────────────────

-- Alice – Guest Post
INSERT INTO listings (id, seller_id, title, description, category, price, website_url, domain_authority, domain_rating, delivery_time_days, status)
VALUES (
  '00000000-0000-0000-0000-000000000011',
  '00000000-0000-0000-0000-000000000002',
  'Guest Post on TechBlog Pro',
  'High-quality guest post placement on our technology blog with DA 65. Your article will be published with a dofollow backlink. We cover tech, SaaS, and digital marketing topics. Minimum 800 words, editorial review included.',
  'Guest Post',
  149.99,
  'https://techblogpro.example.com',
  65,
  58,
  5,
  'active'
) ON CONFLICT DO NOTHING;

-- Alice – Link Insertion
INSERT INTO listings (id, seller_id, title, description, category, price, website_url, domain_authority, domain_rating, delivery_time_days, status)
VALUES (
  '00000000-0000-0000-0000-000000000012',
  '00000000-0000-0000-0000-000000000002',
  'Link Insertion on Finance Authority',
  'Niche edit / link insertion service on our established finance and investing website. We will naturally insert your link into an existing high-ranking article. DA 72, organic traffic 40k/month.',
  'Link Insertion',
  89.00,
  'https://financeauthority.example.com',
  72,
  64,
  3,
  'active'
) ON CONFLICT DO NOTHING;

-- Alice – Sponsored Post (inactive)
INSERT INTO listings (id, seller_id, title, description, category, price, website_url, domain_authority, domain_rating, delivery_time_days, status)
VALUES (
  '00000000-0000-0000-0000-000000000013',
  '00000000-0000-0000-0000-000000000002',
  'Sponsored Post on Health & Wellness Hub',
  'Sponsored article placement on our health and wellness niche site. Includes author bio, 1 dofollow link, and social media promotion. DA 48, niche traffic of health-conscious readers.',
  'Sponsored Post',
  79.50,
  'https://healthwellnesshub.example.com',
  48,
  42,
  7,
  'inactive'
) ON CONFLICT DO NOTHING;

-- Bob – Guest Post
INSERT INTO listings (id, seller_id, title, description, category, price, website_url, domain_authority, domain_rating, delivery_time_days, status)
VALUES (
  '00000000-0000-0000-0000-000000000014',
  '00000000-0000-0000-0000-000000000003',
  'Guest Post on Marketing Insights',
  'Premium guest post on our digital marketing authority site. We accept articles on SEO, PPC, content marketing, and social media. DA 58, 25k monthly visitors. Includes 2 dofollow links.',
  'Guest Post',
  119.00,
  'https://marketinginsights.example.com',
  58,
  51,
  4,
  'active'
) ON CONFLICT DO NOTHING;

-- Bob – Press Release
INSERT INTO listings (id, seller_id, title, description, category, price, website_url, domain_authority, domain_rating, delivery_time_days, status)
VALUES (
  '00000000-0000-0000-0000-000000000015',
  '00000000-0000-0000-0000-000000000003',
  'Press Release Distribution – 50+ Outlets',
  'Professional press release writing and distribution to 50+ news outlets including regional and industry-specific sites. Guaranteed dofollow links from high-DA news sites.',
  'Press Release',
  299.00,
  'https://pressnetwork.example.com',
  80,
  75,
  2,
  'active'
) ON CONFLICT DO NOTHING;

-- ─── ORDERS ──────────────────────────────────────────────────────────────────

-- Pending – Carol buys Alice's Guest Post
INSERT INTO orders (id, buyer_id, listing_id, seller_id, requirements, amount, status)
VALUES (
  '00000000-0000-0000-0000-000000000021',
  '00000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000011',
  '00000000-0000-0000-0000-000000000002',
  'Please write a 1000-word article about "Top 10 SaaS Tools for Remote Teams in 2025". Include our link to https://ourtool.example.com with anchor text "remote team productivity". Follow AP style.',
  149.99,
  'pending'
) ON CONFLICT DO NOTHING;

-- Approved – Carol buys Bob's Marketing Guest Post
INSERT INTO orders (id, buyer_id, listing_id, seller_id, requirements, amount, status, admin_notes)
VALUES (
  '00000000-0000-0000-0000-000000000022',
  '00000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000014',
  '00000000-0000-0000-0000-000000000003',
  'Article topic: "How AI is Revolutionizing Content Marketing". Target keyword: "AI content marketing". Include our brand link to https://ourbrand.example.com. Minimum 900 words.',
  119.00,
  'approved',
  'Order approved. Seller please proceed with the guest post placement.'
) ON CONFLICT DO NOTHING;

-- Completed – Carol buys Alice's Link Insertion
INSERT INTO orders (id, buyer_id, listing_id, seller_id, requirements, amount, status, admin_notes)
VALUES (
  '00000000-0000-0000-0000-000000000023',
  '00000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000012',
  '00000000-0000-0000-0000-000000000002',
  'Please insert our link https://ourinvesting.example.com with anchor text "best index funds 2025" into a relevant article about passive investing or ETFs.',
  89.00,
  'completed',
  'Order approved and completed successfully.'
) ON CONFLICT DO NOTHING;

-- Rejected – Carol buys Bob's Press Release
INSERT INTO orders (id, buyer_id, listing_id, seller_id, requirements, amount, status, admin_notes)
VALUES (
  '00000000-0000-0000-0000-000000000024',
  '00000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000015',
  '00000000-0000-0000-0000-000000000003',
  'Press release for our new product launch: AI-powered CRM for SMBs. Launch date: January 15 2025. Target audience: small business owners and startup founders.',
  299.00,
  'rejected',
  'Order rejected: the submitted content violates our editorial guidelines. Please revise and resubmit.'
) ON CONFLICT DO NOTHING;
