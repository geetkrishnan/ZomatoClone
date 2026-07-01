import { createAsyncThunk } from "@reduxjs/toolkit";

const getCartThunk = createAsyncThunk(
  "cart/get",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/cart", {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok) {
        return data.data; // The formatted cart is in data.data
      } else {
        return rejectWithValue(data.message || "Failed to get cart");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { getCartThunk };
