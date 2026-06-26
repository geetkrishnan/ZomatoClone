import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * POST /api/v1/user/add-to-cart  (protected — Phase 6)
 *
 * Auth is carried by HttpOnly cookie automatically.
 * Body: { userId, foodId, quantity }
 */
const addToCartThunk = createAsyncThunk(
  "addTo/cart",
  async ({ userId, foodId, quantity }, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/user/add-to-cart", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, foodId, quantity }),
      });

      const data = await response.json();

      if (response.ok) {
        return data;
      } else {
        console.error("Failed to add food to cart");
        return rejectWithValue(data.message || "Failed to add food to cart.");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { addToCartThunk };
