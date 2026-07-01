const { Order, Restaurant, MenuItem, Review, Customer, User } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { ORDER_STATUS } = require('../utils/constants');

// ─── Helper ──────────────────────────────────────────────────────────────────

async function getOwnerRestaurant(userId) {
  const restaurant = await Restaurant.findOne({ ownerId: userId });
  if (!restaurant) throw ApiError.notFound('No restaurant found for this account.');
  return restaurant;
}

// ─── Analytics Controllers ────────────────────────────────────────────────────

/**
 * GET /api/v1/analytics/overview
 * Protected (restaurant owner) — key metrics for the overview cards.
 */
const getOverview = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const rid = restaurant._id;

  // Today range
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  // This month range
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [
    totalOrders,
    todayOrders,
    pendingOrders,
    preparingOrders,
    completedOrders,
    cancelledOrders,
    activeMenuItems,
    revenueAgg,
    monthRevenueAgg,
    uniqueCustomers,
  ] = await Promise.all([
    Order.countDocuments({ restaurantId: rid }),
    Order.countDocuments({ restaurantId: rid, createdAt: { $gte: todayStart, $lte: todayEnd } }),
    Order.countDocuments({ restaurantId: rid, status: ORDER_STATUS.PLACED }),
    Order.countDocuments({ restaurantId: rid, status: ORDER_STATUS.PREPARING }),
    Order.countDocuments({ restaurantId: rid, status: ORDER_STATUS.DELIVERED }),
    Order.countDocuments({ restaurantId: rid, status: ORDER_STATUS.CANCELLED }),
    MenuItem.countDocuments({ restaurantId: rid, isAvailable: true }),
    Order.aggregate([
      { $match: { restaurantId: rid, status: ORDER_STATUS.DELIVERED } },
      { $group: { _id: null, total: { $sum: '$pricing.total' } } },
    ]),
    Order.aggregate([
      {
        $match: {
          restaurantId: rid,
          status: ORDER_STATUS.DELIVERED,
          createdAt: { $gte: monthStart },
        },
      },
      { $group: { _id: null, total: { $sum: '$pricing.total' } } },
    ]),
    Order.distinct('customerId', { restaurantId: rid }),
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      totalOrders,
      todayOrders,
      pendingOrders,
      preparingOrders,
      completedOrders,
      cancelledOrders,
      activeMenuItems,
      totalRevenue: revenueAgg[0]?.total ?? 0,
      monthlyRevenue: monthRevenueAgg[0]?.total ?? 0,
      totalCustomers: uniqueCustomers.length,
      rating: restaurant.rating,
    }, 'Overview fetched.')
  );
});

/**
 * GET /api/v1/analytics/orders-trend?days=30
 * Protected (restaurant owner) — daily order counts for the last N days.
 */
const getOrdersTrend = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const days = Math.min(Number(req.query.days) || 30, 90);

  const since = new Date();
  since.setDate(since.getDate() - days);
  since.setHours(0, 0, 0, 0);

  const data = await Order.aggregate([
    { $match: { restaurantId: restaurant._id, createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { date: '$_id', count: 1, _id: 0 } },
  ]);

  return res.status(200).json(new ApiResponse(200, data, 'Orders trend fetched.'));
});

/**
 * GET /api/v1/analytics/revenue-trend?days=30
 * Protected (restaurant owner) — daily revenue for the last N days.
 */
const getRevenueTrend = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const days = Math.min(Number(req.query.days) || 30, 90);

  const since = new Date();
  since.setDate(since.getDate() - days);
  since.setHours(0, 0, 0, 0);

  const data = await Order.aggregate([
    {
      $match: {
        restaurantId: restaurant._id,
        status: ORDER_STATUS.DELIVERED,
        createdAt: { $gte: since },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$pricing.total' },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { date: '$_id', revenue: 1, _id: 0 } },
  ]);

  return res.status(200).json(new ApiResponse(200, data, 'Revenue trend fetched.'));
});

/**
 * GET /api/v1/analytics/popular-items?limit=5
 * Protected (restaurant owner) — top menu items by order count.
 */
const getPopularItems = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const limit = Math.min(Number(req.query.limit) || 5, 20);

  const data = await Order.aggregate([
    { $match: { restaurantId: restaurant._id } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.menuItemId',
        name: { $first: '$items.name' },
        totalOrders: { $sum: '$items.qty' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
      },
    },
    { $sort: { totalOrders: -1 } },
    { $limit: limit },
    { $project: { _id: 0, menuItemId: '$_id', name: 1, totalOrders: 1, revenue: 1 } },
  ]);

  return res.status(200).json(new ApiResponse(200, data, 'Popular items fetched.'));
});

/**
 * GET /api/v1/analytics/recent-customers?limit=10
 * Protected (restaurant owner) — recent unique customers.
 */
const getRecentCustomers = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const limit = Math.min(Number(req.query.limit) || 10, 50);

  // Get last orders per customer
  const data = await Order.aggregate([
    { $match: { restaurantId: restaurant._id } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: '$customerId',
        lastOrderDate: { $first: '$createdAt' },
        orderCount: { $sum: 1 },
        totalSpent: { $sum: '$pricing.total' },
      },
    },
    { $sort: { lastOrderDate: -1 } },
    { $limit: limit },
  ]);

  // Populate customer user info
  const customerIds = data.map((d) => d._id);
  const customers = await Customer.find({ _id: { $in: customerIds } })
    .populate('userId', 'name email phone avatar')
    .lean();

  const customerMap = {};
  customers.forEach((c) => {
    customerMap[c._id.toString()] = c;
  });

  const result = data.map((d) => ({
    customerId: d._id,
    orderCount: d.orderCount,
    totalSpent: d.totalSpent,
    lastOrderDate: d.lastOrderDate,
    user: customerMap[d._id.toString()]?.userId || null,
  }));

  return res.status(200).json(new ApiResponse(200, result, 'Recent customers fetched.'));
});

/**
 * GET /api/v1/analytics/reviews
 * Protected (restaurant owner) — reviews for this restaurant.
 */
const getReviews = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const { page = 1, limit = 10 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const [reviews, total] = await Promise.all([
    Review.find({ restaurantId: restaurant._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate({ path: 'customerId', populate: { path: 'userId', select: 'name avatar' } })
      .lean(),
    Review.countDocuments({ restaurantId: restaurant._id }),
  ]);

  return res.status(200).json(
    new ApiResponse(200, { reviews, total }, 'Reviews fetched.')
  );
});

module.exports = {
  getOverview,
  getOrdersTrend,
  getRevenueTrend,
  getPopularItems,
  getRecentCustomers,
  getReviews,
};
