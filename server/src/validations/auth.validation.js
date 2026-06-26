const { z } = require('zod');
const { ROLES, OTP_PURPOSE } = require('../utils/constants');

// ---------------------------------------------------------------------------
// Reusable field definitions
// ---------------------------------------------------------------------------

const passwordField = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one digit')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

// identifier = email OR phone
const identifierField = z
  .string()
  .trim()
  .min(1, 'Identifier (email or phone) is required');

const otpCodeField = z
  .string()
  .trim()
  .length(4, 'OTP code must be exactly 4 digits')
  .regex(/^\d{4}$/, 'OTP code must contain only digits');

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

/**
 * POST /auth/register
 */
const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().trim().toLowerCase().email('Invalid email address'),
    phone: z
      .string()
      .trim()
      .regex(/^[+]?[0-9]{10,15}$/, 'Invalid phone number (10-15 digits, optional leading +)'),
    password: passwordField,
    role: z.enum(Object.values(ROLES), {
      errorMap: () => ({ message: `Role must be one of: ${Object.values(ROLES).join(', ')}` }),
    }),
    // delivery: vehicle type required
    vehicleType: z.enum(['bike', 'scooter', 'bicycle', 'car']).optional(),
    // restaurant: restaurant name required
    restaurantName: z.string().trim().min(2, 'Restaurant name must be at least 2 characters').max(150).optional(),
    // admin: invite code required
    adminInviteCode: z.string().trim().min(1).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === ROLES.DELIVERY && !data.vehicleType) {
      ctx.addIssue({
        path: ['vehicleType'],
        code: z.ZodIssueCode.custom,
        message: 'vehicleType is required when registering as a delivery partner',
      });
    }
    if (data.role === ROLES.RESTAURANT && !data.restaurantName) {
      ctx.addIssue({
        path: ['restaurantName'],
        code: z.ZodIssueCode.custom,
        message: 'restaurantName is required when registering as a restaurant owner',
      });
    }
    if (data.role === ROLES.ADMIN && !data.adminInviteCode) {
      ctx.addIssue({
        path: ['adminInviteCode'],
        code: z.ZodIssueCode.custom,
        message: 'adminInviteCode is required when registering as an admin',
      });
    }
  });

/**
 * POST /auth/send-otp
 */
const sendOtpSchema = z.object({
  identifier: identifierField,
  purpose: z.enum(Object.values(OTP_PURPOSE), {
    errorMap: () => ({ message: `Purpose must be one of: ${Object.values(OTP_PURPOSE).join(', ')}` }),
  }),
});

/**
 * POST /auth/verify-otp
 */
const verifyOtpSchema = z.object({
  identifier: identifierField,
  code: otpCodeField,
  purpose: z.enum(Object.values(OTP_PURPOSE), {
    errorMap: () => ({ message: `Purpose must be one of: ${Object.values(OTP_PURPOSE).join(', ')}` }),
  }),
});

/**
 * POST /auth/login
 * identifier = email or phone
 */
const loginSchema = z.object({
  identifier: identifierField,
  password: z.string().min(1, 'Password is required'),
});

/**
 * POST /auth/forgot-password
 */
const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),
});

/**
 * POST /auth/reset-password
 */
const resetPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  code: otpCodeField,
  newPassword: passwordField,
});

/**
 * PATCH /auth/change-password  (protected)
 */
const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordField,
  })
  .refine((data) => data.oldPassword !== data.newPassword, {
    path: ['newPassword'],
    message: 'New password must differ from the current password',
  });

module.exports = {
  registerSchema,
  sendOtpSchema,
  verifyOtpSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
};
