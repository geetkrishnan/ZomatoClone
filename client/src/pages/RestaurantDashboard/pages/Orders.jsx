import React, { useEffect, useState, useCallback } from "react";
import { useToast } from "@chakra-ui/react";
import { MdRefresh, MdShoppingBag } from "react-icons/md";
import { PageHeader, StatusBadge, EmptyState, formatCurrency } from "../components.jsx";
import * as api from "../api.js";

const STATUS_FILTERS = [
  { label: "All", value: "" },
  { label: "Placed", value: "placed" },
  { label: "Accepted", value: "accepted" },
  { label: "Preparing", value: "preparing" },
  { label: "Ready", value: "ready_for_pickup" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

const NEXT_STATUS = {
  placed: { label: "Accept", value: "accepted" },
  accepted: { label: "Start Preparing", value: "preparing" },
  preparing: { label: "Mark Ready", value: "ready_for_pickup" },
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [actionLoading, setActionLoading] = useState(null);
  const toast = useToast();
  const LIMIT = 15;

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.fetchOrders({
        ...(statusFilter && { status: statusFilter }),
        page,
        limit: LIMIT,
      });
      setOrders(data.orders || []);
      setTotal(data.total || 0);
    } catch (e) {
      toast({ title: e.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    setActionLoading(orderId);
    try {
      const updated = await api.patchOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: updated.status } : o))
      );
      toast({ title: "Status updated", status: "success", duration: 2000, isClosable: true });
    } catch (e) {
      toast({ title: e.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async (orderId) => {
    if (!window.confirm("Cancel this order?")) return;
    setActionLoading(orderId + "_cancel");
    try {
      await api.patchOrderStatus(orderId, "cancelled", "Cancelled by restaurant");
      loadOrders();
      toast({ title: "Order cancelled", status: "info", duration: 2000, isClosable: true });
    } catch (e) {
      toast({ title: e.message, status: "error", duration: 3000, isClosable: true });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="Orders"
        subtitle={`${total} total orders`}
        action={
          <button
            onClick={loadOrders}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-red-600 transition"
          >
            <MdRefresh size={16} />
            Refresh
          </button>
        }
      />

      {/* Status Filters */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {STATUS_FILTERS.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => { setStatusFilter(value); setPage(1); }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
              statusFilter === value
                ? "bg-primary text-white shadow"
                : "bg-white text-gray-600 border border-gray-200 hover:border-primary"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={MdShoppingBag}
            title="No orders found"
            description="Orders will appear here when customers place them."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {["Order #", "Items", "Amount", "Status", "Placed At", "Actions"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => {
                  const next = NEXT_STATUS[order.status];
                  return (
                    <tr key={order._id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3 font-mono text-xs text-gray-600">
                        #{order.orderNumber}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {order.items
                          .slice(0, 2)
                          .map((i) => `${i.name} ×${i.qty}`)
                          .join(", ")}
                        {order.items.length > 2 && ` +${order.items.length - 2} more`}
                      </td>
                      <td className="px-4 py-3 font-semibold text-gray-800">
                        {formatCurrency(order.pricing?.total)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {new Date(order.createdAt).toLocaleString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {next && (
                            <button
                              onClick={() => handleStatusChange(order._id, next.value)}
                              disabled={actionLoading === order._id}
                              className="px-3 py-1 bg-primary text-white rounded-lg text-xs font-medium hover:bg-red-600 transition disabled:opacity-50"
                            >
                              {actionLoading === order._id ? "…" : next.label}
                            </button>
                          )}
                          {!["delivered", "cancelled"].includes(order.status) && (
                            <button
                              onClick={() => handleCancel(order._id)}
                              disabled={actionLoading === order._id + "_cancel"}
                              className="px-3 py-1 border border-red-200 text-red-500 rounded-lg text-xs font-medium hover:bg-red-50 transition disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > LIMIT && (
        <div className="flex justify-center gap-2 mt-5">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-gray-100 transition"
          >
            ← Prev
          </button>
          <span className="px-4 py-2 text-sm text-gray-600">
            Page {page} of {Math.ceil(total / LIMIT)}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= Math.ceil(total / LIMIT)}
            className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-gray-100 transition"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default Orders;
