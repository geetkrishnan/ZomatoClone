import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * PUT /api/v1/user/update-details  (protected — Phase 4)
 *
 * Auth is carried by HttpOnly cookie automatically.
 * Body: updatedDetails object
 */
const updateUserDetailsThunk = createAsyncThunk(
  "update/user-details",
  async ({ updatedDetails }, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/user/update-details", {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedDetails),
      });

      const data = await response.json();

      if (response.ok) {
        return data;
      } else {
        console.log("Failed to update user details");
        return rejectWithValue(data.message || "Failed to update user details.");
      }
    } catch (error) {
      return rejectWithValue(error.message || "Network error.");
    }
  }
);

export { updateUserDetailsThunk };
