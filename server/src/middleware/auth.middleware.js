const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyAccessToken } = require('../utils/tokens');
const { User } = require('../models');

/**
 * Verifies the Bearer access token (or `accessToken` cookie) and attaches
 * the authenticated user document to req.user. Rejects banned/inactive users.
 */
const authenticate = asyncHandler(async (req, res, next) => {
  const headerToken = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : null;
  const token = headerToken || req.cookies?.accessToken;

  if (!token) {
    throw ApiError.unauthorized('Access token missing. Please log in.');
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    throw ApiError.unauthorized('Invalid or expired access token.');
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw ApiError.unauthorized('User no longer exists.');
  }
  if (user.isBanned) {
    throw ApiError.forbidden('Your account has been banned. Contact support.');
  }
  if (!user.isActive) {
    throw ApiError.forbidden('Your account is inactive. Contact support.');
  }

  req.user = user;
  next();
});

/**
 * Optional auth: attaches req.user if a valid token is present, but never
 * throws — useful for public endpoints that personalize results when logged in.
 */
const attachUserIfPresent = asyncHandler(async (req, res, next) => {
  const headerToken = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : null;
  const token = headerToken || req.cookies?.accessToken;

  if (!token) return next();

  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.id);
    if (user && !user.isBanned && user.isActive) {
      req.user = user;
    }
  } catch (err) {
    // silently ignore — optional auth
  }
  next();
});

module.exports = { authenticate, attachUserIfPresent };
