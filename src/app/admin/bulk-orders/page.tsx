"use client";

import { useEffect, useState } from "react";
import { AdminPortalLayout } from "@/components/AdminPortalNav";
import type { BulkOrderRequestExt } from "@/lib/types-v2";

export default function AdminBulkOrdersPage() {
  const [reqs, setReqs] = useState<BulkOrderRequestExt[]>([]);
  useEffect(() => {
    fetch("/api/v2/bulk-requests?scope=all", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { requests: [] }))
      .then((d) => setReqs(d.requests || []));
  }, []);

  return (
    <AdminPortalLayout title="Bulk Order Requests" subtitle="Oversee wholesale quotations across all artisans.">
      <div className="overflow-x-auto rounded-3xl border border-[#E5DACA] bg-white shadow-sm">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
            <tr>
              <th className="px-4 py-3">Request #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE5D8]">
            {reqs.map((r) => (
              <tr key={r.id} className="even:bg-[#FAF6F0]/40">
                <td className="px-4 py-3 font-mono font-bold text-[#1F3A5F]">{r.request_number}</td>
                <td className="px-4 py-3">{r.customer_name}</td>
                <td className="px-4 py-3">{r.product?.title_en || r.product_id}</td>
                <td className="px-4 py-3 font-bold">{r.quantity} {r.unit}</td>
                <td className="px-4 py-3 capitalize font-semibold">{r.status.replace(/_/g, " ")}</td>
              </tr>
            ))}
            {reqs.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-[#685547]">No bulk requests yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminPortalLayout>
  );
}
