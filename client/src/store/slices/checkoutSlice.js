import { createSlice } from "@reduxjs/toolkit";
import {
  fetchAddressesThunk,
  addAddressThunk,
  editAddressThunk,
  deleteAddressThunk,
  validateCouponThunk,
  getCheckoutSummaryThunk
} from "../thunks/checkoutThunks";

const initialState = {
  addresses: [],
  selectedAddressId: null,
  appliedCoupon: null,
  summary: {
    items: [],
    subtotal: 0,
    deliveryFee: 0,
    taxes: 0,
    couponDiscount: 0,
    grandTotal: 0,
    estimatedDeliveryTime: 30
  },
  isLoading: false,
  error: null,
};

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    removeCoupon(state) {
      state.appliedCoupon = null;
      state.summary.couponDiscount = 0;
      // We will re-fetch the summary without a coupon in the component
    },
    setSelectedAddress(state, action) {
      state.selectedAddressId = action.payload;
    },
    clearCheckout(state) {
      return initialState;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchAddressesThunk.fulfilled, (state, action) => {
      state.addresses = action.payload;
      // Auto-select default address if none selected
      if (!state.selectedAddressId && action.payload.length > 0) {
        const defaultAddr = action.payload.find(a => a.isDefault);
        if (defaultAddr) {
          state.selectedAddressId = defaultAddr._id;
        } else {
          state.selectedAddressId = action.payload[0]._id;
        }
      }
    });

    builder.addCase(addAddressThunk.fulfilled, (state, action) => {
      const newAddress = action.payload;
      if (newAddress.isDefault) {
        state.addresses.forEach(a => a.isDefault = false);
      }
      state.addresses.unshift(newAddress);
      if (newAddress.isDefault || state.addresses.length === 1) {
        state.selectedAddressId = newAddress._id;
      }
    });

    builder.addCase(editAddressThunk.fulfilled, (state, action) => {
      const updatedAddress = action.payload;
      if (updatedAddress.isDefault) {
        state.addresses.forEach(a => a.isDefault = false);
      }
      const index = state.addresses.findIndex(a => a._id === updatedAddress._id);
      if (index !== -1) {
        state.addresses[index] = updatedAddress;
      }
    });

    builder.addCase(deleteAddressThunk.fulfilled, (state, action) => {
      const deletedId = action.payload;
      state.addresses = state.addresses.filter(a => a._id !== deletedId);
      if (state.selectedAddressId === deletedId) {
        state.selectedAddressId = state.addresses.length > 0 ? state.addresses[0]._id : null;
      }
    });

    builder.addCase(validateCouponThunk.fulfilled, (state, action) => {
      state.appliedCoupon = action.payload.couponCode;
    });

    builder.addCase(getCheckoutSummaryThunk.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(getCheckoutSummaryThunk.fulfilled, (state, action) => {
      state.isLoading = false;
      state.summary = action.payload;
    });
    builder.addCase(getCheckoutSummaryThunk.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    });
  }
});

export const { removeCoupon, setSelectedAddress, clearCheckout } = checkoutSlice.actions;
export const checkoutReducer = checkoutSlice.reducer;
