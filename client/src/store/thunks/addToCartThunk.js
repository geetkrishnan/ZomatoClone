import { createAsyncThunk } from "@reduxjs/toolkit";

const addToCartThunk = createAsyncThunk(
  "cart/add",
  async ({ foodId, quantity }, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/cart/items", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ foodId, quantity }),
      });
      const data = await response.json();
      if (response.ok) {
        return data.data; // Updated cart
      } else {
        return rejectWithValue(data.message || "Failed to add to cart");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { addToCartThunk };
