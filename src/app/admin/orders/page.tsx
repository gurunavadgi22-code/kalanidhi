"use client";

import { useEffect, useState } from "react";
import { AdminPortalLayout } from "@/components/AdminPortalNav";
import type { ExtendedOrder } from "@/lib/types-v2";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<ExtendedOrder[]>([]);
  useEffect(() => {
    fetch("/api/v2/orders?scope=all", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => setOrders(d.orders || []));
  }, []);

  return (
    <AdminPortalLayout title="Order Management" subtitle="Monitor every customer and bulk order.">
      <div className="overflow-x-auto rounded-3xl border border-[#E5DACA] bg-white shadow-sm">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE5D8]">
            {orders.map((o) => (
              <tr key={o.id} className="even:bg-[#FAF6F0]/40">
                <td className="px-4 py-3 font-mono font-bold text-[#1F3A5F]">{o.order_number}</td>
                <td className="px-4 py-3">{o.customer_name} ({o.customer_phone})</td>
                <td className="px-4 py-3 font-bold">₹{o.total_amount.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3 text-xs font-bold">{o.payment_method} · {o.payment_status}</td>
                <td className="px-4 py-3 capitalize font-semibold">{o.status.replace(/_/g, " ")}</td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-[#685547]">No orders yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminPortalLayout>
  );
}
