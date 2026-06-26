import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * GET /api/v1/food  (public — Phase 5)
 *
 * Fetches all food/menu items.
 * Added credentials:include in case the server later requires auth.
 */
const fetchAllFoods = createAsyncThunk(
  "fetchAll/foods",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/food", {
        credentials: "include",
      });
      const data = await response.json();

      if (response.ok) {
        return data.foods;
      } else {
        return rejectWithValue(data.message || "Failed to fetch foods.");
      }
    } catch (error) {
      return rejectWithValue(error.message || "Network error.");
    }
  }
);

export { fetchAllFoods };
