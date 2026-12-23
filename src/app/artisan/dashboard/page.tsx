"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Boxes,
  IndianRupee,
  Mic,
  Package,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react";
import { ArtisanPortalLayout } from "@/components/ArtisanPortalNav";
import { ArtisanVerificationCard } from "@/components/ArtisanVerificationCard";
import { useApp } from "@/context/AppContext";
import { getPortalText } from "@/lib/i18n/portal-strings";
import { openKalaaAI } from "@/lib/utils/ai-events";
import type { BulkOrderRequestExt, ExtendedOrder, InventoryRecord } from "@/lib/types-v2";
import type { Product, VerificationStatus } from "@/lib/types";

export default function ArtisanDashboardPage() {
  const { sessionUser, lang } = useApp();
  const t = getPortalText(lang).artisanDash;
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<ExtendedOrder[]>([]);
  const [bulk, setBulk] = useState<BulkOrderRequestExt[]>([]);
  const [inventory, setInventory] = useState<InventoryRecord[]>([]);
  const [artisanInfo, setArtisanInfo] = useState<{
    id: string;
    verification_status?: VerificationStatus | "not_submitted";
    verification_note?: string | null;
    has_id_proof?: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/v2/inventory").then((r) => r.json()),
      fetch("/api/v2/orders?scope=artisan").then((r) => (r.ok ? r.json() : { orders: [] })),
      fetch("/api/v2/bulk-requests?scope=all").then((r) => (r.ok ? r.json() : { requests: [] })),
      fetch("/api/artisans/id-proof").then((r) => (r.ok ? r.json() : { artisan: null })),
    ])
      .then(([pData, iData, oData, bData, aData]) => {
        setProducts(pData.products || []);
        setInventory(iData.inventory || []);
        setOrders(oData.orders || []);
        setBulk(bData.requests || []);
        setArtisanInfo(aData?.artisan || null);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeProducts = products.filter((p) => p.status === "published").length;
  const newOrders = orders.filter((o) =>
    ["placed", "confirmed", "preparing", "ready_for_dispatch"].includes(o.status)
  ).length;
  const pendingBulk = bulk.filter((b) => ["requested", "revision_requested"].includes(b.status)).length;
  const totalSales = orders
    .filter((o) => !["cancelled", "rejected", "refunded"].includes(o.status))
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const lowStockItems = inventory.filter((i) => i.available_stock <= i.low_stock_threshold);

  // Real order breakdown bar data (zero fabricated numbers)
  const stageGroups = [
    { label: t.stages.placed, count: orders.filter((o) => o.status === "placed").length, color: "bg-[#C96A49]" },
    { label: t.stages.preparing, count: orders.filter((o) => ["confirmed", "preparing", "ready_for_dispatch"].includes(o.status)).length, color: "bg-[#D99B26]" },
    { label: t.stages.shipped, count: orders.filter((o) => ["shipped", "out_for_delivery"].includes(o.status)).length, color: "bg-[#1F3A5F]" },
    { label: t.stages.delivered, count: orders.filter((o) => o.status === "delivered").length, color: "bg-[#1B3B28]" },
  ];
  const maxStage = Math.max(1, ...stageGroups.map((g) => g.count));

  return (
    <ArtisanPortalLayout
      title={`${t.titlePrefix} ${sessionUser?.full_name || t.artisanFallback}`}
      subtitle={t.subtitle}
      actions={
        <>
          <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#E8F2EC] px-4 text-xs font-bold text-[#1B3B28] border border-[#C5DBC9]">
            <ShieldCheck className="h-4 w-4" /> {t.verificationBadge}
          </span>
          <Link
            href="/artisan/products/add"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#C96A49] px-5 text-sm font-bold text-white shadow hover:bg-[#B25838]"
          >
            <Mic className="h-4 w-4" /> {t.quickAdd}
          </Link>
        </>
      }
    >
      {/* 5 Business KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: t.totalProducts, val: products.length, icon: Store, accent: "border-t-[#1B3B28]" },
          { label: t.activeProducts, val: activeProducts, icon: Boxes, accent: "border-t-[#2C5E3B]" },
          { label: t.newOrders, val: newOrders, icon: PackageCheck, accent: "border-t-[#C96A49]" },
          { label: t.pendingBulk, val: pendingBulk, icon: Package, accent: "border-t-[#1F3A5F]" },
          { label: t.totalSales, val: `₹${totalSales.toLocaleString("en-IN")}`, icon: IndianRupee, accent: "border-t-[#C98A1A]" },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className={`rounded-2xl border border-[#DDD8CC] border-t-4 bg-white p-4 shadow-sm ${k.accent}`}
            >
              <Icon className="h-5 w-5 text-[#1B3B28]" />
              <p className="mt-2 text-2xl font-extrabold text-[#1B3B28]">
                {loading ? "…" : k.val}
              </p>
              <p className="text-xs font-semibold text-[#5B655D]">{k.label}</p>
            </div>
          );
        })}
      </div>

      {/* Artisan ID Proof Upload & Verification Status (always visible for artisan) */}
      <ArtisanVerificationCard
        artisanId={artisanInfo?.id}
        initialStatus={artisanInfo?.verification_status || "not_submitted"}
        initialNote={artisanInfo?.verification_note || null}
        hasIdProof={Boolean(artisanInfo?.has_id_proof)}
      />

      {/* Real Order Pipeline Chart + Inventory Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-3xl border border-[#DDD8CC] bg-white p-5 shadow-sm lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#1B3B28]">{t.fulfilmentTitle}</h2>
            <span className="text-xs font-semibold text-[#5B655D]">{t.liveDbCount} {orders.length}</span>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl bg-[#F6F4EE] p-6 text-center text-sm text-[#5B655D]">
              {t.noOrdersYet}
            </div>
          ) : (
            <div className="space-y-3">
              {stageGroups.map((g) => (
                <div key={g.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-[#2B1D14]">
                    <span>{g.label}</span>
                    <span>{g.count}</span>
                  </div>
                  <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#ECE8DE]">
                    <div
                      className={`h-full rounded-full transition-all ${g.color}`}
                      style={{ width: `${Math.round((g.count / maxStage) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-[#DDD8CC] bg-white p-5 shadow-sm lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#1B3B28]">Inventory Alerts</h2>
            <Link href="/artisan/inventory" className="text-xs font-bold text-[#C96A49] hover:underline">
              Manage →
            </Link>
          </div>
          {lowStockItems.length === 0 ? (
            <div className="rounded-2xl bg-[#EEF5EF] p-5 text-sm font-medium text-[#1B3B28]">
              All tracked products are above low-stock threshold.
            </div>
          ) : (
            <ul className="space-y-2">
              {lowStockItems.slice(0, 4).map((inv) => (
                <li
                  key={inv.product_id}
                  className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900"
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    {inv.product_id}
                  </span>
                  <span className="font-bold">{inv.available_stock} left</span>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => openKalaaAI("How do I price my handmade products fairly?")}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#1B3B28] px-4 text-xs font-bold text-[#F6DFA2] transition hover:opacity-95"
          >
            <Sparkles className="h-4 w-4" /> Ask AI Business Assistant
          </button>
        </section>
      </div>

      {/* Recent Orders Table */}
      <section className="overflow-hidden rounded-3xl border border-[#DDD8CC] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#ECE8DE] px-5 py-4">
          <h2 className="font-display text-lg font-bold text-[#1B3B28]">Recent Incoming Orders</h2>
          <Link href="/artisan/orders" className="text-xs font-bold text-[#C96A49] hover:underline">
            View all →
          </Link>
        </div>
        {orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5B655D]">
            No orders assigned to your artisan account yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-[#F6F4EE] text-xs font-bold uppercase text-[#5B655D]">
                <tr>
                  <th className="px-5 py-3">Order #</th>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="even:bg-[#FAF8F4]">
                    <td className="px-5 py-3 font-mono text-xs font-bold text-[#1F3A5F]">{o.order_number}</td>
                    <td className="px-5 py-3 font-semibold text-[#1B3B28]">{o.product?.title_en || o.product_id}</td>
                    <td className="px-5 py-3 text-xs text-[#5B655D]">{o.customer_name}</td>
                    <td className="px-5 py-3 font-bold">₹{Number(o.total_amount).toLocaleString("en-IN")}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-[#E8F2EC] px-2.5 py-0.5 text-xs font-bold capitalize text-[#1B3B28]">
                        {o.status.replace(/_/g, " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Product Performance Snapshot */}
      <section className="overflow-hidden rounded-3xl border border-[#DDD8CC] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#ECE8DE] px-5 py-4">
          <h2 className="font-display text-lg font-bold text-[#1B3B28]">Product Performance</h2>
          <Link href="/artisan/products" className="text-xs font-bold text-[#1B3B28] hover:underline">
            Manage catalogue →
          </Link>
        </div>
        {products.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5B655D]">
            No products listed yet. Use <strong>Quick Add Product</strong> above to create your first listing.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-[#F6F4EE] text-xs font-bold uppercase text-[#5B655D]">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {products.slice(0, 6).map((p) => (
                  <tr key={p.id} className="even:bg-[#FAF8F4]">
                    <td className="px-5 py-3 font-semibold text-[#1B3B28]">{p.title_en}</td>
                    <td className="px-5 py-3 text-xs text-[#5B655D]">{p.category}</td>
                    <td className="px-5 py-3 font-bold text-[#C96A49]">
                      ₹{Number(p.artisan_final_price ?? p.price_min).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-[#E8F2EC] px-2.5 py-0.5 text-xs font-bold capitalize text-[#1B3B28]">
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </ArtisanPortalLayout>
  );
}
