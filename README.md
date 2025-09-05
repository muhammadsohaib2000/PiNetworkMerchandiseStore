# LoveOnPi — Pi Network Merchandise Store (React + Node/Express + MySQL)

LoveOnPi is a Pi Network–themed e-commerce app where users can browse gadgets, manage a cart, enter shipping info, and checkout either by sending an email order or paying with Pi (via the Pi Browser SDK).

This repository is a monorepo with separate frontend and backend projects:

- `loveonpifront/` — React + TypeScript single-page app (Create React App) with routing and Pi SDK integration.
- `loveonpibackend/` — Node.js/Express API with MySQL, file uploads (images), email notifications, and basic admin endpoints.


## Tech Stack

- Frontend: React 19, TypeScript, React Router, Create React App
- Backend: Node.js, Express 5, MySQL (mysql2), Multer, Nodemailer, CORS, dotenv
- Pi Integration: Pi Browser SDK (`public/index.html` loads `https://sdk.minepi.com/pi-sdk.js`)


## Features

- Browse categories and products, with apparel size selection
- Cart management and price conversion to Pi using a stored exchange rate
- User profile to save shipping info (name, address, contact)
- Checkout
  - Email Order (pay later): creates an order and emails details to support
  - Pay with Pi: creates and submits payments via Pi SDK, updates order status
- Admin panel
  - Upload product images
  - Create and delete products
  - Protected by a simple header-based check


## Project Structure

- Frontend key files (in `loveonpifront/src/`):
  - `App.tsx` — Routes for Home, Products, Cart, Checkout, Profile, Admin
  - `Home.tsx` — Entry page, Pi login, admin entry for a specific username
  - `Products.tsx` — Category selection, product grid, product modal
  - `Cart.tsx` — View/remove items, proceed to checkout
  - `Checkout.tsx` — Order flow, choose Email Order or Pay with Pi
  - `Profile.tsx` — Shipping info form and retrieval
  - `BottomNav.tsx` — Bottom navigation + cart badge
  - Public assets under `loveonpifront/public/` (homepage is `/piapp`)

- Backend key files (in `loveonpibackend/`):
  - `server.js` — Express API, file uploads, DB CRUD, email integration
  - `setup-db.js` — Creates base tables: `products`, `shipment_info`
  - `create_order_tables.sql` — Creates `orders` and `order_items` tables


## Backend API Overview (`loveonpibackend/server.js`)

- Public:
  - `GET /api/products` — List products
  - Static files: `/piapp/uploads/*` — Uploaded product images
- Admin (requires header `authorization: @erpizzaolo`):
  - `POST /api/upload-image` — Upload image (Multer)
  - `POST /api/products` — Create product
  - `DELETE /api/products/:id` — Delete product
- User (requires header `x-pi-username: <pi_username>`; server normalizes leading @):
  - `POST /api/shipment` — Create/update shipping info for the authenticated Pi user
  - `GET /api/shipment/:username` — Get shipping info (self-only)
  - `POST /api/checkout` — Create order, save items, email order summary
  - `POST /api/payment/complete` — Mark order as paid (Pi payment)
  - `POST /api/order/update-payment` — Attach Pi payment ID to an order


## Database Schema

- Products: `products(id, name, description, price_usd, category, image_url, created_at)`
- Shipping: `shipment_info(id, pi_username, full_name, address, city, zip, country, contact_method, contact_value, created_at, updated_at)`
- Orders: `orders(id, pi_username, total_usd, total_pi, payment_type, payment_id, transaction_id, order_status, created_at, updated_at)`
- Order Items: `order_items(id, order_id, product_name, price_usd, size, created_at)`

Create tables:

- Run `node setup-db.js` for `products` and `shipment_info`
- Run SQL in `create_order_tables.sql` for `orders` and `order_items`


## Environment Variables (Backend `loveonpibackend/.env`)

```
PORT=3000
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=loveonpi
MAIL_USER=support@loveonpi.com
MAIL_PASS=your_mail_password
```

The backend uses these to connect to MySQL and send emails via SMTP.


## Running Locally

Prerequisites: Node.js 16+ and MySQL (with a database user that has privileges).

1) Backend
- Directory: `loveonpibackend/`
- Steps:
  - Copy and edit `.env` with your DB and mail settings
  - Install deps: `npm install`
  - Create tables: `node setup-db.js`, then apply `create_order_tables.sql` in your DB
  - Start server:
    - Dev: `npm run dev`
    - Prod: `npm start`
  - API runs by default on `http://localhost:3000`

2) Frontend
- Directory: `loveonpifront/`
- Steps:
  - Install deps: `npm install`
  - Start app: `npm start` (CRA dev server)

Important for local dev: Several frontend files reference a hardcoded `BASE_URL = "https://loveonpi.com"`:
- `loveonpifront/src/Admin.tsx`
- `loveonpifront/src/Products.tsx`
- `loveonpifront/src/Cart.tsx` (image URLs)
- `loveonpifront/src/Checkout.tsx`
- `loveonpifront/src/Profile.tsx` (uses `https://loveonpi.com/api`)

For local testing, change these to your local backend, e.g. `http://localhost:3000` (or introduce an environment-driven config).


## Pi SDK Integration

- The Pi SDK is loaded in `loveonpifront/public/index.html` and initialized in `App.tsx`
- Checkout uses Pi SDK in `Checkout.tsx`:
  - `createPayment` to initiate a payment with metadata (including `order_id`)
  - `submitPayment` to confirm and then notifies the backend (`/api/payment/complete`)
- Open the app in Pi Browser for the Pi payment flow.


## Deployment Notes

- Frontend `package.json` sets `"homepage": "/piapp"`, so the SPA is expected to be served under `/piapp`.
- Backend serves uploads at `/piapp/uploads`, which the frontend uses for product images.
- If hosting both on the same domain, ensure CORS is configured appropriately (CORS is enabled in `server.js`).


## Admin Access (Development Only)

- Admin endpoints require a header check matching `@erpizzaolo` (see `loveonpibackend/server.js`).
- This is not secure for production—replace with a real auth strategy before going live.


## License

Not specified.
