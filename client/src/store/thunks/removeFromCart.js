import { createAsyncThunk } from "@reduxjs/toolkit";

const removeFromCart = createAsyncThunk(
  "cart/remove",
  async ({ foodId }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/v1/cart/items/${foodId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok) {
        return data.data; // Updated cart
      } else {
        return rejectWithValue(data.message || "Failed to remove item");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { removeFromCart };
