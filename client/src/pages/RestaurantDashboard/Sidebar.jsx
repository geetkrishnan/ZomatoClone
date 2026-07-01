import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useToast } from "@chakra-ui/react";
import { clearUserDetails, logoutThunk } from "../../store";
import {
  MdDashboard,
  MdRestaurantMenu,
  MdShoppingBag,
  MdAddCircleOutline,
  MdCategory,
  MdPeople,
  MdStar,
  MdBarChart,
  MdAccountCircle,
  MdSettings,
  MdLogout,
  MdChevronLeft,
  MdChevronRight,
} from "react-icons/md";

const navItems = [
  { to: "", label: "Dashboard", icon: MdDashboard, end: true },
  { to: "orders", label: "Orders", icon: MdShoppingBag },
  { to: "menu", label: "Menu", icon: MdRestaurantMenu },
  { to: "add-food", label: "Add Food", icon: MdAddCircleOutline },
  { to: "categories", label: "Categories", icon: MdCategory },
  { to: "customers", label: "Customers", icon: MdPeople },
  { to: "reviews", label: "Reviews", icon: MdStar },
  { to: "analytics", label: "Analytics", icon: MdBarChart },
  { to: "profile", label: "Profile", icon: MdAccountCircle },
  { to: "settings", label: "Settings", icon: MdSettings },
];

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogout = async () => {
    try {
      await dispatch(logoutThunk()).unwrap();
    } catch (_) {}
    dispatch(clearUserDetails());
    toast({ title: "Logged out", status: "success", duration: 3000, isClosable: true });
    navigate("/");
  };

  return (
    <aside
      className={`${
        collapsed ? "w-16" : "w-60"
      } h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white flex flex-col transition-all duration-300 ease-in-out flex-shrink-0 shadow-2xl`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-gray-700">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm">
              Z
            </div>
            <span className="font-bold text-white text-sm tracking-wide">
              Partner Hub
            </span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-lg hover:bg-gray-700 transition text-gray-400 hover:text-white ml-auto"
        >
          {collapsed ? <MdChevronRight size={20} /> : <MdChevronLeft size={20} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-2">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group ${
                isActive
                  ? "bg-primary text-white shadow-lg shadow-red-500/20"
                  : "text-gray-400 hover:bg-gray-700 hover:text-white"
              }`
            }
          >
            <Icon
              size={20}
              className="flex-shrink-0 transition-transform group-hover:scale-110"
            />
            {!collapsed && (
              <span className="text-sm font-medium truncate">{label}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-2 pb-4 border-t border-gray-700 pt-4">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition"
        >
          <MdLogout size={20} className="flex-shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
