import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * GET /api/v1/delivery  (public — Phase 8)
 *
 * Fetches all delivery restaurants.
 * Added credentials:include in case the server later requires auth.
 */
const fetchAllDelivery = createAsyncThunk(
  "delivery/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/delivery", {
        credentials: "include",
      });
      const data = await response.json();

      if (response.ok) {
        return data.deliveryRestaurants;
      } else {
        return rejectWithValue(data.message || "Failed to fetch restaurants.");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { fetchAllDelivery };
