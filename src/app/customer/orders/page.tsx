"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CustomerPortalLayout } from "@/components/CustomerPortalNav";
import type { ExtendedOrder } from "@/lib/types-v2";

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<ExtendedOrder[]>([]);
  const [unauth, setUnauth] = useState(false);

  useEffect(() => {
    fetch("/api/v2/orders", { cache: "no-store" })
      .then((r) => (r.status === 401 ? null : r.json()))
      .then((d) => {
        if (!d) setUnauth(true);
        else setOrders(d.orders || []);
      });
  }, []);

  return (
    <CustomerPortalLayout title="My Orders" subtitle="Track every real order across all fulfilment stages.">
      {unauth ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center">
          <Link href="/login" className="inline-flex min-h-12 items-center rounded-full bg-[#B85A3A] px-6 text-sm font-bold text-white">
            Login to view Orders
          </Link>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center text-[#685547]">
          No orders placed yet.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/customer/orders/${o.id}/track`}
              className="flex flex-col gap-2 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm hover:border-[#1F3A5F] sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-mono text-xs font-bold text-[#1F3A5F]">{o.order_number}</p>
                <p className="text-lg font-bold text-[#2B1D14]">{o.product?.title_en || o.product_id}</p>
                <p className="text-xs text-[#685547]">
                  Qty {o.quantity} · ₹{o.total_amount.toLocaleString("en-IN")} · {o.payment_method} ({o.payment_status})
                </p>
              </div>
              <span className="inline-flex rounded-full bg-[#2C5E3B]/15 px-3 py-1 text-xs font-bold capitalize text-[#2C5E3B]">
                {o.status.replace(/_/g, " ")} →
              </span>
            </Link>
          ))}
        </div>
      )}
    </CustomerPortalLayout>
  );
}
