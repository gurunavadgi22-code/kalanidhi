"use client";

import { useEffect, useState } from "react";
import { AdminPortalLayout } from "@/components/AdminPortalNav";

export default function AdminReportsPage() {
  const [summary, setSummary] = useState<{
    counts?: Record<string, number>;
    sales?: { totalOrderValue: number; paidCollected: number; codPending: number };
  }>({});

  useEffect(() => {
    fetch("/api/v2/admin/overview", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { summary: {} }))
      .then((d) => setSummary(d.summary || {}));
  }, []);

  return (
    <AdminPortalLayout title="Analytics & Reports" subtitle="Grounded real-time platform summaries.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-6">
          <p className="text-xs font-bold uppercase text-[#685547]">Total Order Value</p>
          <p className="mt-2 text-3xl font-extrabold text-[#1F3A5F]">
            ₹{(summary.sales?.totalOrderValue ?? 0).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-3xl border border-[#2C5E3B]/30 bg-[#EEF6F0] p-6">
          <p className="text-xs font-bold uppercase text-[#2C5E3B]">Paid Collected</p>
          <p className="mt-2 text-3xl font-extrabold text-[#2C5E3B]">
            ₹{(summary.sales?.paidCollected ?? 0).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-3xl border border-[#C98A1A]/30 bg-[#FFF8EB] p-6">
          <p className="text-xs font-bold uppercase text-[#7A5109]">COD Pending Collection</p>
          <p className="mt-2 text-3xl font-extrabold text-[#7A5109]">
            ₹{(summary.sales?.codPending ?? 0).toLocaleString("en-IN")}
          </p>
        </div>
      </div>
    </AdminPortalLayout>
  );
}
