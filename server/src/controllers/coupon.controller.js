const { Coupon, Cart, Customer } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

/**
 * GET /api/v1/coupons
 * Query: ?restaurantId=...
 * Fetch available coupons for the current context
 */
const listCoupons = asyncHandler(async (req, res) => {
  const { restaurantId } = req.query;

  const query = {
    isActive: true,
    validTill: { $gte: new Date() },
    validFrom: { $lte: new Date() },
  };

  if (restaurantId) {
    query.$or = [{ restaurantId }, { restaurantId: null }];
  } else {
    query.restaurantId = null;
  }

  const coupons = await Coupon.find(query).sort({ validTill: 1 });
  
  return res.status(200).json(new ApiResponse(200, coupons, 'Coupons fetched successfully.'));
});

/**
 * POST /api/v1/coupons/validate
 * Body: { code }
 * Validates a coupon against the current cart.
 */
const validateCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;
  if (!code) throw ApiError.badRequest('Coupon code is required.');

  const customer = await Customer.findOne({ userId: req.user._id });
  if (!customer) throw ApiError.notFound('Customer profile not found');

  const cart = await Cart.findOne({ customerId: customer._id }).populate('items.menuItemId');
  if (!cart || cart.items.length === 0) {
    throw ApiError.badRequest('Cart is empty.');
  }

  const coupon = await Coupon.findOne({
    code: code.toUpperCase(),
    isActive: true,
    validTill: { $gte: new Date() },
    validFrom: { $lte: new Date() },
  });

  if (!coupon) throw ApiError.badRequest('Invalid or expired coupon.');

  // Validate restaurant match
  if (coupon.restaurantId && coupon.restaurantId.toString() !== cart.restaurantId?.toString()) {
    throw ApiError.badRequest('This coupon is not valid for the current restaurant.');
  }

  // Calculate cart subtotal
  const subtotal = cart.items.reduce((acc, item) => {
    if (item.menuItemId) {
      return acc + (item.menuItemId.price * item.qty);
    }
    return acc;
  }, 0);

  // Validate minimum order
  if (subtotal < coupon.minOrderAmount) {
    throw ApiError.badRequest(`Minimum order amount for this coupon is ₹${coupon.minOrderAmount}.`);
  }

  // Calculate discount
  let discount = 0;
  if (coupon.type === 'FLAT') {
    discount = coupon.value;
  } else if (coupon.type === 'PERCENTAGE') {
    discount = (subtotal * coupon.value) / 100;
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  }

  return res.status(200).json(new ApiResponse(200, { discount: Number(discount.toFixed(2)), couponCode: coupon.code }, 'Coupon is valid.'));
});

module.exports = {
  listCoupons,
  validateCoupon
};
