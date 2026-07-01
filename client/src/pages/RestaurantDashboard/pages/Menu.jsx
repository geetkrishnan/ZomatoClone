import React, { useEffect, useState } from "react";
import { useToast } from "@chakra-ui/react";
import { MdAdd, MdEdit, MdDelete, MdRestaurantMenu } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { PageHeader, EmptyState, formatCurrency } from "../components.jsx";
import * as api from "../api.js";

const Menu = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toggleLoading, setToggleLoading] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const toast = useToast();
  const navigate = useNavigate();

  const loadItems = async () => {
    setLoading(true);
    try {
      const data = await api.fetchMenuItems();
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      toast({ title: e.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadItems(); }, []);

  const handleToggle = async (id) => {
    setToggleLoading(id);
    try {
      const res = await api.toggleMenuItem(id);
      setItems((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, isAvailable: res.isAvailable } : item
        )
      );
    } catch (e) {
      toast({ title: e.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setToggleLoading(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this menu item permanently?")) return;
    setDeleteLoading(id);
    try {
      await api.deleteMenuItem(id);
      setItems((prev) => prev.filter((i) => i._id !== id));
      toast({ title: "Item deleted", status: "success", duration: 2000, isClosable: true });
    } catch (e) {
      toast({ title: e.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setDeleteLoading(null);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="Menu Items"
        subtitle={`${items.length} items`}
        action={
          <button
            onClick={() => navigate("../add-food", { relative: "path" })}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-red-600 transition"
          >
            <MdAdd size={18} />
            Add Item
          </button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 h-32 animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl p-8">
          <EmptyState
            icon={MdRestaurantMenu}
            title="No menu items yet"
            description="Add your first menu item to get started."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div
              key={item._id}
              className={`bg-white rounded-2xl border p-4 shadow-sm transition hover:shadow-md ${
                !item.isAvailable ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-800 truncate">{item.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">
                    {item.categoryId?.name || "Uncategorized"}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-bold flex-shrink-0 ${
                    item.foodType === "veg"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {item.foodType === "veg" ? "🟢 VEG" : "🔴 NON-VEG"}
                </span>
              </div>

              {item.description && (
                <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                  {item.description}
                </p>
              )}

              <div className="flex items-center justify-between mt-auto">
                <span className="text-lg font-bold text-gray-800">
                  {formatCurrency(item.price)}
                </span>
                <div className="flex items-center gap-1">
                  {/* Toggle availability */}
                  <button
                    onClick={() => handleToggle(item._id)}
                    disabled={toggleLoading === item._id}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
                      item.isAvailable ? "bg-green-500" : "bg-gray-300"
                    }`}
                    title={item.isAvailable ? "Disable" : "Enable"}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                        item.isAvailable ? "translate-x-4" : "translate-x-1"
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    disabled={deleteLoading === item._id}
                    className="p-1.5 text-gray-400 hover:text-red-500 transition"
                    title="Delete"
                  >
                    <MdDelete size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Menu;
