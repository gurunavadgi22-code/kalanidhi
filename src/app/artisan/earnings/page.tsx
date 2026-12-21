"use client";

import { useEffect, useState } from "react";
import { ArtisanPortalLayout } from "@/components/ArtisanPortalNav";
import type { ExtendedOrder } from "@/lib/types-v2";

export default function ArtisanEarningsPage() {
  const [orders, setOrders] = useState<ExtendedOrder[]>([]);

  useEffect(() => {
    fetch("/api/v2/orders?scope=artisan", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => setOrders(d.orders || []));
  }, []);

  const paid = orders.filter((o) => o.payment_status === "PAID").reduce((s, o) => s + o.total_amount, 0);
  const pending = orders
    .filter((o) => o.payment_status === "PENDING" && !["cancelled", "rejected"].includes(o.status))
    .reduce((s, o) => s + o.total_amount, 0);
  const refunded = orders.filter((o) => o.payment_status === "REFUNDED").reduce((s, o) => s + o.total_amount, 0);

  return (
    <ArtisanPortalLayout title="Earnings & Payments" subtitle="Real database records — zero fabricated revenue.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-[#2C5E3B]/30 bg-[#EEF6F0] p-5">
          <p className="text-xs font-bold uppercase text-[#2C5E3B]">Completed / Paid</p>
          <p className="mt-1 text-3xl font-extrabold text-[#2B1D14]">₹{paid.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-3xl border border-[#C98A1A]/30 bg-[#FFF8EB] p-5">
          <p className="text-xs font-bold uppercase text-[#7A5109]">Pending (incl. COD)</p>
          <p className="mt-1 text-3xl font-extrabold text-[#2B1D14]">₹{pending.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-5">
          <p className="text-xs font-bold uppercase text-[#685547]">Refunded</p>
          <p className="mt-1 text-3xl font-extrabold text-[#2B1D14]">₹{refunded.toLocaleString("en-IN")}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#E5DACA] bg-white shadow-sm">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Payment Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE5D8]">
            {orders.map((o) => (
              <tr key={o.id} className="even:bg-[#FAF6F0]/40">
                <td className="px-4 py-3 font-mono font-bold text-[#1F3A5F]">{o.order_number}</td>
                <td className="px-4 py-3">{o.product?.title_en || o.product_id}</td>
                <td className="px-4 py-3 font-bold">₹{o.total_amount.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3">{o.payment_method}</td>
                <td className="px-4 py-3 font-bold">{o.payment_status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ArtisanPortalLayout>
  );
}
