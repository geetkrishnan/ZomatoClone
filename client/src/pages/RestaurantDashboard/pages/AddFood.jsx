import React, { useEffect, useState } from "react";
import { useToast } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { MdArrowBack } from "react-icons/md";
import { PageHeader } from "../components.jsx";
import * as api from "../api.js";

const FOOD_TYPES = [
  { value: "veg", label: "🟢 Vegetarian" },
  { value: "non-veg", label: "🔴 Non-Vegetarian" },
];

const AddFood = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [catLoading, setCatLoading] = useState(true);
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    foodType: "veg",
    categoryId: "",
    isAvailable: true,
    tags: "",
  });

  useEffect(() => {
    api
      .fetchCategories()
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch((e) =>
        toast({ title: e.message, status: "error", duration: 3000, isClosable: true })
      )
      .finally(() => setCatLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.categoryId) {
      toast({
        title: "Name, price and category are required",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    setLoading(true);
    try {
      await api.createMenuItem({
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        foodType: form.foodType,
        categoryId: form.categoryId,
        isAvailable: form.isAvailable,
        tags: form.tags
          ? form.tags.split(",").map((t) => t.trim()).filter(Boolean)
          : [],
      });
      toast({ title: "Menu item added!", status: "success", duration: 3000, isClosable: true });
      navigate("../menu", { relative: "path" });
    } catch (e) {
      toast({ title: e.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <PageHeader
        title="Add Menu Item"
        subtitle="Fill in the details below"
        action={
          <button
            onClick={() => navigate("../menu", { relative: "path" })}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 transition"
          >
            <MdArrowBack size={16} />
            Back to Menu
          </button>
        }
      />

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5"
      >
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Item Name *
          </label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Paneer Butter Masala"
            required
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            placeholder="Describe the dish…"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition resize-none"
          />
        </div>

        {/* Price + Category */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Price (₹) *
            </label>
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              placeholder="299"
              required
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category *
            </label>
            <select
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              required
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition bg-white"
            >
              <option value="">
                {catLoading ? "Loading…" : "Select category"}
              </option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Food Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Food Type *
          </label>
          <div className="flex gap-3">
            {FOOD_TYPES.map(({ value, label }) => (
              <label key={value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="foodType"
                  value={value}
                  checked={form.foodType === value}
                  onChange={handleChange}
                  className="accent-primary"
                />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tags (comma-separated)
          </label>
          <input
            name="tags"
            value={form.tags}
            onChange={handleChange}
            placeholder="bestseller, spicy, must-try"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition"
          />
        </div>

        {/* Availability */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            name="isAvailable"
            checked={form.isAvailable}
            onChange={handleChange}
            className="w-4 h-4 accent-primary"
          />
          <span className="text-sm text-gray-700">Available immediately</span>
        </label>

        <button
          type="submit"
          disabled={loading || catLoading}
          className="w-full bg-primary text-white py-3 rounded-xl font-semibold text-sm hover:bg-red-600 transition disabled:opacity-50"
        >
          {loading ? "Adding…" : "Add Menu Item"}
        </button>
      </form>
    </div>
  );
};

export default AddFood;
