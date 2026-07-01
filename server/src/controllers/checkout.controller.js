const { Cart, Customer, Coupon, Restaurant } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

/**
 * GET /api/v1/checkout
 * Query: ?couponCode=...
 * Returns the final checkout summary
 */
const getCheckoutSummary = asyncHandler(async (req, res) => {
  const { couponCode } = req.query;

  const customer = await Customer.findOne({ userId: req.user._id });
  if (!customer) throw ApiError.notFound('Customer profile not found');

  const cart = await Cart.findOne({ customerId: customer._id }).populate({
    path: 'items.menuItemId',
    select: 'name image isVeg price isAvailable'
  });

  if (!cart || cart.items.length === 0) {
    throw ApiError.badRequest('Cart is empty.');
  }

  const TAX_RATE = 0.05;
  const DELIVERY_FEE = 40;
  let subtotal = 0;
  
  const validItems = cart.items.filter(item => item.menuItemId !== null);
  
  const formattedItems = validItems.map(item => {
    const price = item.menuItemId.price;
    subtotal += price * item.qty;
    return {
      _id: item.menuItemId._id,
      name: item.menuItemId.name,
      image: item.menuItemId.image?.url,
      isVeg: item.menuItemId.isVeg,
      price: price,
      quantity: item.qty,
      isAvailable: item.menuItemId.isAvailable,
    };
  });

  const taxes = subtotal * TAX_RATE;
  let discount = 0;

  // If a coupon code is provided, try to validate and apply it
  if (couponCode) {
    const coupon = await Coupon.findOne({
      code: couponCode.toUpperCase(),
      isActive: true,
      validTill: { $gte: new Date() },
      validFrom: { $lte: new Date() },
    });

    if (coupon) {
      const isRestaurantMatch = !coupon.restaurantId || (cart.restaurantId && coupon.restaurantId.toString() === cart.restaurantId.toString());
      if (isRestaurantMatch && subtotal >= coupon.minOrderAmount) {
        if (coupon.type === 'FLAT') {
          discount = coupon.value;
        } else if (coupon.type === 'PERCENTAGE') {
          discount = (subtotal * coupon.value) / 100;
          if (coupon.maxDiscount && discount > coupon.maxDiscount) {
            discount = coupon.maxDiscount;
          }
        }
      }
    }
  }

  // Delivery time fetch
  let estimatedDeliveryTime = 30; // Default
  if (cart.restaurantId) {
    const restaurant = await Restaurant.findById(cart.restaurantId).select('deliveryTime');
    if (restaurant && restaurant.deliveryTime) {
      estimatedDeliveryTime = restaurant.deliveryTime;
    }
  }

  const grandTotal = subtotal + taxes + DELIVERY_FEE - discount;

  const summary = {
    restaurantId: cart.restaurantId,
    items: formattedItems,
    subtotal: Number(subtotal.toFixed(2)),
    deliveryFee: DELIVERY_FEE,
    taxes: Number(taxes.toFixed(2)),
    couponDiscount: Number(discount.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
    estimatedDeliveryTime
  };

  return res.status(200).json(new ApiResponse(200, summary, 'Checkout summary generated successfully.'));
});

module.exports = {
  getCheckoutSummary
};
