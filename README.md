# 🛍️ ShopSphere — Full-Stack MERN E-Commerce Platform

> A complete online store with JWT authentication, a searchable product catalogue, cart, **wishlist**, server-verified orders, customer reviews and a full admin dashboard — built with **MongoDB, Express, React and Node.js**.

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208-47A248?logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-D63AFF?logo=jsonwebtokens&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-60%2F60%20smoke%20checks-brightgreen)

---

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Screenshots](#-screenshots)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Database Seed](#-database-seed)
- [Running the App](#-running-the-app)
- [API Reference](#-api-reference)
- [Testing](#-testing)
- [Deployment Notes](#-deployment-notes)
- [Future Improvements](#-future-improvements)
- [Author](#-author)

---

## ✨ Features

### 👤 User

- **Register / login** with bcrypt-hashed passwords and JWT sessions
- **Browse products** with keyword search, category filter, price / rating / newest sorting and pagination
- **Product detail pages** with ratings and customer reviews (one review per user, average rating auto-recomputed)
- **Wishlist** — tap the heart on any product card or detail page to save it; dedicated Wishlist page with a live count badge in the header
- **Cart** with quantity controls, persisted in `localStorage`
- **Checkout** that creates a real server-side order — prices, shipping (free over ₹500) and 5% tax are **recomputed on the server**, stock is decremented
- **Mock payment** flow and an order history page ("My Orders") with live status

### 🛠️ Admin

- Create, edit and delete products
- View all orders and move them through **Processing → Shipped → Delivered**
- List users and remove non-admin users (admins are protected from deletion)
- Role-based access enforced on the API (`403` for non-admins) *and* in the UI (admin routes hidden and guarded)

### ⚙️ General / Engineering

- Central JSON error handler with correct HTTP status codes (`400` validation & malformed IDs, `401`, `403`, `404`)
- **Rate limiting** on authentication routes (100 requests / 15 min / IP) against brute-force attacks
- Dedicated `GET /api/health` endpoint and a JSON 404 handler for unknown API routes
- Friendly empty states (cart, orders, wishlist) and a branded loading spinner
- Automated test suites: a **60-check API smoke test** and a **14-check end-to-end run verification** (see [Testing](#-testing))

---

## 🧰 Tech Stack

| Layer            | Technology                                                                 |
| ---------------- | -------------------------------------------------------------------------- |
| Frontend         | React 18, Vite 5, React Router v6, Context API (Auth / Cart / Wishlist)    |
| Backend          | Node.js, Express 4 (CommonJS), express-rate-limit                          |
| Database         | MongoDB with Mongoose 8                                                    |
| Authentication   | JWT (`jsonwebtoken`) + `bcryptjs` password hashing                         |
| Testing          | Plain Node test scripts + `mongodb-memory-server` (no local DB needed)     |
| Styling          | Hand-written responsive CSS (no framework)                                 |

---

## 🖼️ Screenshots

> 📸 Screenshots coming soon. Run the app locally (see [Running the App](#-running-the-app)) and log in with the demo accounts below to explore the storefront, wishlist, checkout and admin dashboard live.

---

## 📁 Project Structure

```
shopsphere-ecommerce/
├── server/                       # Express + MongoDB API
│   ├── config/
│   │   └── db.js                 # Mongoose connection helper
│   ├── data/
│   │   └── products.js           # 12 seed products
│   ├── middleware/
│   │   └── auth.js               # protect (JWT) + admin guards
│   ├── models/
│   │   ├── User.js               # user + wishlist (refs Product)
│   │   ├── Product.js            # product + embedded reviews
│   │   └── Order.js
│   ├── routes/
│   │   ├── auth.js               # register / login / profile (rate limited)
│   │   ├── products.js           # catalogue, search, reviews, admin CRUD
│   │   ├── orders.js             # checkout, payment, status pipeline
│   │   ├── users.js              # admin user management
│   │   └── wishlist.js           # wishlist get / add / remove
│   ├── test/
│   │   ├── smoke.test.js         # 60-check API smoke suite (npm test)
│   │   └── run-check.js          # end-to-end run verification (npm run run-check)
│   ├── utils/
│   │   └── generateToken.js      # JWT signing
│   ├── .env.example
│   ├── seeder.js                 # seeds admin, demo customer + 12 products
│   └── server.js                 # app entry: health, rate limit, routes, 404, errors
│
└── client/                       # Vite + React app
    ├── index.html                # title, meta description, inline SVG favicon
    └── src/
        ├── api.js                # fetch wrapper (prefixes /api, attaches JWT)
        ├── context/
        │   ├── AuthContext.jsx
        │   ├── CartContext.jsx   # cart persisted in localStorage
        │   └── WishlistContext.jsx
        ├── components/
        │   ├── Header.jsx        # nav with cart + wishlist count badges
        │   ├── ProductCard.jsx
        │   ├── WishlistButton.jsx  # heart toggle (card + detail variants)
        │   ├── Rating.jsx
        │   └── Message.jsx       # Loader + Message feedback components
        ├── pages/
        │   ├── Home.jsx          # catalogue with search / filter / sort
        │   ├── ProductDetail.jsx # detail + reviews + wishlist toggle
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Cart.jsx
        │   ├── Checkout.jsx
        │   ├── Wishlist.jsx
        │   ├── MyOrders.jsx
        │   ├── AdminProducts.jsx
        │   └── AdminOrders.jsx
        ├── App.jsx               # routes + private / admin route guards
        ├── main.jsx
        └── index.css
```

---

## ✅ Prerequisites

| Tool    | Version  | Notes                                             |
| ------- | -------- | ------------------------------------------------- |
| Node.js | 18 or newer | Check with `node --version`                    |
| npm     | 9 or newer  | Ships with Node.js                             |
| MongoDB | 6 or newer  | Local instance **or** a free MongoDB Atlas cluster |

> 💡 The automated tests do **not** need a running MongoDB — they use an in-memory server.

---

## 🚀 Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/shibbux/shopsphere-ecommerce.git
   cd shopsphere-ecommerce
   ```

2. **Install the server dependencies**

   ```bash
   cd server
   npm install
   ```

3. **Configure the server environment** — ⚠️ **do not skip this step.** Copy the example file and edit it (see [Environment Variables](#-environment-variables)):

   ```bash
   cp .env.example .env
   ```

   > **Before the next steps, make sure MongoDB is actually running** (local `mongod`, Docker, or a MongoDB Atlas cluster) and that `MONGO_URI` in `server/.env` points at it. The seeder and the server both need a live database. If you skip the `.env` file entirely the app still starts — it falls back to `mongodb://127.0.0.1:27017/shopsphere` and a development-only JWT secret, printing loud warnings — but setting up `.env` properly is the intended path.

4. **Seed the database** (creates the demo accounts and 12 products):

   ```bash
   npm run seed
   ```

5. **Install the client dependencies**

   ```bash
   cd ../client
   npm install
   ```

---

## 🔐 Environment Variables

All variables live in `server/.env`:

| Variable     | Required | Default | Description                                          |
| ------------ | -------- | ------- | ---------------------------------------------------- |
| `MONGO_URI`  | Recommended | `mongodb://127.0.0.1:27017/shopsphere` (fallback, with a startup warning) | MongoDB connection string |
| `JWT_SECRET` | Recommended | Insecure development fallback (with a startup warning) | Secret used to sign JWTs — use a long random string |
| `PORT`       | No       | `5000`  | Port the API listens on                              |

Example `server/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/shopsphere
JWT_SECRET=change_this_to_a_long_random_secret
PORT=5000
```

> The client needs no `.env` for local development: Vite proxies `/api` requests to `http://localhost:5000`. To point the client at a deployed API instead, set `VITE_API_URL` in `client/.env`.

---

## 🌱 Database Seed

```bash
cd server
npm run seed        # or: node seeder.js
```

The seeder wipes existing data and creates **2 users + 12 products** (Electronics, Fashion, Home & Kitchen, Books):

| Role     | Email                 | Password   |
| -------- | --------------------- | ---------- |
| Admin    | `admin@shopsphere.dev` | `admin123` |
| Customer | `demo@shopsphere.dev`  | `demo1234` |

---

## ▶️ Running the App

**Terminal 1 — API server** (http://localhost:5000)

```bash
cd server
npm run dev         # node server.js
```

**Terminal 2 — React client** (http://localhost:5173)

```bash
cd client
npm run dev
```

Then open **http://localhost:5173** in your browser and log in with a demo account above.

**Run both together** (from the project root, two terminals):

```bash
# terminal 1
cd server && npm run dev
# terminal 2
cd client && npm run dev
```

| Service        | URL                     |
| -------------- | ----------------------- |
| Web app (dev)  | http://localhost:5173   |
| API            | http://localhost:5000   |
| API health     | http://localhost:5000/api/health |

**Production build of the client:**

```bash
cd client
npm run build       # outputs to client/dist
npm run preview     # serves the build on http://localhost:4173
```

**Troubleshooting**

- **"Could not connect to MongoDB"** on startup — MongoDB is not running, or `MONGO_URI` in `server/.env` is wrong. Start MongoDB (or fix the URI / use an Atlas connection string) and try again.
- **Warnings about `MONGO_URI` / `JWT_SECRET` not being set** — you skipped the `.env` step. The app is running on development fallbacks; copy `server/.env.example` to `server/.env` and restart to silence them.

---

## 📡 API Reference

Base URL: `http://localhost:5000` — all request/response bodies are JSON. Send the JWT as `Authorization: Bearer <token>` on protected routes.

| Method   | Endpoint                      | Auth        | Description                                                     |
| -------- | ----------------------------- | ----------- | --------------------------------------------------------------- |
| GET      | `/`                           | Public      | Service info / root health                                      |
| GET      | `/api/health`                 | Public      | Health check (`status`, `service`, `timestamp`)                 |
| POST     | `/api/auth/register`          | Public      | Register a user, returns JWT *(rate limited)*                   |
| POST     | `/api/auth/login`             | Public      | Login, returns JWT *(rate limited)*                             |
| GET      | `/api/auth/profile`           | User        | Current user's profile                                          |
| GET      | `/api/products`               | Public      | List products — query: `keyword`, `category`, `sort` (`price-asc` \| `price-desc` \| `rating` \| `newest`), `page`, `limit` |
| GET      | `/api/products/categories`    | Public      | Distinct category list                                          |
| GET      | `/api/products/:id`           | Public      | Product detail                                                  |
| POST     | `/api/products`               | Admin       | Create a product                                                |
| PUT      | `/api/products/:id`           | Admin       | Update a product                                                |
| DELETE   | `/api/products/:id`           | Admin       | Delete a product                                                |
| POST     | `/api/products/:id/reviews`   | User        | Add a review (one per user; updates average rating)             |
| POST     | `/api/orders`                 | User        | Create an order from cart items (prices verified server-side)   |
| GET      | `/api/orders/myorders`        | User        | Current user's orders                                           |
| GET      | `/api/orders`                 | Admin       | All orders                                                      |
| GET      | `/api/orders/:id`             | Owner/Admin | Order detail                                                    |
| PUT      | `/api/orders/:id/pay`         | Owner       | Mark order paid (mock payment)                                  |
| PUT      | `/api/orders/:id/status`      | Admin       | Update status: `Processing` \| `Shipped` \| `Delivered`         |
| GET      | `/api/users`                  | Admin       | List all users                                                  |
| DELETE   | `/api/users/:id`              | Admin       | Delete a non-admin user                                         |
| GET      | `/api/wishlist`               | User        | Current user's wishlist (populated products)                    |
| POST     | `/api/wishlist/:productId`    | User        | Add a product to the wishlist (idempotent)                      |
| DELETE   | `/api/wishlist/:productId`    | User        | Remove a product from the wishlist                              |

**Example — login and call a protected route:**

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@shopsphere.dev","password":"demo1234"}'

# Use the returned token
curl http://localhost:5000/api/wishlist \
  -H "Authorization: Bearer <token>"
```

---

## 🧪 Testing

### API smoke test — 60 checks

```bash
cd server
npm test
```

Boots an **in-memory MongoDB** (`mongodb-memory-server`), seeds the catalogue, starts the Express app on an ephemeral port and asserts behaviour with real HTTP calls. Coverage:

- **Happy paths:** root + health routes, register, login, profile, product list / search / category filter / sorting / pagination, order creation with server-computed totals, mock payment, admin user list, admin product create / update / delete, review posting with rating recalculation, wishlist add → list → remove
- **Negative cases:** wrong password `401`, duplicate email `400`, missing fields `400`, no-token `401` (orders, profile, reviews, wishlist), non-admin `403` (users, orders, product create, status update), another user's order `403` (view + pay), unknown IDs `404` (product, order, review target, wishlist), malformed IDs `400`, duplicate review `400`, empty order `400`, missing address `400`, over-stock order `400`, invalid order status `400`, deleting an admin `400`, unknown API route JSON `404`
- **Hardening:** wishlist add is idempotent (no duplicates), auth responses carry `RateLimit` headers

**Latest result: ✅ 60 passed, 0 failed**

### Run verification — 14 checks

```bash
cd server
npm run run-check
```

Proves the app **actually runs** the way a developer would start it: launches a throwaway in-memory MongoDB, runs the **real seeder** and the **real server** (`node server.js`) as child processes, verifies health, demo + admin logins, the seeded catalogue and the full wishlist flow over HTTP — then builds the client and serves it with `vite preview`, confirming the page loads with the app root element, title, meta description and favicon.

**Latest result: ✅ 14 passed, 0 failed**

### Client build

```bash
cd client
npm run build       # must complete with no errors
```

---

## 🚢 Deployment Notes

- **API:** deploy `server/` to any Node host (Render, Railway, a VPS). Set `MONGO_URI` (e.g. MongoDB Atlas), a strong `JWT_SECRET` and `PORT` as environment variables — never commit `.env`.
- **Client:** `npm run build` in `client/` produces a static `dist/` folder for Netlify / Vercel / any static host. Set `VITE_API_URL` to the deployed API origin at build time (the dev proxy does not apply in production).
- **Database:** MongoDB Atlas free tier is enough for demos; the seeder (`npm run seed`) can prepare demo data on the production database too.

---

## 🔮 Future Improvements

- Real payment gateway (Razorpay / Stripe) behind the existing mock-pay endpoint
- Image uploads for products (currently remote URLs with a branded placeholder fallback)
- Order confirmation emails and password-reset flow
- Per-user unread/wishlist price-drop notifications
- TypeScript migration and a component library for the client

---

## 👨‍💻 Author

**Shivam Kumar**

- GitHub: [https://github.com/shibbux](https://github.com/shibbux)

---

*Payment is intentionally mocked (`MockPay`) — the swap-in point for a real gateway is `PUT /api/orders/:id/pay`. Product images are remote URLs in the seed data; the UI falls back to a branded placeholder when an image is missing.*
