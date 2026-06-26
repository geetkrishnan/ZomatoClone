const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true, index: true },

    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', default: null, index: true },
    deliveryPartnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'DeliveryPartner', default: null, index: true },

    restaurantRating: {
      food: { type: Number, min: 1, max: 5 },
      packaging: { type: Number, min: 1, max: 5 },
      deliverySpeed: { type: Number, min: 1, max: 5 },
      overall: { type: Number, min: 1, max: 5 },
    },

    deliveryRating: {
      professionalism: { type: Number, min: 1, max: 5 },
      timeliness: { type: Number, min: 1, max: 5 },
      behavior: { type: Number, min: 1, max: 5 },
      overall: { type: Number, min: 1, max: 5 },
    },

    comment: { type: String, trim: true, maxlength: 1000 },
    images: [{ url: String, publicId: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
