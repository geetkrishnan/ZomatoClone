import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * GET /api/v1/user/get-bookmarks  (protected — Phase 9)
 *
 * Auth is carried by HttpOnly cookie automatically.
 * Note: GET requests cannot have a body; userId is sent as a query param.
 */
const getBookmarksThunk = createAsyncThunk(
  "get/bookmarks",
  async ({ userId }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/v1/user/get-bookmarks?userId=${userId}`, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok) {
        return data;
      } else {
        console.log("Failed to fetch bookmarked restaurants");
        return rejectWithValue(data.message || "Failed to fetch bookmarked restaurants.");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { getBookmarksThunk };
