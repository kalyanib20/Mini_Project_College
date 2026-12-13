# NEXORA — Full-Stack E-Commerce Platform

NEXORA is a modern, full-stack e-commerce web application built with **React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Node.js, Express, PostgreSQL, and Prisma ORM**.

---

## Architecture Overview

- **Frontend (`frontend/`)**: React 19 + TypeScript + Vite SPA with Tailwind CSS v4, Radix-backed `shadcn/ui` primitives, Lucide React icons, Recharts analytics, and the integrated 21st.dev `ClosingTiles` WebGL/3D sphere component (`src/components/ui/closing-tiles-sphere.tsx`).
- **Backend (`backend/`)**: Express 5 + TypeScript REST API structured into `routes -> validators -> controllers -> services -> prisma`.
- **Database**: PostgreSQL 16+ with Prisma ORM (`User`, `UserSession`, `PasswordResetToken`, `Address`, `Category`, `Product`, `ProductImage`, `Inventory`, `Cart`, `CartItem`, `Wishlist`, `WishlistItem`, `Order`, `OrderItem`, `Payment`, `Coupon`, `Review`, `NewsletterSubscriber`).
- **Security**:
  - Argon2id password hashing (`argon2`)
  - Opaque server-side sessions (`UserSession` with SHA-256 hashed tokens) via `HttpOnly`, `SameSite=Lax` cookies
  - Double-submit CSRF protection (`nexora_csrf` cookie + `x-csrf-token` header)
  - `helmet`, strict `cors`, `express-rate-limit`, Zod request validation, and backend-enforced RBAC (`CUSTOMER`, `ADMIN`)
- **Payments & Media**:
  - **Razorpay (Test Mode)**: Server-side order creation, HMAC-SHA256 signature verification, webhook verification, and idempotency keys (plus a clearly labeled **Simulated Test Payment** dev fallback when Razorpay test keys are not configured).
  - **Cloudinary**: Server-side image upload with MIME/size validation and unique public IDs (plus a dev data-URL fallback when Cloudinary keys are not configured).

---

## Setup & Installation

### 1. Start PostgreSQL

Using Docker Compose (from project root):
```bash
docker compose up -d
```
Or point `backend/.env` `DATABASE_URL` to your local PostgreSQL instance.

### 2. Configure Environment Variables

Copy the example files:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Update `DATABASE_URL`, `SESSION_SECRET`, `CSRF_SECRET`, and optionally `RAZORPAY_*` and `CLOUDINARY_*` in `backend/.env`.

### 3. Install Dependencies, Migrate, and Seed

```bash
# Backend
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed

# Frontend
cd ../frontend
npm install
```

### 4. Start Development Servers

```bash
# Terminal 1 (Backend on http://localhost:5000)
cd backend
npm run dev

# Terminal 2 (Frontend on http://localhost:5173)
cd frontend
npm run dev
```

### Seeded Demo Accounts
- **Admin**: `admin@nexora.store` / `Admin@1234`
- **Customer**: `customer@nexora.store` / `Customer@1234`
- **Sample Coupons**: `NEXORA10` (10% off ₹2,000+), `WELCOME500` (₹500 off ₹5,000+)

---

## Running Tests & Builds

```bash
# Backend TypeScript build & Vitest/Supertest suite
cd backend
npm run build
npm test

# Frontend TypeScript/Vite build & Vitest/RTL suite
cd ../frontend
npm run build
npm test
```

---

## API Endpoints Summary

| Domain | Endpoints |
| :--- | :--- |
| **Auth** | `GET /api/auth/csrf`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| **Catalogue** | `GET /api/products`, `GET /api/products/:slugOrId`, `GET /api/categories`, `POST /api/products/:productId/reviews` |
| **Cart & Wishlist** | `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/:itemId`, `DELETE /api/cart/items/:itemId`, `DELETE /api/cart`, `GET /api/wishlist`, `POST /api/wishlist/:productId` |
| **Orders & Payments** | `GET /api/orders`, `POST /api/orders`, `GET /api/orders/:orderId`, `POST /api/orders/:orderId/cancel`, `POST /api/payments/verify`, `POST /api/payments/simulate`, `POST /api/payments/webhook`, `POST /api/coupons/validate` |
| **User** | `PATCH /api/users/profile`, `GET/POST/PATCH/DELETE /api/users/addresses`, `POST /api/users/newsletter` |
| **Admin (`ADMIN` only)** | `GET /api/admin/dashboard`, `POST /api/admin/upload`, `GET/POST/PUT/DELETE /api/admin/products`, `GET/POST /api/admin/categories`, `GET /api/admin/orders`, `PATCH /api/admin/orders/:orderId/status`, `GET/PATCH /api/admin/customers`, `GET/POST/DELETE /api/admin/coupons` |

---

## Production Readiness Notes

Before deploying to production, you must still:
1. Configure real `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` (simulated test payments are automatically disabled when `NODE_ENV=production`).
2. Configure `CLOUDINARY_*` credentials and an SMTP provider for password reset emails (dev reset tokens are never returned when `NODE_ENV=production`).
3. Set strong 64-character random secrets for `SESSION_SECRET` and `CSRF_SECRET` and serve both frontend and backend over HTTPS so `Secure` cookies are enforced.
4. Run `prisma migrate deploy` against your managed PostgreSQL database and configure Playwright E2E tests against a running staging environment.
