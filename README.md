# Noir Oudh

Production-oriented luxury perfume ecommerce scaffold built with a MERN architecture and an immersive motion-first frontend.

## Experience Direction

- Luxury Dubai perfume ecommerce positioning
- Premium black and gold visual language
- Cinematic home page with layered motion
- Framer Motion, GSAP, Lenis, glassmorphism, page transitions
- Scalable commerce flows for catalog, wishlist, checkout, profile, orders, and admin

## Stack

### Frontend

- React + Vite
- Tailwind CSS v4
- Framer Motion
- GSAP + ScrollTrigger
- Lenis smooth scroll
- React Router
- Axios
- Redux Toolkit
- React Hot Toast

### Backend

- Node.js
- Express
- MongoDB + Mongoose
- JWT auth
- Multer + Cloudinary-ready uploads
- Razorpay-ready order structure
- Nodemailer-ready auth recovery flow

## Current Architecture

```text
frontend/
  src/
    app/
    components/
      common/
      home/
      layout/
      providers/
    contexts/
    hooks/
    pages/
    redux/
      slices/
    services/
    utils/

server/
  src/
    config/
    controllers/
    data/
    middleware/
    models/
    routes/
    utils/
```

## Implemented Domain Models

- `User`
- `Product`
- `Order`
- `Review`
- `Category`
- `Address`
- `Wishlist`

## Implemented API Surface

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `POST /api/auth/verify-email`
- `GET /api/auth/me`

### Catalog

- `GET /api/products`
- `GET /api/products/:slug`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `GET /api/categories`

### User Commerce

- `GET /api/users/profile`
- `PUT /api/users/profile`
- `PATCH /api/users/wishlist/:productId`
- `GET /api/wishlist`
- `PATCH /api/wishlist/:productId`
- `GET /api/addresses`
- `POST /api/addresses`
- `PUT /api/addresses/:id`
- `DELETE /api/addresses/:id`

### Orders and Reviews

- `POST /api/orders`
- `GET /api/orders/mine`
- `GET /api/orders/:id`
- `PATCH /api/orders/:id/cancel`
- `GET /api/reviews/product/:productId`
- `POST /api/reviews`

### Admin and Storefront

- `GET /api/admin/analytics`
- `GET /api/admin/orders`
- `PUT /api/admin/home-config`
- `GET /api/storefront/home`
- `POST /api/storefront/contact`
- `POST /api/storefront/newsletter`
- `POST /api/upload`

## Frontend Pages

- Home
- Shop
- Categories
- Product Details
- Wishlist
- Cart
- Checkout
- Login
- Register
- Forgot Password
- Verify Email
- Profile
- Settings
- Orders
- About
- Contact
- Admin Dashboard

## Setup

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd server
npm install
npm run dev
```

## Environment

Create `server/.env` from `server/.env.example` and configure:

- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`

Optional future production keys:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`

## Notes

- The backend still supports a memory fallback for demo mode when MongoDB is unavailable.
- Package manifests now include `react-hook-form` and `nodemailer`; run `npm install` in both apps before using those integrations.
- This repo is now a stronger production foundation, but final launch work still includes real payment verification, email delivery, file-storage hardening, and deeper test coverage.
