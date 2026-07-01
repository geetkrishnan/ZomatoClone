const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const {
  listRestaurants,
  getRestaurant,
  updateRestaurant,
  getRestaurantMenu,
  getMyRestaurant,
} = require('../controllers/restaurant.controller');

const router = express.Router();

// Public
router.get('/', listRestaurants);

// Protected (restaurant owner)
router.get('/my/profile', authenticate, authorizeRoles('restaurant'), getMyRestaurant);

// Public (param routes)
router.get('/:id', getRestaurant);
router.get('/:id/menu', getRestaurantMenu);

// Protected (restaurant owner)
router.patch('/:id', authenticate, authorizeRoles('restaurant'), updateRestaurant);

module.exports = router;
