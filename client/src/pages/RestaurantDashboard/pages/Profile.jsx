import React, { useEffect, useState } from "react";
import { useToast } from "@chakra-ui/react";
import { useSelector } from "react-redux";
import { PageHeader } from "../components.jsx";
import * as api from "../api.js";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const DAY_LABELS = {
  mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday",
  fri: "Friday", sat: "Saturday", sun: "Sunday",
};

const Profile = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const { restaurantId } = useSelector((state) => state.user);

  useEffect(() => {
    api
      .fetchMyRestaurant()
      .then((data) => {
        setRestaurant(data);
      })
      .catch((e) =>
        toast({ title: e.message, status: "error", duration: 3000, isClosable: true })
      )
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setRestaurant((r) => ({ ...r, [name]: type === "checkbox" ? checked : value }));
  };

  const handleAddressChange = (e) => {
    setRestaurant((r) => ({
      ...r,
      address: { ...r.address, [e.target.name]: e.target.value },
    }));
  };

  const handleHoursChange = (day, field, value) => {
    setRestaurant((r) => {
      const hours = [...(r.businessHours || [])];
      const idx = hours.findIndex((h) => h.day === day);
      if (idx !== -1) {
        hours[idx] = { ...hours[idx], [field]: value };
      } else {
        hours.push({ day, open: "09:00", close: "22:00", isClosed: false, [field]: value });
      }
      return { ...r, businessHours: hours };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!restaurant?._id) return;
    setSaving(true);
    try {
      const updated = await api.updateMyRestaurant(restaurant._id, {
        name: restaurant.name,
        description: restaurant.description,
        cuisineTypes: restaurant.cuisineTypes,
        minOrderAmount: Number(restaurant.minOrderAmount),
        avgPreparationTimeMinutes: Number(restaurant.avgPreparationTimeMinutes),
        deliveryRadiusKm: Number(restaurant.deliveryRadiusKm),
        isOpen: restaurant.isOpen,
        businessHours: restaurant.businessHours,
        address: restaurant.address,
      });
      setRestaurant(updated);
      toast({ title: "Profile saved", status: "success", duration: 3000, isClosable: true });
    } catch (e) {
      toast({ title: e.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 max-w-3xl mx-auto space-y-5">
        <div className="h-8 bg-gray-200 rounded-xl w-48 animate-pulse" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!restaurant) return null;

  const getHour = (day) => (restaurant.businessHours || []).find((h) => h.day === day);

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <PageHeader title="Restaurant Profile" subtitle="Manage your restaurant information" />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
            Basic Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Restaurant Name
              </label>
              <input
                name="name"
                value={restaurant.name || ""}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cuisine Types (comma-separated)
              </label>
              <input
                name="cuisineTypes"
                value={(restaurant.cuisineTypes || []).join(", ")}
                onChange={(e) =>
                  setRestaurant((r) => ({
                    ...r,
                    cuisineTypes: e.target.value.split(",").map((c) => c.trim()).filter(Boolean),
                  }))
                }
                placeholder="Indian, Chinese, Italian"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={restaurant.description || ""}
              onChange={handleChange}
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition resize-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Min Order (₹)
              </label>
              <input
                name="minOrderAmount"
                type="number"
                value={restaurant.minOrderAmount || 0}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prep Time (min)
              </label>
              <input
                name="avgPreparationTimeMinutes"
                type="number"
                value={restaurant.avgPreparationTimeMinutes || 25}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Radius (km)
              </label>
              <input
                name="deliveryRadiusKm"
                type="number"
                value={restaurant.deliveryRadiusKm || 7}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="isOpen"
              checked={restaurant.isOpen || false}
              onChange={handleChange}
              className="w-4 h-4 accent-primary"
            />
            <span className="text-sm font-medium text-gray-700">
              Currently Open for Orders
            </span>
          </label>
        </div>

        {/* Address */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
            Address
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {["street", "city", "state", "pincode"].map((f) => (
              <div key={f}>
                <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">
                  {f}
                </label>
                <input
                  name={f}
                  value={restaurant.address?.[f] || ""}
                  onChange={handleAddressChange}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Business Hours */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
            Business Hours
          </h2>
          <div className="space-y-2">
            {DAYS.map((day) => {
              const h = getHour(day) || { day, open: "09:00", close: "22:00", isClosed: false };
              return (
                <div key={day} className="flex items-center gap-4">
                  <span className="w-24 text-sm font-medium text-gray-700">
                    {DAY_LABELS[day]}
                  </span>
                  <input
                    type="time"
                    value={h.open}
                    onChange={(e) => handleHoursChange(day, "open", e.target.value)}
                    disabled={h.isClosed}
                    className="border border-gray-200 rounded-lg px-2 py-1 text-sm disabled:opacity-40"
                  />
                  <span className="text-gray-400 text-xs">to</span>
                  <input
                    type="time"
                    value={h.close}
                    onChange={(e) => handleHoursChange(day, "close", e.target.value)}
                    disabled={h.isClosed}
                    className="border border-gray-200 rounded-lg px-2 py-1 text-sm disabled:opacity-40"
                  />
                  <label className="flex items-center gap-1 text-xs text-gray-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={h.isClosed}
                      onChange={(e) => handleHoursChange(day, "isClosed", e.target.checked)}
                      className="accent-primary"
                    />
                    Closed
                  </label>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-primary text-white py-3 rounded-xl font-semibold text-sm hover:bg-red-600 transition disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </form>
    </div>
  );
};

export default Profile;
