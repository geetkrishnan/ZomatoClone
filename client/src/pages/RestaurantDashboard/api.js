/**
 * Dashboard API helpers
 * All endpoints use HttpOnly cookies (credentials: "include").
 */

const API = "/api/v1";

async function apiFetch(url, options = {}) {
  const response = await fetch(`${API}${url}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "API request failed.");
  }
  return data.data;
}

// ── Analytics ──────────────────────────────────────────────────────────────────

export const fetchOverview = () => apiFetch("/analytics/overview");
export const fetchOrdersTrend = (days = 30) => apiFetch(`/analytics/orders-trend?days=${days}`);
export const fetchRevenueTrend = (days = 30) => apiFetch(`/analytics/revenue-trend?days=${days}`);
export const fetchPopularItems = (limit = 5) => apiFetch(`/analytics/popular-items?limit=${limit}`);
export const fetchRecentCustomers = (limit = 10) => apiFetch(`/analytics/recent-customers?limit=${limit}`);
export const fetchReviews = (page = 1, limit = 10) =>
  apiFetch(`/analytics/reviews?page=${page}&limit=${limit}`);

// ── Orders ────────────────────────────────────────────────────────────────────

export const fetchOrders = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiFetch(`/orders?${qs}`);
};

export const patchOrderStatus = (orderId, status, note = "") =>
  apiFetch(`/orders/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, note }),
  });

// ── Menu ──────────────────────────────────────────────────────────────────────

export const fetchMenuItems = () => apiFetch("/menu");
export const fetchCategories = () => apiFetch("/menu/categories");

export const createMenuItem = (data) =>
  apiFetch("/menu", { method: "POST", body: JSON.stringify(data) });

export const updateMenuItem = (id, data) =>
  apiFetch(`/menu/${id}`, { method: "PATCH", body: JSON.stringify(data) });

export const deleteMenuItem = (id) =>
  apiFetch(`/menu/${id}`, { method: "DELETE" });

export const toggleMenuItem = (id) =>
  apiFetch(`/menu/${id}/toggle`, { method: "PATCH" });

export const createCategory = (data) =>
  apiFetch("/menu/categories", { method: "POST", body: JSON.stringify(data) });

export const deleteCategory = (id) =>
  apiFetch(`/menu/categories/${id}`, { method: "DELETE" });

// ── Restaurant Profile ─────────────────────────────────────────────────────────

export const fetchMyRestaurant = () => apiFetch("/restaurants/my/profile");

export const updateMyRestaurant = (restaurantId, data) =>
  apiFetch(`/restaurants/${restaurantId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
