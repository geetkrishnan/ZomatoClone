import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * GET /api/v1/auth/me  (protected)
 *
 * Fetches the currently authenticated user's profile.
 * Authentication is carried by the HttpOnly accessToken cookie
 * automatically — no Authorization header needed.
 *
 * Returns the safe user object: { _id, name, email, phone, role, avatar, ... }
 */
const fetchUserDetails = createAsyncThunk(
  "fetch/userDetails",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/auth/me", {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || "Failed to fetch user details.");
      }

      // data.data = safe user object
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message || "Network error.");
    }
  }
);

export { fetchUserDetails };
