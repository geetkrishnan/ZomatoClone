const crypto = require('crypto');
const { OTP } = require('../models');
const { generateOtpCode } = require('../utils/tokens');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

/**
 * Hash a raw OTP code for safe storage — we never store the plaintext.
 */
function hashCode(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

/**
 * Issue a new OTP for the given identifier + purpose.
 *
 * Any existing, unconsumed OTP for the same identifier+purpose is invalidated
 * (replaced) so there is only ever one live OTP at a time.
 *
 * @param {string} identifier  – email address or phone number (normalised to lower-case)
 * @param {string} purpose     – one of OTP_PURPOSE values
 * @returns {string}           – the raw OTP code (caller must deliver this to the user)
 */
async function issueOtp(identifier, purpose) {
  const raw = generateOtpCode(4);
  const codeHash = hashCode(raw);
  const expiresAt = new Date(Date.now() + env.otp.expiryMinutes * 60 * 1000);

  // Upsert: replace any existing OTP for this identifier+purpose
  await OTP.findOneAndUpdate(
    { identifier: identifier.toLowerCase(), purpose },
    {
      codeHash,
      attempts: 0,
      maxAttempts: 5,
      expiresAt,
      consumedAt: null,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return raw;
}

/**
 * Verify an OTP submitted by the user.
 * Stamps `consumedAt` on success so the same code cannot be reused.
 * Increments `attempts` on failure and throws once the limit is hit.
 *
 * @throws {ApiError} 400 on wrong code, expired, already used, or too many attempts
 * @returns {Promise<void>}
 */
async function verifyOtp(identifier, rawCode, purpose) {
  const otp = await OTP.findOne({
    identifier: identifier.toLowerCase(),
    purpose,
    consumedAt: null, // not yet consumed
  }).sort({ createdAt: -1 }); // latest first in case of duplicates

  if (!otp) {
    throw ApiError.badRequest('No pending OTP found. Please request a new one.');
  }

  if (otp.expiresAt < new Date()) {
    throw ApiError.badRequest('OTP has expired. Please request a new one.');
  }

  if (otp.attempts >= otp.maxAttempts) {
    throw ApiError.badRequest('Too many incorrect attempts. Please request a new OTP.');
  }

  const submittedHash = hashCode(rawCode);
  if (submittedHash !== otp.codeHash) {
    otp.attempts += 1;
    await otp.save();
    const remaining = otp.maxAttempts - otp.attempts;
    throw ApiError.badRequest(
      `Incorrect OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
    );
  }

  // Mark consumed
  otp.consumedAt = new Date();
  await otp.save();
}

module.exports = { issueOtp, verifyOtp };
