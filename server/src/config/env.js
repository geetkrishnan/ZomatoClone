require('dotenv').config();

function required(key, fallback) {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    // eslint-disable-next-line no-console
    console.warn(`[config] Missing env var: ${key} (continuing with undefined — fix before production)`);
  }
  return value;
}

const env = {
  nodeEnv: required('NODE_ENV', 'development'),
  port: Number(required('PORT', 5000)),
  clientUrl: required('CLIENT_URL', 'http://localhost:5173'),

  mongoUri: required('MONGODB_URI'),

  jwt: {
    accessSecret: required('JWT_ACCESS_SECRET'),
    refreshSecret: required('JWT_REFRESH_SECRET'),
    accessExpiry: required('JWT_ACCESS_EXPIRY', '15m'),
    refreshExpiry: required('JWT_REFRESH_EXPIRY', '30d'),
  },

  cookieSecret: required('COOKIE_SECRET', 'dev_cookie_secret'),

  adminInviteCode: required('ADMIN_INVITE_CODE', 'dev_admin_secret'),

  cloudinary: {
    cloudName: required('CLOUDINARY_CLOUD_NAME'),
    apiKey: required('CLOUDINARY_API_KEY'),
    apiSecret: required('CLOUDINARY_API_SECRET'),
  },

  razorpay: {
    keyId: required('RAZORPAY_KEY_ID'),
    keySecret: required('RAZORPAY_KEY_SECRET'),
    webhookSecret: required('RAZORPAY_WEBHOOK_SECRET'),
  },

  smtp: {
    host: required('SMTP_HOST'),
    port: Number(required('SMTP_PORT', 587)),
    user: required('SMTP_USER'),
    pass: required('SMTP_PASS'),
    from: required('SMTP_FROM', 'Zomato Clone <no-reply@zomatoclone.com>'),
  },

  otp: {
    provider: required('OTP_PROVIDER', 'console'),
    expiryMinutes: Number(required('OTP_EXPIRY_MINUTES', 5)),
  },

  googleMapsApiKey: required('GOOGLE_MAPS_API_KEY'),

  platform: {
    defaultCommissionPercent: Number(required('DEFAULT_PLATFORM_COMMISSION_PERCENT', 20)),
    defaultDeliveryRadiusKm: Number(required('DEFAULT_DELIVERY_RADIUS_KM', 7)),
  },

  isProd: (process.env.NODE_ENV ?? 'development') === 'production',
};

module.exports = env;
