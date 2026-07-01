const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { ROLES } = require('../utils/constants');
const couponController = require('../controllers/coupon.controller');

const router = express.Router();

router.use(authenticate, authorizeRoles(ROLES.CUSTOMER));

router.get('/', couponController.listCoupons);
router.post('/validate', couponController.validateCoupon);

module.exports = router;
