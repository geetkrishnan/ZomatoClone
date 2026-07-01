const { COUPON_TYPE } = require('../utils/constants');

module.exports = [
  {
    code: 'FLAT100',
    description: 'Flat ₹100 OFF on your order',
    type: COUPON_TYPE.FLAT,
    value: 100,
    minOrderAmount: 299,
  },
  {
    code: 'HALFPRICE',
    description: '50% OFF up to ₹150',
    type: COUPON_TYPE.PERCENTAGE,
    value: 50,
    maxDiscount: 150,
    minOrderAmount: 199,
  },
  {
    code: 'BOGO',
    description: 'Buy 1 Get 1 (100% OFF up to ₹200)',
    type: COUPON_TYPE.PERCENTAGE,
    value: 100,
    maxDiscount: 200,
    minOrderAmount: 250,
  },
  {
    code: 'FREEDEL',
    description: 'Free Delivery on orders above ₹149',
    type: COUPON_TYPE.FREE_DELIVERY,
    value: 0,
    minOrderAmount: 149,
  }
];
