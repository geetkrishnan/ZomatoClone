import React from "react";

/**
 * Reusable stat card for the dashboard overview.
 */
export const StatCard = ({ title, value, subtitle, icon: Icon, color = "red", trend }) => {
  const colorMap = {
    red: "bg-red-50 text-red-500",
    green: "bg-green-50 text-green-500",
    blue: "bg-blue-50 text-blue-500",
    orange: "bg-orange-50 text-orange-500",
    purple: "bg-purple-50 text-purple-500",
    yellow: "bg-yellow-50 text-yellow-500",
    teal: "bg-teal-50 text-teal-500",
    pink: "bg-pink-50 text-pink-500",
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${colorMap[color] || colorMap.red}`}>
          {Icon && <Icon size={20} />}
        </div>
        {trend !== undefined && (
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-full ${
              trend >= 0 ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
            }`}
          >
            {trend >= 0 ? "+" : ""}
            {trend}%
          </span>
        )}
      </div>
      <div className="mt-1">
        <p className="text-2xl font-bold text-gray-800">{value ?? "—"}</p>
        <p className="text-sm text-gray-500 mt-0.5">{title}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
};

/**
 * Skeleton loader for cards.
 */
export const SkeletonCard = () => (
  <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-pulse">
    <div className="flex items-start justify-between mb-3">
      <div className="w-10 h-10 bg-gray-200 rounded-xl" />
    </div>
    <div className="h-7 bg-gray-200 rounded w-1/2 mb-2" />
    <div className="h-4 bg-gray-100 rounded w-3/4" />
  </div>
);

/**
 * Page header with optional action button.
 */
export const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex items-center justify-between mb-6">
    <div>
      <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
      {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
    </div>
    {action}
  </div>
);

/**
 * Empty state component.
 */
export const EmptyState = ({ icon: Icon, title, description }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    {Icon && <Icon size={48} className="text-gray-300 mb-4" />}
    <p className="text-gray-500 font-medium">{title}</p>
    {description && <p className="text-sm text-gray-400 mt-1">{description}</p>}
  </div>
);

/**
 * Status badge for orders.
 */
export const StatusBadge = ({ status }) => {
  const map = {
    placed: "bg-blue-100 text-blue-700",
    accepted: "bg-indigo-100 text-indigo-700",
    preparing: "bg-yellow-100 text-yellow-700",
    ready_for_pickup: "bg-orange-100 text-orange-700",
    assigned: "bg-purple-100 text-purple-700",
    picked_up: "bg-cyan-100 text-cyan-700",
    out_for_delivery: "bg-teal-100 text-teal-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${map[status] || "bg-gray-100 text-gray-700"}`}>
      {status?.replace(/_/g, " ")}
    </span>
  );
};

/**
 * Format currency in INR.
 */
export const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount || 0);
