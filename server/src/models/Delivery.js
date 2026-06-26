const mongoose = require('mongoose');
const { DELIVERY_STATUS } = require('../utils/constants');

const deliverySchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true, index: true },
    deliveryPartnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DeliveryPartner',
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: Object.values(DELIVERY_STATUS),
      default: DELIVERY_STATUS.ASSIGNED,
      index: true,
    },

    pickupLocation: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },
    dropLocation: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },

    // [Assumption] OTP-based handover confirmation — standard Swiggy/Zomato practice,
    // not explicitly specified in the source PDF.
    handoverOtp: { type: String, select: false },
    handoverOtpVerifiedAt: { type: Date, default: null },

    distanceKm: { type: Number, default: 0 },

    earnings: {
      base: { type: Number, default: 0 },
      incentive: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },

    assignedAt: { type: Date, default: Date.now },
    acceptedAt: { type: Date, default: null },
    pickedUpAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
    failedReason: { type: String, default: null },
  },
  { timestamps: true }
);

deliverySchema.index({ pickupLocation: '2dsphere' });
deliverySchema.index({ dropLocation: '2dsphere' });
deliverySchema.index({ deliveryPartnerId: 1, status: 1 });

module.exports = mongoose.model('Delivery', deliverySchema);
