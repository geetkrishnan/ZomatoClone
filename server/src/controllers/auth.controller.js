const { User, Customer, DeliveryPartner, Restaurant, RefreshToken } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken,
} = require('../utils/tokens');
const { issueOtp, verifyOtp } = require('../services/otp.service');
const { sendOtpEmail, sendPasswordResetEmail } = require('../services/email.service');
const { ROLES, OTP_PURPOSE } = require('../utils/constants');
const env = require('../config/env');

// ---------------------------------------------------------------------------
// Cookie helpers
// ---------------------------------------------------------------------------

const ACCESS_COOKIE_NAME = 'accessToken';
const REFRESH_COOKIE_NAME = 'refreshToken';

function cookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'strict',
    maxAge: maxAgeMs,
  };
}

/**
 * Parse a JWT expiry string ("15m", "30d") → milliseconds.
 * Supports: s, m, h, d  (falls back to 15 minutes on unknown format)
 */
function expiryToMs(expiry) {
  const match = String(expiry).match(/^(\d+)([smhd])$/);
  if (!match) return 15 * 60 * 1000;
  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return value * multipliers[unit];
}

/**
 * Issue an access + refresh token pair, persist the refresh token hash in the
 * DB, and set both as HttpOnly cookies on the response.
 *
 * @returns {{ accessToken: string, refreshToken: string }}
 */
async function issueTokenPair(user, req, res) {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  const expiresAt = new Date(Date.now() + expiryToMs(env.jwt.refreshExpiry));
  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    userAgent: req.headers['user-agent'] ?? null,
    ip: req.ip ?? null,
    expiresAt,
  });

  res.cookie(ACCESS_COOKIE_NAME, accessToken, cookieOptions(expiryToMs(env.jwt.accessExpiry)));
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, cookieOptions(expiryToMs(env.jwt.refreshExpiry)));

  return { accessToken, refreshToken };
}

function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE_NAME);
  res.clearCookie(REFRESH_COOKIE_NAME);
}

// ---------------------------------------------------------------------------
// Controllers
// ---------------------------------------------------------------------------

/**
 * POST /auth/register
 * Creates User + role-specific profile, then sends an email OTP for verification.
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role, vehicleType, restaurantName, adminInviteCode } = req.body;

  // ── Admin guard: validate invite code before doing anything ───────────────
  if (role === ROLES.ADMIN) {
    if (!adminInviteCode || adminInviteCode !== env.adminInviteCode) {
      throw ApiError.forbidden('Invalid admin invite code.');
    }
  }

  // Check uniqueness
  const existing = await User.findOne({ $or: [{ email }, { phone }] });
  if (existing) {
    const field = existing.email === email ? 'email' : 'phone';
    throw ApiError.conflict(`A user with this ${field} already exists.`);
  }

  // Create User
  const user = await User.create({ name, email, phone, password, role });

  // Create role-specific sub-profile
  if (role === ROLES.CUSTOMER) {
    await Customer.create({ userId: user._id });
  } else if (role === ROLES.DELIVERY) {
    await DeliveryPartner.create({ userId: user._id, vehicleType });
  } else if (role === ROLES.RESTAURANT) {
    // Create a minimal restaurant profile — owner fills in full details later
    await Restaurant.create({
      ownerId: user._id,
      name: restaurantName,
      // Placeholder address — required by schema, updated in restaurant profile setup
      address: {
        street: 'TBD',
        city: 'TBD',
        state: 'TBD',
        pincode: '000000',
        location: { type: 'Point', coordinates: [0, 0] },
      },
    });
  }
  // ADMIN has no sub-profile — managed directly via User document

  // Issue + send email OTP for registration
  const otp = await issueOtp(email, OTP_PURPOSE.REGISTRATION);
  await sendOtpEmail(email, otp, OTP_PURPOSE.REGISTRATION);

  return res.status(201).json(
    new ApiResponse(
      201,
      { userId: user._id, email, role },
      'Registration successful. Please verify your email with the OTP we sent.'
    )
  );
});

/**
 * POST /auth/send-otp
 * (Re)sends an OTP to an identifier (email or phone) for any valid purpose.
 */
const sendOtp = asyncHandler(async (req, res) => {
  const { identifier, purpose } = req.body;

  const otp = await issueOtp(identifier, purpose);

  // Determine delivery channel
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
  if (isEmail) {
    await sendOtpEmail(identifier, otp, purpose);
  } else {
    // SMS stub — same console output in dev, swap adapter for Twilio/MSG91 in prod
    // eslint-disable-next-line no-console
    console.log(`[DEV SMS] OTP for ${identifier} (${purpose}): ${otp}`);
  }

  return res.status(200).json(
    new ApiResponse(200, null, `OTP sent to ${identifier}. It expires in ${env.otp.expiryMinutes} minutes.`)
  );
});

/**
 * POST /auth/verify-otp
 * Verifies the OTP and marks the corresponding field (email or phone) as verified.
 */
const verifyOtpHandler = asyncHandler(async (req, res) => {
  const { identifier, code, purpose } = req.body;

  await verifyOtp(identifier, code, purpose);

  // Determine if identifier is an email or phone and mark the User accordingly
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
  const updateField = isEmail ? 'isEmailVerified' : 'isPhoneVerified';

  const user = await User.findOneAndUpdate(
    isEmail ? { email: identifier.toLowerCase() } : { phone: identifier },
    { [updateField]: true },
    { new: true }
  );

  if (!user) {
    throw ApiError.notFound('User not found for this identifier.');
  }

  return res.status(200).json(
    new ApiResponse(200, { [updateField]: true }, 'OTP verified successfully.')
  );
});

/**
 * POST /auth/login
 * Authenticates with email/phone + password, issues token pair.
 * Requires at least one verified contact (email OR phone).
 */
const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;

  // Find by email or phone — include password field (select: false by default)
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
  const query = isEmail ? { email: identifier.toLowerCase() } : { phone: identifier };
  const user = await User.findOne(query).select('+password');

  if (!user) {
    throw ApiError.unauthorized('Invalid credentials.');
  }

  if (user.isBanned) {
    throw ApiError.forbidden('Your account has been banned. Contact support.');
  }

  if (!user.isActive) {
    throw ApiError.forbidden('Your account is inactive. Contact support.');
  }

  const passwordOk = await user.comparePassword(password);
  if (!passwordOk) {
    throw ApiError.unauthorized('Invalid credentials.');
  }

  if (!user.isEmailVerified && !user.isPhoneVerified) {
    throw ApiError.forbidden(
      'Please verify your email or phone before logging in. Check your inbox for the OTP.'
    );
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const tokens = await issueTokenPair(user, req, res);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        user: user.toSafeObject(),
        accessToken: tokens.accessToken,
        // refreshToken is intentionally omitted from body (already in cookie)
      },
      'Logged in successfully.'
    )
  );
});

/**
 * POST /auth/refresh-token
 * Rotates the refresh token: revokes the old one and issues a new pair.
 * Reads the token from the HttpOnly cookie or request body.
 */
const refreshToken = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;

  if (!incomingToken) {
    throw ApiError.unauthorized('Refresh token missing.');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingToken);
  } catch {
    clearAuthCookies(res);
    throw ApiError.unauthorized('Invalid or expired refresh token. Please log in again.');
  }

  const tokenHash = hashToken(incomingToken);
  const storedToken = await RefreshToken.findOne({
    userId: decoded.id,
    tokenHash,
    revoked: false,
  });

  if (!storedToken || storedToken.expiresAt < new Date()) {
    clearAuthCookies(res);
    throw ApiError.unauthorized('Refresh token not recognised or expired. Please log in again.');
  }

  // Revoke the old token
  storedToken.revoked = true;
  await storedToken.save();

  const user = await User.findById(decoded.id);
  if (!user || user.isBanned || !user.isActive) {
    clearAuthCookies(res);
    throw ApiError.unauthorized('User account is no longer valid.');
  }

  const tokens = await issueTokenPair(user, req, res);

  return res.status(200).json(
    new ApiResponse(200, { accessToken: tokens.accessToken }, 'Token refreshed successfully.')
  );
});

/**
 * POST /auth/logout  (protected)
 * Revokes the current session's refresh token and clears cookies.
 */
const logout = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;

  if (incomingToken) {
    const tokenHash = hashToken(incomingToken);
    await RefreshToken.findOneAndUpdate(
      { userId: req.user._id, tokenHash },
      { revoked: true }
    );
  }

  clearAuthCookies(res);

  return res.status(200).json(new ApiResponse(200, null, 'Logged out successfully.'));
});

/**
 * POST /auth/logout-all  (protected)
 * Revokes every active session for the authenticated user.
 */
const logoutAll = asyncHandler(async (req, res) => {
  await RefreshToken.updateMany(
    { userId: req.user._id, revoked: false },
    { revoked: true }
  );

  clearAuthCookies(res);

  return res.status(200).json(
    new ApiResponse(200, null, 'All sessions have been terminated.')
  );
});

/**
 * POST /auth/forgot-password
 * Issues a reset OTP and emails it to the address on file.
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  // We always return the same message to avoid user-enumeration attacks
  const user = await User.findOne({ email: email.toLowerCase() });
  if (user && !user.isBanned) {
    const otp = await issueOtp(email, OTP_PURPOSE.RESET_PASSWORD);
    await sendPasswordResetEmail(email, otp);
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      null,
      'If an account with that email exists, a password reset OTP has been sent.'
    )
  );
});

/**
 * POST /auth/reset-password
 * Verifies the reset OTP, then updates the password.
 */
const resetPassword = asyncHandler(async (req, res) => {
  const { email, code, newPassword } = req.body;

  await verifyOtp(email, code, OTP_PURPOSE.RESET_PASSWORD);

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw ApiError.notFound('User not found.');
  }

  user.password = newPassword; // pre-save hook re-hashes
  await user.save();

  // Revoke all existing sessions — force re-login with new password
  await RefreshToken.updateMany({ userId: user._id, revoked: false }, { revoked: true });

  return res.status(200).json(
    new ApiResponse(200, null, 'Password reset successful. Please log in with your new password.')
  );
});

/**
 * PATCH /auth/change-password  (protected)
 * Verifies the old password before updating to the new one.
 */
const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  const passwordOk = await user.comparePassword(oldPassword);
  if (!passwordOk) {
    throw ApiError.badRequest('Current password is incorrect.');
  }

  user.password = newPassword; // pre-save hook re-hashes
  await user.save();

  // Revoke all sessions except the current one so other devices are signed out
  const currentToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
  const currentHash = currentToken ? hashToken(currentToken) : null;

  await RefreshToken.updateMany(
    {
      userId: user._id,
      revoked: false,
      ...(currentHash ? { tokenHash: { $ne: currentHash } } : {}),
    },
    { revoked: true }
  );

  return res.status(200).json(new ApiResponse(200, null, 'Password changed successfully.'));
});

/**
 * GET /auth/me  (protected)
 * Returns the currently authenticated user's safe profile.
 */
const me = async (req, res) => {
  try {
  return res.status(200).json(
    new ApiResponse(200, req.user.toSafeObject(), 'Authenticated user profile.')
  );
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
};

/**
 * GET /auth/me/restaurant  (protected — restaurant role only)
 * Returns the restaurant profile owned by the authenticated restaurant user.
 */
const myRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
  if (!restaurant) {
    throw ApiError.notFound('No restaurant profile found for this account.');
  }
  return res.status(200).json(
    new ApiResponse(200, restaurant, 'Restaurant profile fetched successfully.')
  );
});

module.exports = {
  register,
  sendOtp,
  verifyOtp: verifyOtpHandler,
  login,
  refreshToken,
  logout,
  logoutAll,
  forgotPassword,
  resetPassword,
  changePassword,
  me,
  myRestaurant,
};
