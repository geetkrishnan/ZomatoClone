import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * GET /api/v1/auth/me/restaurant  (protected — restaurant role only)
 *
 * Fetches the restaurant profile owned by the currently logged-in
 * restaurant user. Auth carried by HttpOnly cookie.
 *
 * Returns a full Restaurant document.
 */
const fetchRestaurantProfile = createAsyncThunk(
  "fetch/restaurantProfile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/auth/me/restaurant", {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || "Failed to fetch restaurant profile.");
      }

      return data.data; // Restaurant document
    } catch (error) {
      return rejectWithValue(error.message || "Network error.");
    }
  }
);

export { fetchRestaurantProfile };
