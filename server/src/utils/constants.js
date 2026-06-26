const ROLES = Object.freeze({
  CUSTOMER: 'customer',
  RESTAURANT: 'restaurant',
  DELIVERY: 'delivery',
  ADMIN: 'admin',
});

const ORDER_STATUS = Object.freeze({
  PLACED: 'placed',
  ACCEPTED: 'accepted',
  PREPARING: 'preparing',
  READY_FOR_PICKUP: 'ready_for_pickup',
  ASSIGNED: 'assigned',
  PICKED_UP: 'picked_up',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
});

const ORDER_STATUS_FLOW = [
  ORDER_STATUS.PLACED,
  ORDER_STATUS.ACCEPTED,
  ORDER_STATUS.PREPARING,
  ORDER_STATUS.READY_FOR_PICKUP,
  ORDER_STATUS.ASSIGNED,
  ORDER_STATUS.PICKED_UP,
  ORDER_STATUS.OUT_FOR_DELIVERY,
  ORDER_STATUS.DELIVERED,
];

const DELIVERY_STATUS = Object.freeze({
  ASSIGNED: 'assigned',
  ACCEPTED: 'accepted',
  PICKED_UP: 'picked_up',
  ON_THE_WAY: 'on_the_way',
  DELIVERED: 'delivered',
  FAILED: 'failed',
});

const PAYMENT_STATUS = Object.freeze({
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
});

const PAYMENT_METHOD = Object.freeze({
  UPI: 'upi',
  CARD: 'card',
  NETBANKING: 'netbanking',
  WALLET: 'wallet',
  COD: 'cod',
});

const RESTAURANT_STATUS = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended',
});

const VERIFICATION_STATUS = Object.freeze({
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
});

const FOOD_TYPE = Object.freeze({
  VEG: 'veg',
  NON_VEG: 'non-veg',
});

const COUPON_TYPE = Object.freeze({
  FLAT: 'flat',
  PERCENTAGE: 'percentage',
  FREE_DELIVERY: 'free_delivery',
});

const OTP_PURPOSE = Object.freeze({
  REGISTRATION: 'registration',
  LOGIN: 'login',
  RESET_PASSWORD: 'reset_password',
  DELIVERY_HANDOVER: 'delivery_handover',
});

const NOTIFICATION_TYPE = Object.freeze({
  ORDER: 'order',
  PROMO: 'promo',
  SYSTEM: 'system',
});

const NOTIFICATION_CHANNEL = Object.freeze({
  INAPP: 'inapp',
  EMAIL: 'email',
  PUSH: 'push',
});

module.exports = {
  ROLES,
  ORDER_STATUS,
  ORDER_STATUS_FLOW,
  DELIVERY_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
  RESTAURANT_STATUS,
  VERIFICATION_STATUS,
  FOOD_TYPE,
  COUPON_TYPE,
  OTP_PURPOSE,
  NOTIFICATION_TYPE,
  NOTIFICATION_CHANNEL,
};
