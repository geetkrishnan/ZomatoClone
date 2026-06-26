import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * POST /api/v1/user/clear-cart/:userId  (protected — Phase 6)
 *
 * Auth is carried by HttpOnly cookie automatically.
 */
const clearCartThunk = createAsyncThunk(
  "clear/cart",
  async ({ userId }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/v1/user/clear-cart/${userId}`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok) {
        return data;
      } else {
        console.error("Failed to clear cart details");
        return rejectWithValue(data.message || "Failed to clear cart.");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { clearCartThunk };
