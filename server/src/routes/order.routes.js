const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { listOrders, getOrder, updateOrderStatus } = require('../controllers/order.controller');

const router = express.Router();

// All order routes are protected; restaurant role required for these routes
router.use(authenticate, authorizeRoles('restaurant'));

router.get('/', listOrders);
router.get('/:id', getOrder);
router.patch('/:id/status', updateOrderStatus);

module.exports = router;
