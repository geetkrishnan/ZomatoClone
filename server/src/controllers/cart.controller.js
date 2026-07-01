const { Cart, MenuItem, Customer } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const mongoose = require('mongoose');

// Helper to calculate cart totals and structure response
const formatCartResponse = async (cart) => {
  // Populate the menuItem details
  await cart.populate({
    path: 'items.menuItemId',
    select: 'name image isVeg price isAvailable'
  });

  const TAX_RATE = 0.05;
  const DELIVERY_FEE = 40;
  let subtotal = 0;
  
  // Clean up any items where the menu item was deleted from DB
  const validItems = cart.items.filter(item => item.menuItemId !== null);
  
  const formattedItems = validItems.map(item => {
    // Current price is taken from DB in case it changed, but we can also use priceAtAdd.
    // For live sync, we use the populated item's price.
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
  const discount = 0; // Placeholder for future coupons
  const grandTotal = subtotal + taxes + (subtotal > 0 ? DELIVERY_FEE : 0) - discount;

  return {
    restaurantId: cart.restaurantId,
    items: formattedItems,
    subtotal: Number(subtotal.toFixed(2)),
    deliveryFee: subtotal > 0 ? DELIVERY_FEE : 0,
    taxes: Number(taxes.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
    totalItems: formattedItems.reduce((acc, curr) => acc + curr.quantity, 0)
  };
};

/**
 * Helper to get or create cart for user
 */
const getOrCreateCart = async (userId) => {
  const customer = await Customer.findOne({ userId });
  if (!customer) throw ApiError.notFound('Customer profile not found.');

  let cart = await Cart.findOne({ customerId: customer._id });
  if (!cart) {
    cart = await Cart.create({ customerId: customer._id, items: [] });
  }
  return cart;
};

/**
 * GET /api/v1/cart
 * Protected (customer)
 */
const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const formattedCart = await formatCartResponse(cart);
  
  return res.status(200).json(new ApiResponse(200, formattedCart, 'Cart fetched successfully.'));
});

/**
 * POST /api/v1/cart/items
 * Body: { foodId, quantity }
 * Protected (customer)
 */
const addCartItem = asyncHandler(async (req, res) => {
  const { foodId, quantity } = req.body;
  
  if (!foodId || quantity < 1) {
    throw ApiError.badRequest('Invalid foodId or quantity.');
  }

  const menuItem = await MenuItem.findById(foodId);
  if (!menuItem) throw ApiError.notFound('Menu item not found.');
  if (!menuItem.isAvailable) throw ApiError.badRequest('Menu item is currently unavailable.');

  const cart = await getOrCreateCart(req.user._id);

  // Check restaurant enforcement
  if (cart.restaurantId && cart.restaurantId.toString() !== menuItem.restaurantId.toString()) {
    throw ApiError.conflict('You can only add items from one restaurant at a time. Clear your cart to add this item.');
  }

  // Set restaurantId if cart was empty
  if (!cart.restaurantId || cart.items.length === 0) {
    cart.restaurantId = menuItem.restaurantId;
  }

  const existingItemIndex = cart.items.findIndex(
    item => item.menuItemId && item.menuItemId.toString() === foodId.toString()
  );

  if (existingItemIndex > -1) {
    cart.items[existingItemIndex].qty += quantity;
  } else {
    cart.items.push({
      menuItemId: foodId,
      name: menuItem.name,
      priceAtAdd: menuItem.price,
      qty: quantity
    });
  }

  await cart.save();
  const formattedCart = await formatCartResponse(cart);

  return res.status(200).json(new ApiResponse(200, formattedCart, 'Item added to cart.'));
});

/**
 * PATCH /api/v1/cart/items/:itemId
 * Body: { quantity }
 * Protected (customer)
 */
const updateCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params; // foodId
  const { quantity } = req.body;

  if (quantity < 0) throw ApiError.badRequest('Quantity cannot be negative.');

  const cart = await getOrCreateCart(req.user._id);

  const existingItemIndex = cart.items.findIndex(
    item => item.menuItemId && item.menuItemId.toString() === itemId.toString()
  );

  if (existingItemIndex === -1) {
    throw ApiError.notFound('Item not in cart.');
  }

  if (quantity === 0) {
    cart.items.splice(existingItemIndex, 1);
    if (cart.items.length === 0) {
      cart.restaurantId = null;
    }
  } else {
    cart.items[existingItemIndex].qty = quantity;
  }

  await cart.save();
  const formattedCart = await formatCartResponse(cart);

  return res.status(200).json(new ApiResponse(200, formattedCart, 'Cart updated.'));
});

/**
 * DELETE /api/v1/cart/items/:itemId
 * Protected (customer)
 */
const removeCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;

  const cart = await getOrCreateCart(req.user._id);

  const existingItemIndex = cart.items.findIndex(
    item => item.menuItemId && item.menuItemId.toString() === itemId.toString()
  );

  if (existingItemIndex > -1) {
    cart.items.splice(existingItemIndex, 1);
    if (cart.items.length === 0) {
      cart.restaurantId = null;
    }
    await cart.save();
  }

  const formattedCart = await formatCartResponse(cart);

  return res.status(200).json(new ApiResponse(200, formattedCart, 'Item removed from cart.'));
});

/**
 * DELETE /api/v1/cart/clear
 * Protected (customer)
 */
const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  
  cart.items = [];
  cart.restaurantId = null;
  await cart.save();

  const formattedCart = await formatCartResponse(cart);

  return res.status(200).json(new ApiResponse(200, formattedCart, 'Cart cleared successfully.'));
});

module.exports = {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart
};
