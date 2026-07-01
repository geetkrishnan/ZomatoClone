const { MenuItem, MenuCategory, Restaurant } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// ─── Helper ──────────────────────────────────────────────────────────────────

async function getOwnerRestaurant(userId) {
  const restaurant = await Restaurant.findOne({ ownerId: userId });
  if (!restaurant) throw ApiError.notFound('No restaurant found for this account.');
  return restaurant;
}

// ─── Menu Categories ──────────────────────────────────────────────────────────

/**
 * GET /api/v1/menu/categories
 * Protected (restaurant owner) — list this restaurant's categories.
 */
const listCategories = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const categories = await MenuCategory.find({ restaurantId: restaurant._id })
    .sort({ displayOrder: 1 })
    .lean();
  return res.status(200).json(new ApiResponse(200, categories, 'Categories fetched.'));
});

/**
 * POST /api/v1/menu/categories
 * Protected (restaurant owner) — create a new category.
 * Body: { name, displayOrder? }
 */
const createCategory = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const { name, displayOrder = 0 } = req.body;
  if (!name) throw ApiError.badRequest('Category name is required.');

  const category = await MenuCategory.create({
    restaurantId: restaurant._id,
    name,
    displayOrder,
  });
  return res.status(201).json(new ApiResponse(201, category, 'Category created.'));
});

/**
 * PATCH /api/v1/menu/categories/:id
 * Protected (restaurant owner) — update a category.
 */
const updateCategory = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const category = await MenuCategory.findOneAndUpdate(
    { _id: req.params.id, restaurantId: restaurant._id },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!category) throw ApiError.notFound('Category not found.');
  return res.status(200).json(new ApiResponse(200, category, 'Category updated.'));
});

/**
 * DELETE /api/v1/menu/categories/:id
 * Protected (restaurant owner) — delete a category.
 */
const deleteCategory = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const category = await MenuCategory.findOneAndDelete({
    _id: req.params.id,
    restaurantId: restaurant._id,
  });
  if (!category) throw ApiError.notFound('Category not found.');
  return res.status(200).json(new ApiResponse(200, null, 'Category deleted.'));
});

// ─── Menu Items ───────────────────────────────────────────────────────────────

/**
 * GET /api/v1/menu
 * Protected (restaurant owner) — list all menu items (including unavailable).
 */
const listMenuItems = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const items = await MenuItem.find({ restaurantId: restaurant._id })
    .populate('categoryId', 'name')
    .sort({ createdAt: -1 })
    .lean();
  return res.status(200).json(new ApiResponse(200, items, 'Menu items fetched.'));
});

/**
 * POST /api/v1/menu
 * Protected (restaurant owner) — add a new menu item.
 * Body: { name, description, price, foodType, categoryId, isAvailable?, tags? }
 */
const createMenuItem = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const { name, description, price, foodType, categoryId, isAvailable = true, tags = [] } = req.body;

  if (!name || price === undefined || !foodType || !categoryId) {
    throw ApiError.badRequest('name, price, foodType and categoryId are required.');
  }

  // Ensure the category belongs to this restaurant
  const category = await MenuCategory.findOne({
    _id: categoryId,
    restaurantId: restaurant._id,
  });
  if (!category) throw ApiError.badRequest('Invalid category for this restaurant.');

  const item = await MenuItem.create({
    restaurantId: restaurant._id,
    categoryId,
    name,
    description,
    price,
    foodType,
    isAvailable,
    tags,
  });

  return res.status(201).json(new ApiResponse(201, item, 'Menu item created.'));
});

/**
 * PATCH /api/v1/menu/:id
 * Protected (restaurant owner) — update a menu item.
 */
const updateMenuItem = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const item = await MenuItem.findOneAndUpdate(
    { _id: req.params.id, restaurantId: restaurant._id },
    { $set: req.body },
    { new: true, runValidators: true }
  ).populate('categoryId', 'name');

  if (!item) throw ApiError.notFound('Menu item not found.');
  return res.status(200).json(new ApiResponse(200, item, 'Menu item updated.'));
});

/**
 * DELETE /api/v1/menu/:id
 * Protected (restaurant owner) — delete a menu item.
 */
const deleteMenuItem = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const item = await MenuItem.findOneAndDelete({
    _id: req.params.id,
    restaurantId: restaurant._id,
  });
  if (!item) throw ApiError.notFound('Menu item not found.');
  return res.status(200).json(new ApiResponse(200, null, 'Menu item deleted.'));
});

/**
 * PATCH /api/v1/menu/:id/toggle
 * Protected (restaurant owner) — toggle isAvailable.
 */
const toggleMenuItemAvailability = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const item = await MenuItem.findOne({
    _id: req.params.id,
    restaurantId: restaurant._id,
  });
  if (!item) throw ApiError.notFound('Menu item not found.');

  item.isAvailable = !item.isAvailable;
  await item.save();
  return res.status(200).json(
    new ApiResponse(200, { isAvailable: item.isAvailable }, 'Availability updated.')
  );
});

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleMenuItemAvailability,
};
