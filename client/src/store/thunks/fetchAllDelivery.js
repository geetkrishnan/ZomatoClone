import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * GET /api/v1/restaurants
 * Fetches all delivery restaurants with filters.
 */
const fetchAllDelivery = createAsyncThunk(
  "delivery/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const url = queryParams ? `/api/v1/restaurants?${queryParams}` : "/api/v1/restaurants";
      const response = await fetch(url, {
        credentials: "include",
      });
      const data = await response.json();

      if (response.ok) {
        // Return exactly what the API returns (restaurants array + metadata)
        return data.data; // data.data contains { restaurants, total, page, limit, totalPages }
      } else {
        return rejectWithValue(data.message || "Failed to fetch restaurants.");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { fetchAllDelivery };
