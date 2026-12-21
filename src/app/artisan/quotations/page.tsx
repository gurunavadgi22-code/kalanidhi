"use client";

import { useEffect, useState } from "react";
import { ArtisanPortalLayout } from "@/components/ArtisanPortalNav";
import type { BulkOrderRequestExt } from "@/lib/types-v2";

export default function ArtisanQuotationsPage() {
  const [requests, setRequests] = useState<BulkOrderRequestExt[]>([]);

  useEffect(() => {
    fetch("/api/v2/bulk-requests?scope=all", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { requests: [] }))
      .then((d) => setRequests(d.requests || []));
  }, []);

  const quotes = requests.flatMap((r) =>
    (r.quotes || []).map((q) => ({ ...q, request_number: r.request_number, product_title: r.product?.title_en || r.product_id }))
  );

  return (
    <ArtisanPortalLayout title="Quotations History" subtitle="Every quotation you have sent for bulk requests.">
      <div className="overflow-x-auto rounded-3xl border border-[#E5DACA] bg-white shadow-sm">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
            <tr>
              <th className="px-4 py-3">Request #</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Total Quote</th>
              <th className="px-4 py-3">Valid Until</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE5D8]">
            {quotes.map((q) => (
              <tr key={q.id} className="even:bg-[#FAF6F0]/40">
                <td className="px-4 py-3 font-mono font-bold text-[#1F3A5F]">{q.request_number}</td>
                <td className="px-4 py-3 font-semibold">{q.product_title}</td>
                <td className="px-4 py-3 font-bold">₹{q.total_amount.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3 text-xs">{q.valid_until}</td>
                <td className="px-4 py-3 capitalize font-bold text-[#2C5E3B]">{q.status}</td>
              </tr>
            ))}
            {quotes.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[#685547]">No quotations sent yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </ArtisanPortalLayout>
  );
}
