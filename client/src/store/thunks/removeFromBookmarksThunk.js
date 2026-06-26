import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * DELETE /api/v1/user/remove-from-bookmarks  (protected — Phase 9)
 *
 * Auth is carried by HttpOnly cookie automatically.
 * Body: { userId, restaurantId }
 */
const removeFromBookmarksThunk = createAsyncThunk(
  "remove/bookmark",
  async ({ userId, restaurantId }, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/user/remove-from-bookmarks", {
        method: "DELETE",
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
        console.log("Failed to remove the bookmark");
        return rejectWithValue(data.message || "Failed to remove the bookmark.");
      }
    } catch (error) {
      return rejectWithValue(error.message || "Network error.");
    }
  }
);

export { removeFromBookmarksThunk };
