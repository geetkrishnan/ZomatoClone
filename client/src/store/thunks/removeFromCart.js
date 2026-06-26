import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * DELETE /api/v1/user/remove-from-cart  (protected — Phase 6)
 *
 * Auth is carried by HttpOnly cookie automatically.
 * Body: { userId, foodId, quantity }
 */
const removeFromCart = createAsyncThunk(
  "remove/cart",
  async ({ userId, foodId, quantity }, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/user/remove-from-cart", {
        method: "DELETE",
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
        console.error("Failed to remove item from the cart.");
        return rejectWithValue(data.message || "Failed to remove item from the cart.");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { removeFromCart };
