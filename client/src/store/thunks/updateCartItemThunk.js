import { createAsyncThunk } from "@reduxjs/toolkit";

const updateCartItemThunk = createAsyncThunk(
  "cart/update",
  async ({ foodId, quantity }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/v1/cart/items/${foodId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      const data = await response.json();
      if (response.ok) {
        return data.data; // Updated cart
      } else {
        return rejectWithValue(data.message || "Failed to update cart item");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { updateCartItemThunk };
