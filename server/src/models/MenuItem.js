const mongoose = require('mongoose');
const { FOOD_TYPE } = require('../utils/constants');

const menuItemSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
      index: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuCategory',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 500 },
    price: { type: Number, required: true, min: 0 },
    foodType: {
      type: String,
      enum: Object.values(FOOD_TYPE),
      required: true,
    },
    images: [{ url: String, publicId: String }],
    isAvailable: { type: Boolean, default: true, index: true },
    rating: {
      avg: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
    },
    tags: [{ type: String, trim: true, lowercase: true }], // e.g. "bestseller", "spicy"
    totalOrders: { type: Number, default: 0 },
  },
  { timestamps: true }
);

menuItemSchema.index({ name: 'text', description: 'text', tags: 'text' });
menuItemSchema.index({ restaurantId: 1, isAvailable: 1 });
menuItemSchema.index({ restaurantId: 1, categoryId: 1 });

module.exports = mongoose.model('MenuItem', menuItemSchema);
