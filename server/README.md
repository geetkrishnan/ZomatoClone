# Zomato Clone — Backend (Phase 2)

## What's included in this phase
- Project scaffolding (`package.json`, `.env.example`)
- Config layer: env loader, MongoDB connection, Cloudinary, Razorpay, Socket.io (JWT-authenticated handshake)
- All 18 Mongoose models from the Phase 1 schema design, with proper indexes (including `2dsphere` geo indexes and TTL indexes for OTP/RefreshToken)
- Core utilities: `ApiError`, `ApiResponse`, `asyncHandler`, shared constants/enums, JWT + OTP token helpers
- Middleware: JWT auth, role-based access control, centralized error handler, rate limiters (general/auth/OTP), Zod request validation, Multer upload handling
- Cloudinary upload service
- Express app (`app.js`) wired with helmet, CORS, mongo-sanitize, body/cookie parsing, morgan logging, rate limiting
- Server entry point (`server.js`) with HTTP + Socket.io on one port, graceful shutdown

## Setup
```bash
cd server
npm install
cp .env.example .env   # fill in your MongoDB Atlas URI, JWT secrets, Cloudinary/Razorpay/SMTP keys
npm run dev
```

Health check once running: `GET http://localhost:5000/api/v1/health`

## Not yet implemented (upcoming phases)
- Auth routes/controllers (register, login, OTP, refresh, forgot/reset password) — **Phase 3**
- All other route/controller/service files (restaurant, menu, cart, orders, payments, delivery, reviews, coupons, admin, analytics, notifications) — **Phases 3–10**
- Frontend — **Phase 4 onward**

The route aggregator (`src/routes/index.js`) currently only exposes `/health`; each phase will uncomment/add its route group as it's built, so nothing is silently missing — check the comments in that file for the build order.
