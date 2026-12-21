"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Check, PackageCheck, Truck } from "lucide-react";
import { CustomerPortalLayout } from "@/components/CustomerPortalNav";
import type { ExtendedOrder, ExtendedOrderStatus } from "@/lib/types-v2";

const STAGES: Array<{ key: ExtendedOrderStatus; label: string }> = [
  { key: "placed", label: "Order placed" },
  { key: "confirmed", label: "Order confirmed" },
  { key: "preparing", label: "Preparing" },
  { key: "ready_for_dispatch", label: "Ready for dispatch" },
  { key: "shipped", label: "Shipped" },
  { key: "out_for_delivery", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
];

export default function CustomerOrderTrackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [order, setOrder] = useState<ExtendedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/v2/orders/${id}`, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) {
          const d = (await r.json().catch(() => ({}))) as { error?: string };
          setError(d.error || "Order not found or unauthorized.");
          return;
        }
        const d = (await r.json()) as { order: ExtendedOrder };
        setOrder(d.order);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const currentIdx = order ? STAGES.findIndex((s) => s.key === order.status) : -1;

  return (
    <CustomerPortalLayout title="Order Tracking" subtitle="Real database status history — no fake GPS events.">
      {loading ? (
        <div className="h-48 animate-pulse rounded-3xl bg-[#EAE0D2]" />
      ) : error || !order ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center space-y-3">
          <p className="font-semibold text-red-700">{error || "Order not found."}</p>
          <Link href="/customer/orders" className="inline-flex min-h-11 items-center rounded-full bg-[#1F3A5F] px-5 text-sm font-bold text-white">
            Back to My Orders
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          <section className="rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE5D8] pb-4">
              <div>
                <p className="text-xs font-bold uppercase text-[#685547]">Order ID</p>
                <h2 className="font-mono text-2xl font-extrabold text-[#1F3A5F]">
                  {order.order_number}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2C5E3B]/15 px-3.5 py-1.5 text-xs font-bold capitalize text-[#2C5E3B]">
                {order.status === "delivered" ? <PackageCheck className="h-4 w-4" /> : <Truck className="h-4 w-4" />}
                {order.status.replace(/_/g, " ")}
              </span>
            </div>

            <ol className="space-y-3.5">
              {STAGES.map((stage, idx) => {
                const done = currentIdx >= 0 && (idx < currentIdx || (idx === currentIdx && order.status === "delivered"));
                const active = idx === currentIdx && order.status !== "delivered";
                return (
                  <li key={stage.key} className="flex items-center gap-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                        done
                          ? "border-[#2C5E3B] bg-[#2C5E3B] text-white"
                          : active
                            ? "border-[#B85A3A] bg-[#B85A3A] text-white"
                            : "border-[#D8CBB8] bg-[#FAF6F0]"
                      }`}
                    >
                      {done && <Check className="h-4 w-4" />}
                    </span>
                    <span className={`font-semibold ${done || active ? "text-[#2B1D14]" : "text-[#9A897B]"}`}>
                      {stage.label}
                    </span>
                  </li>
                );
              })}
            </ol>

            <dl className="grid grid-cols-1 gap-3 border-t border-[#EFE5D8] pt-4 sm:grid-cols-2 lg:grid-cols-3 text-sm">
              <div className="rounded-2xl bg-[#FAF6F0] p-3">
                <dt className="text-xs font-bold text-[#685547]">Total</dt>
                <dd className="font-extrabold text-[#1F3A5F]">₹{order.total_amount.toLocaleString("en-IN")}</dd>
              </div>
              <div className="rounded-2xl bg-[#FAF6F0] p-3">
                <dt className="text-xs font-bold text-[#685547]">Payment</dt>
                <dd className="font-bold text-[#2B1D14]">{order.payment_method} · {order.payment_status}</dd>
              </div>
              <div className="rounded-2xl bg-[#FAF6F0] p-3">
                <dt className="text-xs font-bold text-[#685547]">Expected Delivery</dt>
                <dd className="font-bold text-[#2B1D14]">{order.likely_delivery_date || "—"}</dd>
              </div>
              <div className="rounded-2xl bg-[#FAF6F0] p-3">
                <dt className="text-xs font-bold text-[#685547]">Courier Provider</dt>
                <dd className="font-bold text-[#2B1D14]">{order.courier_provider || "Not dispatched yet"}</dd>
              </div>
              <div className="rounded-2xl bg-[#FAF6F0] p-3">
                <dt className="text-xs font-bold text-[#685547]">Tracking Number</dt>
                <dd className="font-mono font-bold text-[#2B1D14]">{order.tracking_number || "Pending"}</dd>
              </div>
              <div className="rounded-2xl bg-[#FAF6F0] p-3">
                <dt className="text-xs font-bold text-[#685547]">Delivery Address</dt>
                <dd className="font-bold text-[#2B1D14]">{order.delivery_address || "—"}</dd>
              </div>
            </dl>
          </section>

          {order.history && order.history.length > 0 && (
            <section className="rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm space-y-3">
              <h3 className="font-display text-xl font-bold text-[#2B1D14]">Status History</h3>
              <ul className="space-y-2 text-sm">
                {order.history.map((h) => (
                  <li key={h.id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-[#FAF6F0] p-3">
                    <span>
                      <strong className="capitalize">{h.status.replace(/_/g, " ")}</strong>: {h.note}
                    </span>
                    <span className="text-xs text-[#685547]">
                      {new Date(h.created_at).toLocaleString("en-IN")}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </CustomerPortalLayout>
  );
}
