import { createAsyncThunk } from "@reduxjs/toolkit";

/**
 * POST /api/v1/auth/logout  (protected)
 *
 * Revokes the current session's refresh token on the server and
 * instructs it to clear the HttpOnly accessToken + refreshToken cookies.
 *
 * After this resolves, dispatch clearUserDetails() to wipe Redux state.
 */
const logoutThunk = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/auth/logout", {
        method: "POST",
        credentials: "include", // send the HttpOnly cookies so the server can revoke them
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || "Logout failed.");
      }

      return data.data; // null — success
    } catch (error) {
      // Even on network error we want the UI to clear local state
      return rejectWithValue(error.message || "Network error.");
    }
  }
);

export { logoutThunk };
