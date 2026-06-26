import { createSlice } from "@reduxjs/toolkit";
import { signupThunk } from "../thunks/signupThunk";
import { fetchUserDetails } from "../thunks/fetchUserDetails";
import { loginThunk } from "../thunks/loginThunk";
import { addToCartThunk } from "../thunks/addToCartThunk";
import { getCartThunk } from "../thunks/getCartThunk";
import { removeFromCart } from "../thunks/removeFromCart";
import { addToBookmarksThunk } from "../thunks/addToBookmarksThunk";
import { getBookmarksThunk } from "../thunks/getBookmarksThunk";
import { removeFromBookmarksThunk } from "../thunks/removeFromBookmarksThunk";
import { updateUserDetailsThunk } from "../thunks/updateUserDetailsThunk";
import { clearCartThunk } from "../thunks/clearCartThunk";
import { fetchRestaurantProfile } from "../thunks/fetchRestaurantProfile";

const userSlice = createSlice({
  name: "user",
  initialState: {
    userId: "",
    name: "",
    email: "",
    phone: "",
    role: "",       // "customer" | "restaurant" | "delivery" | "admin"
    restaurantId: "", // populated for restaurant owners after fetchRestaurantProfile
    imageUrl: "",
    description: "",
    cart: [],
    bookmarks: [],
    message: "",
    isEmailVerified: false,
    isLoading: false,
  },
  reducers: {
    clearUserDetails() {
      return {
        userId: "",
        name: "",
        email: "",
        phone: "",
        role: "",
        restaurantId: "",
        imageUrl: "",
        description: "",
        cart: [],
        bookmarks: [],
        message: "",
        isEmailVerified: false,
        isLoading: false,
      };
    },
  },
  extraReducers: (builder) => {
    // -----------------------------------------------------------------------
    // Registration — server returns { userId, email, role }
    // We only store the pending email so the OTP step knows who to verify.
    // -----------------------------------------------------------------------
    builder.addCase(signupThunk.fulfilled, (state, action) => {
      if (action.payload) {
        const { email, role } = action.payload;
        return { ...state, email, role };
      }
    });

    // -----------------------------------------------------------------------
    // Login — server returns the full safe user object
    // { _id, name, email, phone, role, avatar, isEmailVerified, ... }
    // -----------------------------------------------------------------------
    builder.addCase(loginThunk.fulfilled, (state, action) => {
      if (!action.payload) return state;
      const {
        _id,
        name,
        email,
        phone,
        role,
        avatar,
        isEmailVerified,
        message,
      } = action.payload;
      return {
        ...state,
        userId: _id ?? "",
        name: name ?? "",
        email: email ?? "",
        phone: phone ?? "",
        role: role ?? "",
        imageUrl: avatar?.url ?? "",
        isEmailVerified: isEmailVerified ?? false,
        message: message ?? "",
      };
    });

    builder.addCase(loginThunk.rejected, (state, action) => {
      state.message = action.payload || "Login failed.";
    });

    // -----------------------------------------------------------------------
    // Fetch current user (GET /auth/me) — same shape as login user object
    // -----------------------------------------------------------------------
    builder.addCase(fetchUserDetails.fulfilled, (state, action) => {
      if (!action.payload) return state;
      const {
        _id,
        name,
        email,
        phone,
        role,
        avatar,
        isEmailVerified,
      } = action.payload;
      return {
        ...state,
        userId: _id ?? "",
        name: name ?? "",
        email: email ?? "",
        phone: phone ?? "",
        role: role ?? "",
        imageUrl: avatar?.url ?? "",
        isEmailVerified: isEmailVerified ?? false,
      };
    });

    // -----------------------------------------------------------------------
    // Update user details
    // -----------------------------------------------------------------------
    builder.addCase(updateUserDetailsThunk.fulfilled, (state, action) => {
      if (action.payload?.user) {
        return { ...state, ...action.payload.user };
      }
    });

    // -----------------------------------------------------------------------
    // Cart
    // -----------------------------------------------------------------------
    builder.addCase(addToCartThunk.fulfilled, (state, action) => {
      if (action.payload) state.cart = action.payload;
    });

    builder.addCase(getCartThunk.fulfilled, (state, action) => {
      return { ...state, cart: action.payload ?? [] };
    });

    builder.addCase(removeFromCart.fulfilled, (state, action) => {
      if (action.payload) state.cart = [...action.payload];
    });

    builder.addCase(clearCartThunk.fulfilled, (state, action) => {
      if (action.payload?.message === "Cart cleared successfully") {
        state.cart = [];
      }
    });

    // -----------------------------------------------------------------------
    // Bookmarks
    // -----------------------------------------------------------------------
    builder.addCase(addToBookmarksThunk.fulfilled, (state, action) => {
      if (action.payload) state.bookmarks = action.payload;
    });

    builder.addCase(getBookmarksThunk.fulfilled, (state, action) => {
      if (action.payload) state.bookmarks = action.payload;
    });

    builder.addCase(removeFromBookmarksThunk.fulfilled, (state, action) => {
      if (action.payload) state.bookmarks = action.payload;
    });

    // -----------------------------------------------------------------------
    // Restaurant profile (restaurant role only)
    // -----------------------------------------------------------------------
    builder.addCase(fetchRestaurantProfile.fulfilled, (state, action) => {
      if (action.payload?._id) {
        state.restaurantId = action.payload._id;
      }
    });
  },
});

export const { clearUserDetails } = userSlice.actions;
export const userReducer = userSlice.reducer;
