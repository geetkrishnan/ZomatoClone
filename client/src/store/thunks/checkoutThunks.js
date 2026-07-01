import { createAsyncThunk } from "@reduxjs/toolkit";

export const fetchAddressesThunk = createAsyncThunk(
  "checkout/fetchAddresses",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/address", {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok) return data.data;
      return rejectWithValue(data.message);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const addAddressThunk = createAsyncThunk(
  "checkout/addAddress",
  async (addressData, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/address", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addressData),
      });
      const data = await response.json();
      if (response.ok) return data.data;
      const errorMsg = data.errors && data.errors.length > 0
        ? data.errors.join(", ")
        : (data.message || "Failed to add address");
      return rejectWithValue(errorMsg);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const editAddressThunk = createAsyncThunk(
  "checkout/editAddress",
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/v1/address/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await response.json();
      if (response.ok) return data.data;
      const errorMsg = data.errors && data.errors.length > 0
        ? data.errors.join(", ")
        : (data.message || "Failed to edit address");
      return rejectWithValue(errorMsg);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteAddressThunk = createAsyncThunk(
  "checkout/deleteAddress",
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/v1/address/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok) return id; // Return the deleted id
      return rejectWithValue(data.message);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const validateCouponThunk = createAsyncThunk(
  "checkout/validateCoupon",
  async (code, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/v1/coupons/validate", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await response.json();
      if (response.ok) return data.data; // { discount, couponCode }
      return rejectWithValue(data.message);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const getCheckoutSummaryThunk = createAsyncThunk(
  "checkout/getSummary",
  async (couponCode, { rejectWithValue }) => {
    try {
      const url = couponCode 
        ? `/api/v1/checkout?couponCode=${encodeURIComponent(couponCode)}`
        : `/api/v1/checkout`;
        
      const response = await fetch(url, {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok) return data.data;
      return rejectWithValue(data.message);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);
