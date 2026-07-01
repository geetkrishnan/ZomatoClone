const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { ROLES } = require('../utils/constants');
const checkoutController = require('../controllers/checkout.controller');

const router = express.Router();

router.use(authenticate, authorizeRoles(ROLES.CUSTOMER));

router.get('/', checkoutController.getCheckoutSummary);

module.exports = router;
