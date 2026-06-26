const mongoose = require('mongoose');
const { COUPON_TYPE } = require('../utils/constants');

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    description: { type: String, trim: true },

    type: { type: String, enum: Object.values(COUPON_TYPE), required: true },
    value: { type: Number, required: true, min: 0 }, // flat amount or percentage
    maxDiscount: { type: Number, default: null }, // cap for percentage coupons

    minOrderAmount: { type: Number, default: 0 },

    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', default: null }, // null = platform-wide

    usageLimitPerUser: { type: Number, default: 1 },
    totalUsageLimit: { type: Number, default: null }, // null = unlimited
    usedCount: { type: Number, default: 0 },

    validFrom: { type: Date, required: true, default: Date.now },
    validTill: { type: Date, required: true },

    isActive: { type: Boolean, default: true, index: true },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

couponSchema.index({ restaurantId: 1, isActive: 1 });

module.exports = mongoose.model('Coupon', couponSchema);
