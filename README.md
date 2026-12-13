# Stockroom
Inventory management system: Node.js, Express, MongoDB, EJS.

**Deployed URL:** (add after deploying)

## Features
CRUD for products, search, category and low-stock filters, sorting, dashboard counts, admin/staff roles,
bcrypt password hashing, AES-256-GCM encrypted supplier contact, MongoDB-backed sessions.

## Collections
- users
- categories
- products (`category` references categories, shown with `populate()`)
- sessions

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill it in. Make each secret with
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
3. `npm run seed` (erases existing users, categories, products)
4. `npm start`, then open http://localhost:3000

## Deploy (Atlas + Render)
1. Atlas: create a free cluster and database user, allow network access, copy the connection string (add `/stockroom` as database name).
2. Push this folder to GitHub.
3. Render: New Web Service, build `npm install`, start `npm start`.
4. Add MONGODB_URI, SESSION_SECRET, ENCRYPTION_KEY and NODE_ENV=production. Keep the same ENCRYPTION_KEY you seeded with.
5. Seed from your computer with `.env` pointing to Atlas.

## Test accounts
`admin` (can delete and manage users/categories) and `staff` (create, view, edit).
Password: the SEED_PASSWORD used when seeding.
