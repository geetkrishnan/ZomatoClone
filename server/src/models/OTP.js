const mongoose = require('mongoose');
const { OTP_PURPOSE } = require('../utils/constants');

const otpSchema = new mongoose.Schema(
  {
    identifier: { type: String, required: true, trim: true, lowercase: true, index: true }, // phone or email
    codeHash: { type: String, required: true },
    purpose: { type: String, enum: Object.values(OTP_PURPOSE), required: true },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 5 },
    expiresAt: { type: Date, required: true },
    consumedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// TTL index — MongoDB automatically deletes the document once expiresAt passes.
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
otpSchema.index({ identifier: 1, purpose: 1 });

module.exports = mongoose.model('OTP', otpSchema);
