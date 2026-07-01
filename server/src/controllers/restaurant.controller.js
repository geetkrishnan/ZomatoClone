const { Restaurant, MenuItem, MenuCategory } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

/**
 * GET /api/v1/restaurants/:id
 * Public — fetch a single restaurant's details.
 */
const getRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id).lean();
  if (!restaurant) throw ApiError.notFound('Restaurant not found.');
  return res.status(200).json(new ApiResponse(200, restaurant, 'Restaurant fetched.'));
});

/**
 * PATCH /api/v1/restaurants/:id
 * Protected (restaurant owner only) — update profile details.
 */
const updateRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findOne({
    _id: req.params.id,
    ownerId: req.user._id,
  });
  if (!restaurant) throw ApiError.notFound('Restaurant not found or access denied.');

  const allowed = [
    'name', 'description', 'cuisineTypes', 'businessHours',
    'minOrderAmount', 'avgPreparationTimeMinutes', 'deliveryRadiusKm',
    'isOpen', 'gstNumber',
  ];

  allowed.forEach((field) => {
    if (req.body[field] !== undefined) {
      restaurant[field] = req.body[field];
    }
  });

  // Address update (partial)
  if (req.body.address) {
    Object.assign(restaurant.address, req.body.address);
  }

  await restaurant.save();
  return res.status(200).json(new ApiResponse(200, restaurant, 'Restaurant updated.'));
});

/**
 * GET /api/v1/restaurants/:id/menu
 * Public — get menu items grouped by category.
 */
const getRestaurantMenu = asyncHandler(async (req, res) => {
  const categories = await MenuCategory.find({
    restaurantId: req.params.id,
  }).sort({ displayOrder: 1 }).lean();

  const items = await MenuItem.find({
    restaurantId: req.params.id,
    isAvailable: true,
  }).lean();

  const grouped = categories.map((cat) => ({
    ...cat,
    items: items.filter((item) => item.categoryId.toString() === cat._id.toString()),
  }));

  return res.status(200).json(new ApiResponse(200, { categories: grouped }, 'Menu fetched.'));
});

/**
 * GET /api/v1/restaurants/my
 * Protected (restaurant owner) — returns the owner's restaurant.
 */
const getMyRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findOne({ ownerId: req.user._id }).lean();
  if (!restaurant) throw ApiError.notFound('No restaurant found for this account.');
  return res.status(200).json(new ApiResponse(200, restaurant, 'Restaurant fetched.'));
});

module.exports = { getRestaurant, updateRestaurant, getRestaurantMenu, getMyRestaurant };
