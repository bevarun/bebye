# Mini Marketplace MVP

A full-stack marketplace platform inspired by [adsy.com](https://adsy.com) and [vefogix.com](https://vefogix.com), built as an MVP assessment project.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, React Router v6, Tailwind CSS, Axios |
| Backend | Node.js + Express.js |
| Database | PostgreSQL (raw `pg` with parameterized queries) |
| Validation | Zod (server + client) |
| Auth | JWT (access token, 15min expiry), bcryptjs |
| Testing | Jest + Supertest |

## Architecture

```
React Frontend
     │
   REST API
     │
Express.js
  ├─ Middleware (JWT, RBAC, Zod, Error)
  ├─ Controllers
  ├─ Services (business logic + state machine)
  ├─ Repositories (raw SQL queries)
     │
  pg Pool
     │
PostgreSQL
```

### Design Decisions

- **Raw `pg` with parameterized SQL** — All database interactions use explicit parameterized queries (`$1`, `$2`, ...) rather than an ORM or query builder. This demonstrates actual PostgreSQL knowledge and keeps data access transparent.

- **Service/Repository pattern** — Business logic (state machine, ownership checks, transactions) lives in Services. Database queries live in Repositories. Controllers are thin.

- **Order state machine** — Transitions are strictly validated:
  - `pending → approved | rejected` — Admin only
  - `approved → completed` — Seller only
  - Terminal states: `rejected`, `completed` (no further transitions)

- **Price snapshot on order creation** — `orders.amount` captures the listing price at purchase time. Price changes on the listing never affect existing orders.

- **Atomic status updates** — `UPDATE orders SET status=$1 WHERE id=$2 AND status=$3 RETURNING *` — if `rowCount === 0`, the order was already transitioned (concurrent request protection).

- **PostgreSQL-native UUIDs** — `gen_random_uuid()` via `pgcrypto` extension. No Node.js `uuid` package.

- **Single role per user** — `users.role` is `buyer | seller | admin`. Admin accounts are seeded only — never available via public registration.

- **JWT in localStorage** — Acceptable for this MVP. A production implementation would use `httpOnly` secure cookies to mitigate XSS exposure.

## User Roles

| Role | Can Do |
|---|---|
| **Buyer** | Browse marketplace, view listings, place orders, view own orders |
| **Seller** | Create/manage listings, view received orders, mark approved orders as completed |
| **Admin** | View all orders (approve/reject), view all users, view dashboard stats |

## Order Flow

```
Buyer places order
      ↓
   PENDING
      ↓
 Admin reviews
   ↙       ↘
APPROVED   REJECTED
   ↓
Seller fulfills
   ↓
COMPLETED
```

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

### 1. Clone and install

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Database setup

```bash
# Create database
createdb marketplace_db

# Copy env
cd server
cp .env.example .env
# Edit .env with your DATABASE_URL, JWT_SECRET

# Run migrations
npm run migrate

# Seed demo data
npm run seed
```

### 3. Start development servers

```bash
# Backend (port 5000)
cd server
npm run dev

# Frontend (port 5173)
cd client
npm run dev
```

### 4. Run tests

```bash
cd server
npm test
```

## Demo Accounts (after seeding)

| Role | Email | Password |
|---|---|---|
| Admin | admin@marketplace.com | admin123 |
| Seller | seller1@example.com | seller123 |
| Seller | seller2@example.com | seller123 |
| Buyer | buyer1@example.com | buyer123 |

## API Documentation

### Base URL: `http://localhost:5000/api`

### Authentication
All protected routes require: `Authorization: Bearer <token>`

#### Auth Endpoints
```
POST /auth/register    — Register as buyer or seller
POST /auth/login       — Login, returns JWT access token
GET  /auth/me          — Get current user profile
```

#### Listing Endpoints
```
GET    /listings           — Browse active listings (public, supports filters + pagination)
GET    /listings/:id       — Single listing with seller info (public)
POST   /listings           — Create listing [Seller]
PUT    /listings/:id       — Update own listing [Seller]
PATCH  /listings/:id/deactivate — Deactivate listing [Seller]
GET    /listings/my        — Seller's own listings [Seller]
```

**Listing filters:** `?page=1&limit=20&category=Guest+Post&minPrice=100&maxPrice=5000&minDA=30&search=tech`

#### Order Endpoints
```
POST   /orders             — Place order [Buyer]
GET    /orders/my          — Buyer's orders [Buyer]
GET    /orders/seller      — Orders for seller's listings [Seller]
GET    /orders             — All orders [Admin]
PATCH  /orders/:id/status  — Transition order status [Admin|Seller]
```

#### Admin Endpoints
```
GET /admin/users    — All users with pagination [Admin]
GET /admin/stats    — Dashboard statistics [Admin]
```

### Response Format

All list responses include pagination metadata:
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 73,
    "totalPages": 4
  }
}
```

Error responses:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "price", "message": "Price must be positive" }
  ]
}
```

## Project Structure

```
marketplace-mvp/
├── server/
│   ├── src/
│   │   ├── config/db.js          — PostgreSQL pool
│   │   ├── db/
│   │   │   ├── migrations/       — SQL schema files
│   │   │   ├── migrate.js        — Migration runner
│   │   │   └── seed.js           — Seed runner
│   │   ├── middleware/           — auth, authorize, validate, errorHandler
│   │   ├── routes/               — Express routers
│   │   ├── controllers/          — Request/response handlers
│   │   ├── services/             — Business logic + state machine
│   │   ├── repositories/         — Raw SQL queries
│   │   ├── schemas/              — Zod validation schemas
│   │   └── utils/                — JWT helpers, AppError
│   └── tests/                    — Jest + Supertest API tests
└── client/
    └── src/
        ├── api/axios.js          — Axios with JWT interceptor
        ├── context/AuthContext   — Auth state management
        ├── components/           — Reusable UI components
        └── pages/                — Route-level page components
```
