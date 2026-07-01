import React, { useEffect, useState } from "react";
import { useToast } from "@chakra-ui/react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { PageHeader, formatCurrency } from "../components.jsx";
import * as api from "../api.js";

const COLORS = ["#E23744", "#f97316", "#8b5cf6", "#06b6d4", "#22c55e"];

const Analytics = () => {
  const [revenueTrend, setRevenueTrend] = useState([]);
  const [ordersTrend, setOrdersTrend] = useState([]);
  const [popularItems, setPopularItems] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [rev, ord, pop, ov] = await Promise.all([
        api.fetchRevenueTrend(days),
        api.fetchOrdersTrend(days),
        api.fetchPopularItems(5),
        api.fetchOverview(),
      ]);
      setRevenueTrend(rev);
      setOrdersTrend(ord);
      setPopularItems(pop);
      setOverview(ov);
    } catch (e) {
      toast({ title: e.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [days]);

  // Order status distribution for pie chart
  const statusData = overview
    ? [
        { name: "Completed", value: overview.completedOrders, color: "#22c55e" },
        { name: "Pending", value: overview.pendingOrders, color: "#f97316" },
        { name: "Preparing", value: overview.preparingOrders, color: "#8b5cf6" },
        { name: "Cancelled", value: overview.cancelledOrders, color: "#E23744" },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="Analytics"
        subtitle="Detailed performance metrics"
        action={
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={60}>Last 60 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Revenue Trend */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-700 mb-4">
            📈 Revenue Trend
          </h2>
          {loading ? (
            <div className="h-56 bg-gray-100 rounded-xl animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueTrend}>
                <defs>
                  <linearGradient id="revGrad2" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#revGrad2)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Orders Trend */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-700 mb-4">
            📦 Orders Trend
          </h2>
          {loading ? (
            <div className="h-56 bg-gray-100 rounded-xl animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={ordersTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(d) => d.slice(5)}
                />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} fill="#E23744" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Order Status Breakdown */}
        {statusData.length > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h2 className="text-base font-semibold text-gray-700 mb-4">
              🍕 Order Status Breakdown
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {statusData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Popular Items */}
        {popularItems.length > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h2 className="text-base font-semibold text-gray-700 mb-4">
              🔥 Top 5 Items
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={popularItems}
                layout="vertical"
                margin={{ left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  width={90}
                />
                <Tooltip />
                <Bar dataKey="totalOrders" radius={[0, 4, 4, 0]}>
                  {popularItems.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
