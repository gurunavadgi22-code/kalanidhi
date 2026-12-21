"use client";

import { useEffect, useState } from "react";
import { AdminPortalLayout } from "@/components/AdminPortalNav";
import type { PaymentRecord } from "@/lib/types-v2";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  useEffect(() => {
    fetch("/api/v2/admin/overview", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { payments: [] }))
      .then((d) => setPayments(d.payments || []));
  }, []);

  return (
    <AdminPortalLayout title="Payment Monitoring" subtitle="COD pending vs collected and gateway transactions.">
      <div className="overflow-x-auto rounded-3xl border border-[#E5DACA] bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
            <tr>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Provider</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Reference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE5D8]">
            {payments.map((p) => (
              <tr key={p.id} className="even:bg-[#FAF6F0]/40">
                <td className="px-4 py-3 font-bold">{p.method}</td>
                <td className="px-4 py-3 text-xs">{p.provider}</td>
                <td className="px-4 py-3 font-bold">₹{p.amount.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3 font-bold">{p.status}</td>
                <td className="px-4 py-3 font-mono text-xs">{p.transaction_id || "—"}</td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-[#685547]">No payment records yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminPortalLayout>
  );
}
