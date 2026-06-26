const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { authLimiter, otpLimiter } = require('../middleware/rateLimit.middleware');
const validate = require('../middleware/validate.middleware');
const {
  registerSchema,
  sendOtpSchema,
  verifyOtpSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} = require('../validations/auth.validation');
const {
  register,
  sendOtp,
  verifyOtp,
  login,
  refreshToken,
  logout,
  logoutAll,
  forgotPassword,
  resetPassword,
  changePassword,
  me,
  myRestaurant,
} = require('../controllers/auth.controller');

const router = express.Router();

// ---------------------------------------------------------------------------
// Public routes
// ---------------------------------------------------------------------------

/**
 * POST /api/v1/auth/register
 * Create a new user account (customer / delivery / restaurant / admin).
 * Body: { name, email, phone, password, role, vehicleType? }
 */
router.post('/register', authLimiter, validate({ body: registerSchema }), register);

/**
 * POST /api/v1/auth/send-otp
 * Issue or re-issue an OTP for a given identifier + purpose.
 * Body: { identifier, purpose }
 */
router.post('/send-otp', otpLimiter, validate({ body: sendOtpSchema }), sendOtp);

/**
 * POST /api/v1/auth/verify-otp
 * Verify a submitted OTP code and mark the identifier as verified on the User.
 * Body: { identifier, code, purpose }
 */
router.post('/verify-otp', authLimiter, validate({ body: verifyOtpSchema }), verifyOtp);

/**
 * POST /api/v1/auth/login
 * Authenticate with email/phone + password.
 * Body: { identifier, password }
 */
router.post('/login', authLimiter, validate({ body: loginSchema }), login);

/**
 * POST /api/v1/auth/refresh-token
 * Rotate the refresh token. Reads from HttpOnly cookie or body.refreshToken.
 */
router.post('/refresh-token', refreshToken);

/**
 * POST /api/v1/auth/forgot-password
 * Send a password-reset OTP to the registered email.
 * Body: { email }
 */
router.post('/forgot-password', authLimiter, validate({ body: forgotPasswordSchema }), forgotPassword);

/**
 * POST /api/v1/auth/reset-password
 * Consume the reset OTP and update the password.
 * Body: { email, code, newPassword }
 */
router.post('/reset-password', authLimiter, validate({ body: resetPasswordSchema }), resetPassword);

// ---------------------------------------------------------------------------
// Protected routes (require valid access token)
// ---------------------------------------------------------------------------

/**
 * POST /api/v1/auth/logout
 * Revoke the current session's refresh token and clear cookies.
 */
router.post('/logout', authenticate, logout);

/**
 * POST /api/v1/auth/logout-all
 * Revoke ALL active sessions for the authenticated user.
 */
router.post('/logout-all', authenticate, logoutAll);

/**
 * PATCH /api/v1/auth/change-password
 * Verify old password and set a new one.
 * Body: { oldPassword, newPassword }
 */
router.patch('/change-password', authenticate, validate({ body: changePasswordSchema }), changePassword);

/**
 * GET /api/v1/auth/me
 * Return the authenticated user's safe profile (no password).
 */
router.get('/me', authenticate, me);

/**
 * GET /api/v1/auth/me/restaurant
 * Return the restaurant profile owned by the authenticated restaurant user.
 * Only accessible to users with role 'restaurant'.
 */
router.get('/me/restaurant', authenticate, authorizeRoles('restaurant'), myRestaurant);

module.exports = router;
