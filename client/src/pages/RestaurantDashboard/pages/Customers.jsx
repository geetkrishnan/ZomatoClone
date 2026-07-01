import React, { useEffect, useState } from "react";
import { useToast } from "@chakra-ui/react";
import { MdPeople } from "react-icons/md";
import { PageHeader, EmptyState, formatCurrency } from "../components.jsx";
import * as api from "../api.js";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    api
      .fetchRecentCustomers(20)
      .then((data) => setCustomers(Array.isArray(data) ? data : []))
      .catch((e) =>
        toast({ title: e.message, status: "error", duration: 3000, isClosable: true })
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <PageHeader title="Customers" subtitle="Recent customers who have ordered from you" />

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <EmptyState
            icon={MdPeople}
            title="No customers yet"
            description="Customers will appear here after their first order."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {["Customer", "Email", "Orders", "Total Spent", "Last Order"].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {customers.map((c, i) => {
                  const user = c.user;
                  return (
                    <tr key={c.customerId || i} className="hover:bg-gray-50 transition">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-orange-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {user?.name?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                          <span className="font-medium text-gray-800">
                            {user?.name || "Anonymous"}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-500">{user?.email || "—"}</td>
                      <td className="px-5 py-3 font-semibold text-gray-700">
                        {c.orderCount}
                      </td>
                      <td className="px-5 py-3 font-semibold text-gray-700">
                        {formatCurrency(c.totalSpent)}
                      </td>
                      <td className="px-5 py-3 text-gray-500 text-xs">
                        {c.lastOrderDate
                          ? new Date(c.lastOrderDate).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Customers;
