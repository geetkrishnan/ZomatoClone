import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  overview: null,
  ordersTrend: [],
  revenueTrend: [],
  popularItems: [],
  recentCustomers: [],
  reviews: [],
  reviewsTotal: 0,
  orders: [],
  ordersTotal: 0,
  menuItems: [],
  categories: [],
  restaurant: null,
  isLoading: false,
  error: null,
};

const restaurantDashboardSlice = createSlice({
  name: "restaurantDashboard",
  initialState,
  reducers: {
    setLoading(state, action) {
      state.isLoading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
      state.isLoading = false;
    },
    setOverview(state, action) {
      state.overview = action.payload;
    },
    setOrdersTrend(state, action) {
      state.ordersTrend = action.payload;
    },
    setRevenueTrend(state, action) {
      state.revenueTrend = action.payload;
    },
    setPopularItems(state, action) {
      state.popularItems = action.payload;
    },
    setRecentCustomers(state, action) {
      state.recentCustomers = action.payload;
    },
    setReviews(state, action) {
      state.reviews = action.payload.reviews;
      state.reviewsTotal = action.payload.total;
    },
    setOrders(state, action) {
      state.orders = action.payload.orders;
      state.ordersTotal = action.payload.total;
    },
    updateOrderInList(state, action) {
      const idx = state.orders.findIndex((o) => o._id === action.payload._id);
      if (idx !== -1) state.orders[idx] = action.payload;
    },
    setMenuItems(state, action) {
      state.menuItems = action.payload;
    },
    addMenuItem(state, action) {
      state.menuItems.unshift(action.payload);
    },
    replaceMenuItem(state, action) {
      const idx = state.menuItems.findIndex((i) => i._id === action.payload._id);
      if (idx !== -1) state.menuItems[idx] = action.payload;
    },
    removeMenuItem(state, action) {
      state.menuItems = state.menuItems.filter((i) => i._id !== action.payload);
    },
    setCategories(state, action) {
      state.categories = action.payload;
    },
    addCategory(state, action) {
      state.categories.push(action.payload);
    },
    removeCategory(state, action) {
      state.categories = state.categories.filter((c) => c._id !== action.payload);
    },
    setRestaurant(state, action) {
      state.restaurant = action.payload;
    },
    clearDashboard() {
      return initialState;
    },
  },
});

export const {
  setLoading, setError,
  setOverview, setOrdersTrend, setRevenueTrend, setPopularItems,
  setRecentCustomers, setReviews,
  setOrders, updateOrderInList,
  setMenuItems, addMenuItem, replaceMenuItem, removeMenuItem,
  setCategories, addCategory, removeCategory,
  setRestaurant, clearDashboard,
} = restaurantDashboardSlice.actions;

export const restaurantDashboardReducer = restaurantDashboardSlice.reducer;
