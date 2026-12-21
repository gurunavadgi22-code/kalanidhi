"use client";

import { useEffect, useState } from "react";
import { CustomerPortalLayout } from "@/components/CustomerPortalNav";
import type { ExtendedOrder } from "@/lib/types-v2";

export default function CustomerPaymentsPage() {
  const [orders, setOrders] = useState<ExtendedOrder[]>([]);

  useEffect(() => {
    fetch("/api/v2/orders", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => setOrders(d.orders || []));
  }, []);

  return (
    <CustomerPortalLayout title="Payments & Receipts" subtitle="Verified COD and online transaction records.">
      <div className="overflow-x-auto rounded-3xl border border-[#E5DACA] bg-white shadow-sm">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Transaction Ref</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE5D8]">
            {orders.map((o) => (
              <tr key={o.id} className="even:bg-[#FAF6F0]/40">
                <td className="px-4 py-3 font-mono font-bold text-[#1F3A5F]">{o.order_number}</td>
                <td className="px-4 py-3">{o.payment_method}</td>
                <td className="px-4 py-3 font-bold">₹{o.total_amount.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${o.payment_status === "PAID" ? "bg-[#2C5E3B]/15 text-[#2C5E3B]" : "bg-[#C98A1A]/20 text-[#7A5109]"}`}>
                    {o.payment_status}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-[#685547]">{o.payment?.transaction_id || "—"}</td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[#685547]">No payment records yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </CustomerPortalLayout>
  );
}
