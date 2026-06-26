const mongoose = require('mongoose');
const { RESTAURANT_STATUS } = require('../utils/constants');

const businessHourSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
      required: true,
    },
    open: { type: String, required: true }, // "09:00"
    close: { type: String, required: true }, // "23:00"
    isClosed: { type: Boolean, default: false },
  },
  { _id: false }
);

const restaurantSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 150, index: 'text' },
    description: { type: String, trim: true, maxlength: 1000 },
    cuisineTypes: [{ type: String, trim: true }],
    gstNumber: { type: String, trim: true },
    images: [{ url: String, publicId: String }],
    logo: { url: String, publicId: String },

    address: {
      street: { type: String, required: true },
      city: { type: String, required: true, index: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], required: true }, // [lng, lat]
      },
    },

    businessHours: [businessHourSchema],

    status: {
      type: String,
      enum: Object.values(RESTAURANT_STATUS),
      default: RESTAURANT_STATUS.PENDING,
      index: true,
    },
    rejectionReason: { type: String, default: null },

    rating: {
      avg: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
    },

    isOpen: { type: Boolean, default: false },
    minOrderAmount: { type: Number, default: 0 },
    avgPreparationTimeMinutes: { type: Number, default: 25 },
    deliveryRadiusKm: { type: Number, default: 7 },

    // [Assumption] needed for restaurant analytics/admin revenue reports — not specified in PDF
    platformCommissionPercent: { type: Number, default: 20 },

    totalOrders: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
  },
  { timestamps: true }
);

restaurantSchema.index({ 'address.location': '2dsphere' });
restaurantSchema.index({ name: 'text', cuisineTypes: 'text' });
restaurantSchema.index({ status: 1, isOpen: 1 });

module.exports = mongoose.model('Restaurant', restaurantSchema);
