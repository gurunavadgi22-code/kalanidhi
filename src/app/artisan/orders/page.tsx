"use client";

import { useEffect, useState } from "react";
import { ArtisanPortalLayout } from "@/components/ArtisanPortalNav";
import type { ExtendedOrder, ExtendedOrderStatus } from "@/lib/types-v2";

const STATUS_OPTIONS: ExtendedOrderStatus[] = [
  "placed",
  "confirmed",
  "preparing",
  "ready_for_dispatch",
  "shipped",
  "out_for_delivery",
  "delivered",
  "rejected",
  "cancelled",
];

export default function ArtisanOrdersPage() {
  const [orders, setOrders] = useState<ExtendedOrder[]>([]);
  const [error, setError] = useState("");
  const [trackingDraft, setTrackingDraft] = useState<Record<string, { courier: string; num: string }>>({});

  const load = async () => {
    const res = await fetch("/api/v2/orders?scope=artisan", { cache: "no-store" });
    if (res.status === 401) {
      setError("Please sign in as an Artisan to manage orders.");
      return;
    }
    const d = (await res.json()) as { orders?: ExtendedOrder[] };
    setOrders(d.orders || []);
  };

  useEffect(() => {
    void load();
  }, []);

  const updateOrder = async (orderId: string, status: ExtendedOrderStatus) => {
    const td = trackingDraft[orderId];
    await fetch(`/api/v2/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        courier_provider: td?.courier || undefined,
        tracking_number: td?.num || undefined,
      }),
    });
    await load();
  };

  const markCodCollected = async (orderId: string) => {
    await fetch(`/api/v2/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mark_cod_paid: true }),
    });
    await load();
  };

  return (
    <ArtisanPortalLayout title="Artisan Orders" subtitle="Accept orders, update fulfilment, record tracking & COD collection.">
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
      {orders.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center text-[#685547]">
          No incoming orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const td = trackingDraft[o.id] || {
              courier: o.courier_provider || "",
              num: o.tracking_number || "",
            };
            return (
              <div key={o.id} className="rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#1F3A5F]">{o.order_number}</span>
                    <h2 className="text-lg font-bold text-[#2B1D14]">{o.product?.title_en || o.product_id}</h2>
                    <p className="text-xs text-[#685547]">
                      {o.customer_name} · Qty {o.quantity} · ₹{o.total_amount.toLocaleString("en-IN")} · {o.payment_method} ({o.payment_status})
                    </p>
                  </div>
                  <select
                    value={o.status}
                    onChange={(e) => void updateOrder(o.id, e.target.value as ExtendedOrderStatus)}
                    aria-label="Update order status"
                    className="min-h-11 rounded-full border-2 border-[#2C5E3B] bg-white px-4 text-xs font-bold text-[#2C5E3B]"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>{st.replace(/_/g, " ")}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-2">
                  <input
                    placeholder="Courier provider (e.g. India Post)"
                    value={td.courier}
                    onChange={(e) =>
                      setTrackingDraft((prev) => ({
                        ...prev,
                        [o.id]: { ...td, courier: e.target.value },
                      }))
                    }
                    className="min-h-10 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-sm"
                  />
                  <input
                    placeholder="Tracking number"
                    value={td.num}
                    onChange={(e) =>
                      setTrackingDraft((prev) => ({
                        ...prev,
                        [o.id]: { ...td, num: e.target.value },
                      }))
                    }
                    className="min-h-10 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => void updateOrder(o.id, "shipped")}
                    className="min-h-10 rounded-full bg-[#1F3A5F] px-4 text-xs font-bold text-white"
                  >
                    Save & Dispatch
                  </button>
                  {o.payment_method === "COD" && o.payment_status === "PENDING" && (
                    <button
                      type="button"
                      onClick={() => void markCodCollected(o.id)}
                      className="min-h-10 rounded-full bg-[#2C5E3B] px-4 text-xs font-bold text-white"
                    >
                      Mark COD Cash Collected
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ArtisanPortalLayout>
  );
}
