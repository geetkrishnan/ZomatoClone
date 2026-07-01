const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const {
  getRestaurant,
  updateRestaurant,
  getRestaurantMenu,
  getMyRestaurant,
} = require('../controllers/restaurant.controller');

const router = express.Router();

// Public
router.get('/:id', getRestaurant);
router.get('/:id/menu', getRestaurantMenu);

// Protected (restaurant owner)
router.get('/my/profile', authenticate, authorizeRoles('restaurant'), getMyRestaurant);
router.patch('/:id', authenticate, authorizeRoles('restaurant'), updateRestaurant);

module.exports = router;
