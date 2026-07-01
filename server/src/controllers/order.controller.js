const { Order, Restaurant, Customer } = require('../models');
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

// ─── Controllers ─────────────────────────────────────────────────────────────

/**
 * GET /api/v1/orders
 * Protected (restaurant owner) — list orders for this restaurant.
 * Query: status, page, limit, date (YYYY-MM-DD)
 */
const listOrders = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);

  const { status, page = 1, limit = 20, date } = req.query;
  const filter = { restaurantId: restaurant._id };

  if (status) filter.status = status;
  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    filter.createdAt = { $gte: start, $lte: end };
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('customerId', 'userId')
      .lean(),
    Order.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(200, { orders, total, page: Number(page), limit: Number(limit) }, 'Orders fetched.')
  );
});

/**
 * GET /api/v1/orders/:id
 * Protected (restaurant owner) — single order detail.
 */
const getOrder = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const order = await Order.findOne({
    _id: req.params.id,
    restaurantId: restaurant._id,
  }).lean();
  if (!order) throw ApiError.notFound('Order not found.');
  return res.status(200).json(new ApiResponse(200, order, 'Order fetched.'));
});

/**
 * PATCH /api/v1/orders/:id/status
 * Protected (restaurant owner) — advance the order status.
 * Body: { status, note? }
 *
 * Allowed transitions from restaurant side:
 *   placed → accepted → preparing → ready_for_pickup
 *   any → cancelled (with reason)
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const restaurant = await getOwnerRestaurant(req.user._id);
  const { status, note, cancellationReason } = req.body;

  if (!status) throw ApiError.badRequest('status is required.');

  const ALLOWED = [
    ORDER_STATUS.ACCEPTED,
    ORDER_STATUS.PREPARING,
    ORDER_STATUS.READY_FOR_PICKUP,
    ORDER_STATUS.CANCELLED,
  ];
  if (!ALLOWED.includes(status)) {
    throw ApiError.badRequest(`Invalid status. Allowed: ${ALLOWED.join(', ')}.`);
  }

  const order = await Order.findOne({
    _id: req.params.id,
    restaurantId: restaurant._id,
  });
  if (!order) throw ApiError.notFound('Order not found.');

  if (order.status === ORDER_STATUS.CANCELLED) {
    throw ApiError.badRequest('Cannot update a cancelled order.');
  }
  if (order.status === ORDER_STATUS.DELIVERED) {
    throw ApiError.badRequest('Order already delivered.');
  }

  order.status = status;
  if (status === ORDER_STATUS.CANCELLED) {
    order.cancellationReason = cancellationReason || 'Cancelled by restaurant.';
    order.cancelledBy = 'restaurant';
  }
  // statusHistory is auto-pushed by the pre-save hook on Order model

  await order.save();
  return res.status(200).json(new ApiResponse(200, order, 'Order status updated.'));
});

module.exports = { listOrders, getOrder, updateOrderStatus };
