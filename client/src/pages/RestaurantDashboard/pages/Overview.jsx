import React, { useEffect, useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from "recharts";
import {
  MdShoppingBag, MdPeople, MdAttachMoney, MdTrendingUp,
  MdPending, MdCheckCircle, MdCancel, MdRestaurantMenu, MdStar,
} from "react-icons/md";
import { StatCard, SkeletonCard, PageHeader, formatCurrency } from "../components.jsx";
import * as api from "../api.js";

const COLORS = ["#E23744", "#f97316", "#8b5cf6", "#06b6d4", "#22c55e"];

const Overview = () => {
  const [overview, setOverview] = useState(null);
  const [revenueTrend, setRevenueTrend] = useState([]);
  const [ordersTrend, setOrdersTrend] = useState([]);
  const [popularItems, setPopularItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ov, rev, ord, pop] = await Promise.all([
          api.fetchOverview(),
          api.fetchRevenueTrend(30),
          api.fetchOrdersTrend(30),
          api.fetchPopularItems(5),
        ]);
        setOverview(ov);
        setRevenueTrend(rev);
        setOrdersTrend(ord);
        setPopularItems(pop);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const cards = [
    { title: "Total Orders", value: overview?.totalOrders, icon: MdShoppingBag, color: "red" },
    { title: "Today's Orders", value: overview?.todayOrders, icon: MdTrendingUp, color: "blue" },
    { title: "Total Revenue", value: formatCurrency(overview?.totalRevenue), icon: MdAttachMoney, color: "green" },
    { title: "Monthly Revenue", value: formatCurrency(overview?.monthlyRevenue), icon: MdAttachMoney, color: "teal" },
    { title: "Total Customers", value: overview?.totalCustomers, icon: MdPeople, color: "purple" },
    { title: "Pending Orders", value: overview?.pendingOrders, icon: MdPending, color: "orange" },
    { title: "Completed Orders", value: overview?.completedOrders, icon: MdCheckCircle, color: "green" },
    { title: "Cancelled Orders", value: overview?.cancelledOrders, icon: MdCancel, color: "red" },
    { title: "Active Menu Items", value: overview?.activeMenuItems, icon: MdRestaurantMenu, color: "pink" },
    {
      title: "Avg. Rating",
      value: overview?.rating?.avg ? `${overview.rating.avg.toFixed(1)} ⭐` : "—",
      subtitle: `${overview?.rating?.count ?? 0} reviews`,
      icon: MdStar,
      color: "yellow",
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="Dashboard Overview"
        subtitle="Your restaurant's real-time performance"
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {loading
          ? Array.from({ length: 10 }).map((_, i) => <SkeletonCard key={i} />)
          : cards.map((card) => <StatCard key={card.title} {...card} />)}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Revenue Chart */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-700 mb-4">
            Revenue (Last 30 Days)
          </h2>
          {loading ? (
            <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={revenueTrend}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E23744" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#E23744" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(d) => d.slice(5)}
                />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#E23744"
                  strokeWidth={2}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Orders Chart */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-700 mb-4">
            Orders (Last 30 Days)
          </h2>
          {loading ? (
            <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={ordersTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(d) => d.slice(5)}
                />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {ordersTrend.map((_, i) => (
                    <Cell key={i} fill={i % 2 === 0 ? "#E23744" : "#f97316"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Popular Items */}
      {!loading && popularItems.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-700 mb-4">
            🔥 Popular Items
          </h2>
          <div className="space-y-3">
            {popularItems.map((item, i) => (
              <div key={item.menuItemId || i} className="flex items-center gap-4">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ backgroundColor: COLORS[i % COLORS.length] }}
                >
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {item.name}
                  </p>
                  <div className="mt-1 w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full"
                      style={{
                        width: `${Math.min(
                          (item.totalOrders / (popularItems[0]?.totalOrders || 1)) * 100,
                          100
                        )}%`,
                        backgroundColor: COLORS[i % COLORS.length],
                      }}
                    />
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-600 flex-shrink-0">
                  {item.totalOrders} orders
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Overview;
