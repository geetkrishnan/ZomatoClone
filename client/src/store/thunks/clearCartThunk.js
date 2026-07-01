import { createAsyncThunk } from "@reduxjs/toolkit";

const clearCartThunk = createAsyncThunk(
  "cart/clear",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/cart/clear", {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok) {
        return data.data; // Updated (empty) cart
      } else {
        return rejectWithValue(data.message || "Failed to clear cart");
      }
    } catch (err) {
      return rejectWithValue(err.message || "Network error.");
    }
  }
);

export { clearCartThunk };
