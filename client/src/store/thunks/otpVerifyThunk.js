import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * POST /api/v1/auth/verify-otp
 *
 * Called after registration to verify the email OTP the server sent.
 * Body: { identifier: email, code: "1234", purpose: "registration" }
 *
 * On success returns: { isEmailVerified: true }
 * After this the user can proceed to log in.
 */
const otpVerifyThunk = createAsyncThunk(
  "otp/verify",
  async ({ identifier, code, purpose = "registration" }, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/auth/verify-otp", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ identifier, code, purpose }),
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || "OTP verification failed.");
      }

      return data.data; // { isEmailVerified: true }
    } catch (error) {
      return rejectWithValue(error.message || "Network error.");
    }
  }
);

export { otpVerifyThunk };
