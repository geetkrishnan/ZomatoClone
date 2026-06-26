import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * POST /api/v1/user/add-to-bookmarks  (protected — Phase 9)
 *
 * Auth is carried by HttpOnly cookie automatically.
 * Body: { userId, restaurantId }
 */
const addToBookmarksThunk = createAsyncThunk(
  "add/bookmarks",
  async ({ userId, restaurantId }, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/user/add-to-bookmarks", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, restaurantId }),
      });

      const data = await response.json();

      if (response.ok) {
        return data;
      } else {
        console.log("Failed to add to bookmarks");
        return rejectWithValue(data.message || "Failed to add to bookmarks.");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { addToBookmarksThunk };
