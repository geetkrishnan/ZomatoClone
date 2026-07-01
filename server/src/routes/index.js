const express = require('express');
const ApiResponse = require('../utils/ApiResponse');

const router = express.Router();

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------
router.get('/health', (req, res) => {
  res.status(200).json(new ApiResponse(200, { uptime: process.uptime() }, 'API is healthy'));
});

// ---------------------------------------------------------------------------
// Authentication
// ---------------------------------------------------------------------------
router.use('/auth', require('./auth.routes'));

// ---------------------------------------------------------------------------
// Restaurants
// ---------------------------------------------------------------------------
router.use('/restaurants', require('./restaurant.routes'));

// ---------------------------------------------------------------------------
// Menu (management, restaurant-owner only)
// ---------------------------------------------------------------------------
router.use('/menu', require('./menu.routes'));

// ---------------------------------------------------------------------------
// Orders (restaurant-side management)
// ---------------------------------------------------------------------------
router.use('/orders', require('./order.routes'));

// ---------------------------------------------------------------------------
// Analytics (restaurant dashboard)
// ---------------------------------------------------------------------------
router.use('/analytics', require('./analytics.routes'));

// ---------------------------------------------------------------------------
// Upcoming phases (uncomment as each phase is completed)
// ---------------------------------------------------------------------------
// router.use('/customers', require('./customer.routes'));      // Phase 4
router.use('/cart', require('./cart.routes'));               // Phase 6
router.use('/address', require('./address.routes'));         // Phase 7
router.use('/coupons', require('./coupon.routes'));          // Phase 7
router.use('/checkout', require('./checkout.routes'));       // Phase 7
// router.use('/payments', require('./payment.routes'));        // Phase 7
// router.use('/delivery', require('./delivery.routes'));       // Phase 8
// router.use('/reviews', require('./review.routes'));          // Phase 9
// router.use('/coupons', require('./coupon.routes'));          // Phase 9
// router.use('/admin', require('./admin.routes'));             // Phase 10
// router.use('/notifications', require('./notification.routes')); // Phase 10

module.exports = router;
