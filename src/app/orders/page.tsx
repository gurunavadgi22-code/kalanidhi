"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, PackageCheck, ShoppingBag, Store } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { OrderStatus, OrderWithDetails } from "@/lib/types";

function getStageLabel(status: OrderStatus, isKn: boolean): string {
  const map: Record<OrderStatus, { en: string; kn: string }> = {
    placed: { en: "Order placed", kn: "ಆರ್ಡರ್ ಮಾಡಲಾಗಿದೆ" },
    confirmed: { en: "Confirmed", kn: "ದೃಢಪಡಿಸಲಾಗಿದೆ" },
    shipped: { en: "Shipped", kn: "ಕಳುಹಿಸಲಾಗಿದೆ" },
    out_for_delivery: { en: "Out for delivery", kn: "ತಲುಪಿಸಲು ಹೊರಟಿದೆ" },
    delivered: { en: "Delivered", kn: "ತಲುಪಿಸಲಾಗಿದೆ" },
    cancelled: { en: "Cancelled", kn: "ರದ್ದಾಗಿದೆ" },
  };
  return isKn ? map[status].kn : map[status].en;
}

export default function OrdersListPage() {
  const { lang, sessionUser, userPhone } = useApp();
  const isKn = lang === "kn-IN";

  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [phoneLookup, setPhoneLookup] = useState(sessionUser?.phone || userPhone || "");

  useEffect(() => {
    const activePhone = sessionUser?.phone || userPhone || phoneLookup;
    const clean = activePhone.replace(/\D/g, "").slice(-10);
    setLoading(true);
    const url = clean.length === 10 ? `/api/orders?customer_phone=${clean}` : "/api/orders";
    fetch(url, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []))
      .finally(() => setLoading(false));
  }, [sessionUser, userPhone, phoneLookup]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
            {isKn ? "ನನ್ನ ಆರ್ಡರ್‌ಗಳು" : "My Orders"}
          </h1>
          <p className="text-base leading-relaxed text-[#685547]">
            {isKn
              ? "ನಿಮ್ಮ ಎಲ್ಲಾ 5-ಹಂತದ ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್ ವಿವರಗಳು."
              : "Track every order across all 5 delivery stages."}
          </p>
        </div>
        <Link
          href="/marketplace"
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#B85A3A] px-5 text-sm font-bold text-white"
        >
          <Store className="h-4 w-4" aria-hidden="true" />
          {isKn ? "ಮಾರುಕಟ್ಟೆ" : "Browse Marketplace"}
        </Link>
      </header>

      <div className="max-w-sm">
        <input
          type="tel"
          inputMode="numeric"
          value={phoneLookup}
          onChange={(e) => setPhoneLookup(e.target.value)}
          placeholder={isKn ? "ಫೋನ್ ಸಂಖ್ಯೆಯಿಂದ ಹುಡುಕಿ..." : "Filter by customer phone..."}
          aria-label={isKn ? "ಫೋನ್ ಸಂಖ್ಯೆಯಿಂದ ಹುಡುಕಿ" : "Filter by customer phone"}
          className="min-h-12 w-full rounded-full border-2 border-[#E5DACA] bg-white px-5 text-base font-semibold text-[#2B1D14]"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-3xl bg-[#EAE0D2]" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-10 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#685547]/60" />
          <p className="mt-2 text-base font-semibold text-[#685547]">
            {isKn ? "ಯಾವುದೇ ಆರ್ಡರ್ ಕಂಡುಬಂದಿಲ್ಲ." : "No orders found yet."}
          </p>
          <Link
            href="/marketplace"
            className="mt-4 inline-flex min-h-12 items-center rounded-full bg-[#1F3A5F] px-6 text-sm font-bold text-white"
          >
            {isKn ? "ಮಾರುಕಟ್ಟೆ ನೋಡಿ" : "Browse Marketplace"}
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((ord) => {
            const title = ord.product
              ? isKn
                ? ord.product.title_kn
                : ord.product.title_en
              : ord.product_id;
            return (
              <Link
                key={ord.id}
                href={`/orders/${ord.id}`}
                className="flex flex-col gap-3 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm transition hover:border-[#B85A3A] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#1F3A5F]">
                      {ord.order_number}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#2C5E3B]/15 px-2.5 py-0.5 text-xs font-bold text-[#2C5E3B]">
                      <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {getStageLabel(ord.status, isKn)}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#2B1D14]">{title}</h2>
                  <p className="text-xs text-[#685547]">
                    {isKn ? "ಪ್ರಮಾಣ" : "Qty"}: {ord.quantity} · ₹
                    {Number(ord.total_amount).toLocaleString("en-IN")}
                    {ord.artisan ? ` · ${ord.artisan.name}` : ""}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-[#B85A3A]">
                  {isKn ? "ಟ್ರ್ಯಾಕ್ ಮಾಡಿ" : "Track"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
