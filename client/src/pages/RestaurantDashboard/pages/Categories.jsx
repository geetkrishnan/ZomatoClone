import React, { useEffect, useState } from "react";
import { useToast } from "@chakra-ui/react";
import { MdAdd, MdDelete, MdCategory } from "react-icons/md";
import { PageHeader, EmptyState } from "../components.jsx";
import * as api from "../api.js";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [addLoading, setAddLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const toast = useToast();

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await api.fetchCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (e) {
      toast({ title: e.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCategories(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setAddLoading(true);
    try {
      const cat = await api.createCategory({ name: newName.trim() });
      setCategories((prev) => [...prev, cat]);
      setNewName("");
      toast({ title: "Category created", status: "success", duration: 2000, isClosable: true });
    } catch (e) {
      toast({ title: e.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setAddLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category? Items in this category will be unaffected.")) return;
    setDeleteLoading(id);
    try {
      await api.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c._id !== id));
      toast({ title: "Category deleted", status: "info", duration: 2000, isClosable: true });
    } catch (e) {
      toast({ title: e.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setDeleteLoading(null);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <PageHeader title="Categories" subtitle="Organise your menu into categories" />

      {/* Add form */}
      <form onSubmit={handleAdd} className="flex gap-3 mb-6">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name…"
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition"
        />
        <button
          type="submit"
          disabled={addLoading || !newName.trim()}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-red-600 transition disabled:opacity-50"
        >
          <MdAdd size={16} />
          {addLoading ? "Adding…" : "Add"}
        </button>
      </form>

      {/* Category list */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <EmptyState
            icon={MdCategory}
            title="No categories yet"
            description="Add your first category to organise your menu."
          />
        ) : (
          <ul className="divide-y divide-gray-50">
            {categories.map((cat) => (
              <li
                key={cat._id}
                className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition"
              >
                <span className="text-sm font-medium text-gray-800">{cat.name}</span>
                <button
                  onClick={() => handleDelete(cat._id)}
                  disabled={deleteLoading === cat._id}
                  className="p-1.5 text-gray-400 hover:text-red-500 transition disabled:opacity-40"
                  title="Delete category"
                >
                  <MdDelete size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Categories;
