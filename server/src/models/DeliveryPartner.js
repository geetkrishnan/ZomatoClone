const mongoose = require('mongoose');
const { VERIFICATION_STATUS } = require('../utils/constants');

const deliveryPartnerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    vehicleType: { type: String, enum: ['bike', 'scooter', 'bicycle', 'car'], required: true },
    vehicleNumber: { type: String, trim: true },
    licenseDocUrl: { url: String, publicId: String },
    idProofDocUrl: { url: String, publicId: String }, // Aadhar/equivalent govt ID

    verificationStatus: {
      type: String,
      enum: Object.values(VERIFICATION_STATUS),
      default: VERIFICATION_STATUS.PENDING,
      index: true,
    },
    rejectionReason: { type: String, default: null },

    isOnline: { type: Boolean, default: false, index: true },
    currentLocation: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    },

    rating: {
      avg: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
    },

    wallet: {
      balance: { type: Number, default: 0 },
    },

    totalDeliveries: { type: Number, default: 0 },
    totalRequestsReceived: { type: Number, default: 0 },
    totalRequestsAccepted: { type: Number, default: 0 },
  },
  { timestamps: true }
);

deliveryPartnerSchema.virtual('acceptanceRate').get(function getAcceptanceRate() {
  if (!this.totalRequestsReceived) return 0;
  return Math.round((this.totalRequestsAccepted / this.totalRequestsReceived) * 100);
});

deliveryPartnerSchema.set('toJSON', { virtuals: true });
deliveryPartnerSchema.index({ currentLocation: '2dsphere' });
deliveryPartnerSchema.index({ isOnline: 1, verificationStatus: 1 });

module.exports = mongoose.model('DeliveryPartner', deliveryPartnerSchema);
