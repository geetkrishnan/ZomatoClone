import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * POST /api/v1/auth/login
 *
 * New server accepts: { identifier, password }
 * where identifier is an email address or phone number.
 *
 * On success the server sets HttpOnly accessToken + refreshToken cookies
 * and returns: { user: <safeObject>, accessToken }
 *
 * We no longer store any token in localStorage — the browser handles
 * the HttpOnly cookies automatically on every subsequent request.
 */
const loginThunk = createAsyncThunk(
  "login/user",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        credentials: "include", // send & receive HttpOnly cookies
        headers: {
          "Content-Type": "application/json",
        },
        // The new server calls the field "identifier" (email or phone)
        body: JSON.stringify({ identifier: email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.errors && data.errors.length > 0
          ? data.errors.join(", ")
          : (data.message || "Login failed.");
        return rejectWithValue(errorMsg);
      }

      // data.data = { user: { _id, name, email, role, ... }, accessToken }
      return data.data.user;
    } catch (error) {
      return rejectWithValue(error.message || "Network error.");
    }
  }
);

export { loginThunk };
