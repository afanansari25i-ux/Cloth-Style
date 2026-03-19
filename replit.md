# Premium Cloth — E-Commerce Clothing App

## Overview

A full-stack mobile-first e-commerce application for premium clothing. Features email/password authentication, product browsing across 4 categories, cart management, checkout, and order history.

## Tech Stack

- **Frontend**: React + Vite + TypeScript, Tailwind CSS, shadcn/ui, Framer Motion
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL via Drizzle ORM
- **Auth**: Email/password with bcrypt + express-session (MemoryStore)
- **State**: TanStack Query v5 for server state
- **Routing**: Wouter
- **Forms**: react-hook-form + zod

## App Structure

```
client/src/
├── pages/
│   ├── splash.tsx       # Animated splash screen (auto-redirects to home)
│   ├── auth.tsx         # Login / Sign Up with tab switcher
│   ├── home.tsx         # Home with banner carousel, categories, products
│   ├── product-detail.tsx # Product page with size/qty selection
│   ├── cart.tsx         # Cart management + checkout
│   ├── profile.tsx      # User profile + order history
│   └── search.tsx       # Product search with filters
├── components/
│   ├── BottomNav.tsx    # Mobile bottom navigation bar
│   ├── ProductCard.tsx  # Reusable product card (grid/horizontal)
│   └── ThemeProvider.tsx # Dark/light mode context
server/
├── index.ts             # Express + Vite dev server
├── routes.ts            # API route handlers + session middleware
├── storage.ts           # DatabaseStorage with bcrypt auth
└── db.ts                # Drizzle ORM connection
shared/
├── schema.ts            # DB tables + Zod schemas + TypeScript types
└── routes.ts            # API contract definition
```

## Categories

- T-Shirts, Jeans, Shirts, Kurta

## Routes

- `GET /api/auth/me` — Get current user (null if logged out)
- `POST /api/auth/register` — Register with email/password/name
- `POST /api/auth/login` — Login with email/password
- `POST /api/auth/logout` — Logout (destroy session)
- `GET /api/products` — List products (with ?category, ?featured, ?search filters)
- `GET /api/products/:id` — Get single product
- `GET /api/cart` — Get user's cart (requires auth)
- `POST /api/cart` — Add item to cart (requires auth)
- `PUT /api/cart/:id` — Update cart item quantity (requires auth)
- `DELETE /api/cart/:id` — Remove cart item (requires auth)
- `DELETE /api/cart` — Clear entire cart (requires auth)
- `GET /api/orders` — Get user's orders with items (requires auth)
- `POST /api/orders` — Create order + clear cart (requires auth)

## Development

```bash
npm run dev       # Start full-stack dev server on port 5000
npm run db:push   # Push schema changes to database
```

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (Replit provides automatically)
- `SESSION_SECRET` — Secret for express-session signing
