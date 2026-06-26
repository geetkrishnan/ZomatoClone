import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * POST /api/v1/auth/register
 *
 * Accepts all roles: customer | restaurant | delivery | admin
 *
 * Common fields:    { name, email, phone, password, role }
 * Delivery extra:   { vehicleType }
 * Restaurant extra: { restaurantName }
 * Admin extra:      { adminInviteCode }
 *
 * On success the server sends an email OTP and returns:
 *   { userId, email, role }
 *
 * The caller (SignUpPage) must then show the OTP verification step.
 */
const signupThunk = createAsyncThunk(
  "signup/registration",
  async (
    { name, email, phone, password, role, vehicleType, restaurantName, adminInviteCode },
    { rejectWithValue }
  ) => {
    try {
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          role,
          // Role-specific optional fields (undefined values are omitted by JSON.stringify)
          ...(vehicleType && { vehicleType }),
          ...(restaurantName && { restaurantName }),
          ...(adminInviteCode && { adminInviteCode }),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || "Registration failed.");
      }

      // data.data = { userId, email, role }
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message || "Network error.");
    }
  }
);

export { signupThunk };
