"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminPortalLayout } from "@/components/AdminPortalNav";

interface OverviewData {
  summary: {
    storage: {
      supabaseConfigured: boolean;
      migration004Ready: boolean;
      onlinePaymentConfigured: boolean;
      aiLlmConfigured: boolean;
      smtpConfigured: boolean;
      sarvamConfigured: boolean;
    };
    counts: Record<string, number>;
    sales: { totalOrderValue: number; paidCollected: number; codPending: number };
  };
}

export default function AdminDashboardV2Page() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [unauth, setUnauth] = useState(false);

  useEffect(() => {
    fetch("/api/v2/admin/overview", { cache: "no-store" })
      .then((r) => (r.status === 401 ? null : r.json()))
      .then((d) => {
        if (!d) setUnauth(true);
        else setData(d as OverviewData);
      });
  }, []);

  if (unauth) {
    return (
      <AdminPortalLayout title="Admin Dashboard">
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center space-y-3">
          <p className="text-[#685547]">Admin authentication required.</p>
          <Link href="/admin" className="inline-flex min-h-12 items-center rounded-full bg-[#1F3A5F] px-6 text-sm font-bold text-white">
            Unlock via /admin Passcode Gate
          </Link>
        </div>
      </AdminPortalLayout>
    );
  }

  const c = data?.summary.counts || {};
  const s = data?.summary.storage;

  return (
    <AdminPortalLayout title="Ecosystem Overview" subtitle="Real database counts & live integration health.">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Customers", c.customers ?? 0],
          ["Artisans", c.artisans ?? 0],
          ["Coordinators", c.coordinators ?? 0],
          ["Products", c.products ?? 0],
          ["Orders", c.orders ?? 0],
          ["Bulk Requests", c.bulkRequests ?? 0],
          ["Pending Verify", c.pendingVerifications ?? 0],
          ["Total Sales", `₹${(data?.summary.sales.totalOrderValue ?? 0).toLocaleString("en-IN")}`],
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-3xl border border-[#E5DACA] bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold text-[#685547]">{label}</p>
            <p className="mt-1 text-2xl font-extrabold text-[#2B1D14]">{val}</p>
          </div>
        ))}
      </div>

      {s && (
        <section className="rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm space-y-3">
          <h2 className="font-display text-xl font-bold">Integration Status (Honest Check)</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 text-sm">
            {[
              ["Supabase Connected", s.supabaseConfigured],
              ["Migration 004 Applied", s.migration004Ready],
              ["Sarvam Voice API", s.sarvamConfigured],
              ["Groq/Gemini AI LLM", s.aiLlmConfigured],
              ["Online Payment Gateway", s.onlinePaymentConfigured],
              ["SMTP / Email Delivery", s.smtpConfigured],
            ].map(([name, ok]) => (
              <div key={String(name)} className="flex items-center justify-between rounded-xl bg-[#FAF6F0] px-3.5 py-2.5 border border-[#E5DACA]">
                <span className="font-semibold text-[#2B1D14]">{name}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${ok ? "bg-[#2C5E3B]/15 text-[#2C5E3B]" : "bg-amber-100 text-amber-800"}`}>
                  {ok ? "Configured" : "Not Set"}
                </span>
              </div>
            ))}
          </div>
          {!s.migration004Ready && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
              Action required: Run <code>supabase/migrations/004_full_marketplace.sql</code> and then{" "}
              <code>supabase/migrations/005_backfill_legacy_data.sql</code> in the Supabase SQL Editor to activate all live marketplace tables. Local fallback is keeping the app functional meanwhile.
            </p>
          )}
        </section>
      )}
    </AdminPortalLayout>
  );
}
