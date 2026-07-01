const { Restaurant, MenuItem, MenuCategory } = require('../models');
const { RESTAURANT_STATUS } = require('../utils/constants');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

/**
 * GET /api/v1/restaurants
 * Public — fetch all approved restaurants with filters/search/pagination.
 */
const listRestaurants = async (req, res) => {
  try {
  const { page = 1, limit = 10, search, cuisine, foodType, minRating, minCost, maxCost, sortBy, isOpen } = req.query;

  const match = { status: RESTAURANT_STATUS.APPROVED };

  if (isOpen === 'true') match.isOpen = true;
  if (minRating) match['rating.avg'] = { $gte: Number(minRating) };
  
  if (minCost || maxCost) {
    match.minOrderAmount = {};
    if (minCost) match.minOrderAmount.$gte = Number(minCost);
    if (maxCost) match.minOrderAmount.$lte = Number(maxCost);
  }

  if (cuisine) {
    const cuisines = (Array.isArray(cuisine) ? cuisine : cuisine.split(','))
      .map(c => new RegExp(`^${c.trim()}$`, 'i'));
    match.cuisineTypes = { $in: cuisines };
  }

  if (foodType) {
    const menus = await MenuItem.find({ foodType, isAvailable: true }).select('restaurantId').lean();
    const foodTypeIds = menus.map(m => m.restaurantId);
    match._id = { $in: foodTypeIds };
  }

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    const menus = await MenuItem.find({
      $or: [
        { name: searchRegex },
        { description: searchRegex },
        { tags: searchRegex }
      ],
      isAvailable: true
    }).select('restaurantId').lean();
    const searchMenuIds = menus.map(m => m.restaurantId);

    match.$or = [
      { name: searchRegex },
      { description: searchRegex },
      { cuisineTypes: searchRegex }
    ];
    if (searchMenuIds.length) {
      match.$or.push({ _id: { $in: searchMenuIds } });
    }
  }

  let sortParams = { createdAt: -1 };
  if (sortBy === 'rating') sortParams = { 'rating.avg': -1 };
  if (sortBy === 'deliveryTime') sortParams = { avgPreparationTimeMinutes: 1 };
  if (sortBy === 'cost-low') sortParams = { minOrderAmount: 1 };
  if (sortBy === 'cost-high') sortParams = { minOrderAmount: -1 };

  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.max(1, parseInt(limit, 10) || 10);
  const skip = (parsedPage - 1) * parsedLimit;

  const pipeline = [
    { $match: match },
    { $sort: sortParams },
    { $skip: skip },
    { $limit: parsedLimit },
    // lookup menu items to determine isVeg
    {
      $lookup: {
        from: 'menuitems',
        localField: '_id',
        foreignField: 'restaurantId',
        as: 'menu'
      }
    },
    // lookup coupons to find offers
    {
      $lookup: {
        from: 'coupons',
        let: { resId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$isActive', true] },
                  { $or: [{ $eq: ['$restaurantId', '$$resId'] }, { $eq: ['$restaurantId', null] }] }
                ]
              }
            }
          },
          { $sort: { value: -1 } },
          { $limit: 1 }
        ],
        as: 'offers'
      }
    },
    {
      $project: {
        _id: 1,
        name: 1,
        isOpen: 1,
        coverImage: { $arrayElemAt: ['$images.url', 0] },
        logo: '$logo.url',
        rating: '$rating.avg',
        totalReviews: '$rating.count',
        cuisines: '$cuisineTypes',
        deliveryTime: '$avgPreparationTimeMinutes',
        costForTwo: '$minOrderAmount',
        offer: {
          $cond: {
            if: { $gt: [{ $size: '$offers' }, 0] },
            then: { $arrayElemAt: ['$offers.description', 0] },
            else: null
          }
        },
        isVeg: {
          $eq: [
            {
              $size: {
                $filter: {
                  input: '$menu',
                  as: 'item',
                  cond: { 
                    $and: [
                      { $eq: ['$$item.isAvailable', true] },
                      { $eq: ['$$item.foodType', 'non-veg'] }
                    ]
                  }
                }
              }
            },
            0
          ]
        }
      }
    }
  ];

  const [restaurants, total] = await Promise.all([
    Restaurant.aggregate(pipeline),
    Restaurant.countDocuments(match)
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      restaurants,
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(total / parsedLimit)
    }, 'Restaurants fetched successfully.')
  );
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
};

/**
 * GET /api/v1/restaurants/:id
 * Public — fetch a single restaurant's details and menu.
 */
const getRestaurant = async (req, res) => {
  try {
  const mongoose = require('mongoose');
  const restaurantId = new mongoose.Types.ObjectId(req.params.id);

  const restaurantPipeline = [
    { $match: { _id: restaurantId, status: RESTAURANT_STATUS.APPROVED } },
    {
      $lookup: {
        from: 'coupons',
        let: { resId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$isActive', true] },
                  { $or: [{ $eq: ['$restaurantId', '$$resId'] }, { $eq: ['$restaurantId', null] }] }
                ]
              }
            }
          },
          { $sort: { value: -1 } }
        ],
        as: 'offers'
      }
    },
    {
      $project: {
        _id: 1,
        name: 1,
        description: 1,
        logo: '$logo.url',
        coverImage: { $arrayElemAt: ['$images.url', 0] },
        gallery: '$images.url',
        rating: '$rating.avg',
        totalReviews: '$rating.count',
        cuisines: '$cuisineTypes',
        address: '$address.street',
        city: '$address.city',
        latitude: '$address.coordinates.latitude',
        longitude: '$address.coordinates.longitude',
        deliveryTime: '$avgPreparationTimeMinutes',
        costForTwo: '$minOrderAmount',
        openingHours: '$businessHours',
        isOpen: 1,
        offers: '$offers.description'
      }
    }
  ];

  const menuPipeline = [
    { $match: { restaurantId } },
    { $sort: { displayOrder: 1 } },
    {
      $lookup: {
        from: 'menuitems',
        let: { catId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$categoryId', '$$catId'] },
                  { $eq: ['$isAvailable', true] }
                ]
              }
            }
          },
          { $sort: { price: 1 } },
          {
            $project: {
              _id: 1,
              name: 1,
              description: 1,
              image: { $arrayElemAt: ['$images.url', 0] },
              price: 1,
              isVeg: { $eq: ['$foodType', 'veg'] },
              isAvailable: 1,
              isBestseller: 1,
              preparationTime: '$preparationTimeMinutes',
              rating: '$rating.avg'
            }
          }
        ],
        as: 'items'
      }
    },
    {
      $project: {
        _id: 1,
        name: 1,
        itemCount: { $size: '$items' },
        items: 1
      }
    }
  ];

  const [restaurants, menuCategories] = await Promise.all([
    Restaurant.aggregate(restaurantPipeline),
    MenuCategory.aggregate(menuPipeline)
  ]);

  if (!restaurants.length) {
    throw ApiError.notFound('Restaurant not found.');
  }

  const restaurant = restaurants[0];
  
  // Only return categories that have items
  const activeMenu = menuCategories.filter(cat => cat.itemCount > 0);

  return res.status(200).json(
    new ApiResponse(200, { ...restaurant, menu: activeMenu }, 'Restaurant fetched.')
  );
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
};

/**
 * PATCH /api/v1/restaurants/:id
 * Protected (restaurant owner only) — update profile details.
 */
const updateRestaurant = async (req, res) => {
  try {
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
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
};

/**
 * GET /api/v1/restaurants/:id/menu
 * Public — get menu items grouped by category.
 */
const getRestaurantMenu = async (req, res) => {
  try {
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
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
};

/**
 * GET /api/v1/restaurants/my
 * Protected (restaurant owner) — returns the owner's restaurant.
 */
const getMyRestaurant = async (req, res) => {
  try {
  const restaurant = await Restaurant.findOne({ ownerId: req.user._id }).lean();
  if (!restaurant) throw ApiError.notFound('No restaurant found for this account.');
  return res.status(200).json(new ApiResponse(200, restaurant, 'Restaurant fetched.'));
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
};

module.exports = { listRestaurants, getRestaurant, updateRestaurant, getRestaurantMenu, getMyRestaurant };
