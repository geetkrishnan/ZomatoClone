const mongoose = require('mongoose');

const menuCategorySchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

menuCategorySchema.index({ restaurantId: 1, displayOrder: 1 });

module.exports = mongoose.model('MenuCategory', menuCategorySchema);
