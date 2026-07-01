import { createSlice } from "@reduxjs/toolkit";
import { fetchAllDelivery } from "../thunks/fetchAllDelivery";

const deliverySlice = createSlice({
  initialState: {
    allDeliveryRestaurants: [],
    isLoading: false,
    error: null,
    total: 0,
    page: 1,
    totalPages: 1,
    hasMore: true,
  },
  name: "delivery",
  reducers: {
    incrementPage(state) {
      if (state.page < state.totalPages) {
        state.page += 1;
      }
    },
    resetPage(state) {
      state.page = 1;
      state.allDeliveryRestaurants = [];
      state.hasMore = true;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllDelivery.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAllDelivery.fulfilled, (state, action) => {
        state.isLoading = false;
        const newRestaurants = action.payload?.restaurants || [];
        
        if (state.page === 1) {
          state.allDeliveryRestaurants = newRestaurants;
        } else {
          state.allDeliveryRestaurants = [...state.allDeliveryRestaurants, ...newRestaurants];
        }
        
        state.total = action.payload?.total || 0;
        state.page = action.payload?.page || 1;
        state.totalPages = action.payload?.totalPages || 1;
        state.hasMore = state.page < state.totalPages;
      })
      .addCase(fetchAllDelivery.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { incrementPage, resetPage } = deliverySlice.actions;
export const deliveryReducer = deliverySlice.reducer;
