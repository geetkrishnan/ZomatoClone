const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { ROLES } = require('../utils/constants');
const cartController = require('../controllers/cart.controller');

const router = express.Router();

// Cart routes require customer authentication
router.use(authenticate, authorizeRoles(ROLES.CUSTOMER));

router.get('/', cartController.getCart);
router.post('/items', cartController.addCartItem);
router.patch('/items/:itemId', cartController.updateCartItem);
router.delete('/items/:itemId', cartController.removeCartItem);
router.delete('/clear', cartController.clearCart);

module.exports = router;
