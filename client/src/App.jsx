import React, { useEffect, Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserDetails, getCartThunk } from "./store";

import NotFoundPage from "./pages/NotFoundPage";
import HomePage from "./pages/HomePage";
import MainLayout from "./components/MainLayout/MainLayout";
import DiningPage from "./pages/DiningPage";
import DeliveryPage from "./pages/DeliveryPage/DeliveryPage";
import NightLifePage from "./pages/NightLifePage";
import DeliveryRestaurantPage from "./pages/DeliveryRestaurant";
import SecondaryLayout from "./components/SecondaryLayout";
import CartPage from "./pages/CartPage/CartPage";
import BookmarkPage from "./pages/BookmarkPage/BookmarkPage";
import ProfilePage from "./pages/ProfilePage/ProfilePage";
import CheckoutPage from "./pages/CheckoutPage/CheckoutPage";
import ProtectedRoute from "./components/ProtectedRoute";

// Lazy-load the restaurant dashboard to keep the initial bundle light
const RestaurantDashboard = lazy(() =>
  import("./pages/RestaurantDashboard/RestaurantDashboard")
);

const App = () => {
  const dispatch = useDispatch();
  const { userId, isLoading } = useSelector((state) => state.user);

  // ── Persistent login: restore session from HttpOnly cookie on every page load ──
  useEffect(() => {
    dispatch(fetchUserDetails()).unwrap().then((user) => {
      if (user?.role === 'customer' || user?.role === 'admin') {
        dispatch(getCartThunk());
      }
    }).catch(() => {
      // Not logged in
    });
  }, [dispatch]);

  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="*" element={<NotFoundPage />} />
        <Route path="/" element={<HomePage />} />

        {/* ── Customer-facing routes ── */}
        <Route path="/explore" element={<MainLayout />}>
          <Route path="order" element={<SecondaryLayout />}>
            <Route path="delivery" element={<DeliveryPage />} />
            <Route path="dining" element={<DiningPage />} />
            <Route path="night-life" element={<NightLifePage />} />
          </Route>
          <Route path="/explore/:cafeId" element={<DeliveryRestaurantPage />} />
          <Route path="cart/:userId" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="bookmarks" element={<BookmarkPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* ── Restaurant dashboard (protected, restaurant role only) ── */}
        <Route
          path="/restaurant/dashboard/*"
          element={
            <ProtectedRoute requiredRole="restaurant" redirectTo="/">
              <RestaurantDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  );
};

export default App;
