const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const {
  getOverview,
  getOrdersTrend,
  getRevenueTrend,
  getPopularItems,
  getRecentCustomers,
  getReviews,
} = require('../controllers/analytics.controller');

const router = express.Router();

// All analytics routes require restaurant role
router.use(authenticate, authorizeRoles('restaurant'));

router.get('/overview', getOverview);
router.get('/orders-trend', getOrdersTrend);
router.get('/revenue-trend', getRevenueTrend);
router.get('/popular-items', getPopularItems);
router.get('/recent-customers', getRecentCustomers);
router.get('/reviews', getReviews);

module.exports = router;
