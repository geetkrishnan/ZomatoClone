import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * GET /api/v1/user/get-cart/:userId  (protected — Phase 6)
 *
 * Auth is carried by HttpOnly cookie automatically.
 */
const getCartThunk = createAsyncThunk(
  "get/cart",
  async ({ userId }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/v1/user/get-cart/${userId}`, {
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
        console.error("Failed to get cart details");
        return rejectWithValue(data.message || "Failed to get cart details.");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { getCartThunk };
