"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  MapPin,
  Mic,
  Package,
  ShoppingBag,
  Store,
  UserPlus,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getPagesText } from "@/lib/i18n/pages-strings";
import { ArtisanVerificationCard } from "@/components/ArtisanVerificationCard";
import type {
  Artisan,
  BulkEnquiryWithProduct,
  DeliveryStatus,
  EnquiryWithProduct,
  LanguageCode,
  OrderStatus,
  OrderWithDetails,
  Product,
  UserRole,
} from "@/lib/types";

const ORDER_STATUSES: OrderStatus[] = [
  "placed",
  "confirmed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const DELIVERY_STAGES: DeliveryStatus[] = [
  "packed",
  "dispatched",
  "in_transit",
  "out_for_delivery",
  "delivered",
];

function statusLabel(status: OrderStatus, lang: LanguageCode): string {
  return getPagesText(lang).orderStatus[status] || status;
}

function statusPillClass(status: string): string {
  switch (status) {
    case "delivered":
    case "confirmed":
      return "bg-[#2C5E3B]/15 text-[#2C5E3B]";
    case "shipped":
    case "out_for_delivery":
    case "quoted":
      return "bg-[#1F3A5F]/15 text-[#1F3A5F]";
    case "declined":
      return "bg-red-100 text-red-700";
    default:
      return "bg-[#C98A1A]/20 text-[#7A5109]";
  }
}

interface DashboardClientProps {
  user: { phone: string; role: UserRole; full_name: string };
  artisan: Artisan | null;
  products: Product[];
  orders: OrderWithDetails[];
  enquiries: EnquiryWithProduct[];
  bulkEnquiries: BulkEnquiryWithProduct[];
}

export function DashboardClient({
  user,
  artisan,
  products,
  orders: initialOrders,
  enquiries,
  bulkEnquiries,
}: DashboardClientProps) {
  const { lang, speak } = useApp();
  const isKn = lang === "kn-IN";

  const [orders, setOrders] = useState<OrderWithDetails[]>(initialOrders);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState("");
  const [partnerDrafts, setPartnerDrafts] = useState<Record<string, string>>({});
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>({});
  const [otpDrafts, setOtpDrafts] = useState<Record<string, string>>({});

  const handleDeliveryUpdate = async (orderId: string, deliveryStatus: DeliveryStatus) => {
    setUpdatingId(orderId);
    setUpdateError("");
    try {
      const res = await fetch(`/api/orders/${orderId}/delivery`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          delivery_status: deliveryStatus,
          delivery_partner: partnerDrafts[orderId],
          tracking_number: trackingDrafts[orderId],
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { order?: OrderWithDetails; error?: string };
      if (!res.ok || !data.order) {
        setUpdateError(data.error || "Could not update delivery details.");
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...data.order } : o)));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleVerifyOtp = async (orderId: string) => {
    setUpdatingId(orderId);
    setUpdateError("");
    try {
      const res = await fetch(`/api/orders/${orderId}/delivery`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verify_otp: otpDrafts[orderId] || "" }),
      });
      const data = (await res.json().catch(() => ({}))) as { order?: OrderWithDetails; error?: string };
      if (!res.ok || !data.order) {
        setUpdateError(data.error || "Invalid delivery OTP.");
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...data.order } : o)));
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePaymentUpdate = async (orderId: string, nextStatus: "paid" | "failed") => {
    setUpdatingId(orderId);
    setUpdateError("");
    try {
      const res = await fetch(`/api/orders/${orderId}/payment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_status: nextStatus }),
      });
      const data = (await res.json().catch(() => ({}))) as { order?: OrderWithDetails; error?: string };
      if (!res.ok || !data.order) {
        setUpdateError(data.error || "Could not update payment status.");
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...data.order } : o)));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOrderStatusUpdate = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingId(orderId);
    setUpdateError("");
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setUpdateError(d.error || "Could not update order status.");
        return;
      }
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: nextStatus, updated_at: new Date().toISOString() } : o
        )
      );
      void speak(
        `${getPagesText(lang).orderStatus[nextStatus]}`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (user.role === "customer") {
    return (
      <div className="space-y-6">
        <header className="flex flex-col gap-4 rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#1F3A5F]">
              {isKn ? "ಗ್ರಾಹಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್" : "Customer Dashboard"}
            </p>
            <h1 className="font-display text-3xl font-bold text-[#2B1D14]">
              {user.full_name || user.phone}
            </h1>
            <p className="text-sm text-[#685547]">+91 {user.phone}</p>
          </div>
          <Link
            href="/marketplace"
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#B85A3A] px-6 text-base font-bold text-white shadow hover:bg-[#974327]"
          >
            <Store className="h-4 w-4" aria-hidden="true" />
            <span>{isKn ? "ಮಾರುಕಟ್ಟೆ ನೋಡಿ" : "Browse Marketplace"}</span>
          </Link>
        </header>

        {/* Customer Orders */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-[#2B1D14]">
              {isKn ? "ನನ್ನ ಆರ್ಡರ್‌ಗಳು" : "My Orders"} ({orders.length})
            </h2>
            <Link
              href="/orders"
              className="text-sm font-bold text-[#1F3A5F] hover:underline"
            >
              {isKn ? "ಎಲ್ಲಾ ನೋಡಿ →" : "View all →"}
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#685547]/60" />
              <p className="mt-2 font-semibold text-[#685547]">
                {isKn ? "ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್ ಮಾಡಿಲ್ಲ." : "You have not placed any orders yet."}
              </p>
              <Link
                href="/marketplace"
                className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#1F3A5F] px-6 text-sm font-bold text-white"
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
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusPillClass(ord.status)}`}
                        >
                          {statusLabel(ord.status, lang)}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#2B1D14]">{title}</h3>
                      <p className="text-xs text-[#685547]">
                        {isKn ? "ಪ್ರಮಾಣ" : "Qty"}: {ord.quantity} · ₹
                        {Number(ord.total_amount).toLocaleString("en-IN")}
                        {ord.artisan ? ` · ${ord.artisan.name}` : ""}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-[#B85A3A]">
                      {isKn ? "ಟ್ರ್ಯಾಕ್ ಮಾಡಿ" : "Track Order"}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Customer Enquiries */}
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#2B1D14]">
            {isKn ? "ನನ್ನ ವಿಚಾರಣೆಗಳು" : "My Enquiries"} ({enquiries.length + bulkEnquiries.length})
          </h2>
          {enquiries.length + bulkEnquiries.length === 0 ? (
            <p className="rounded-3xl border border-[#E5DACA] bg-white p-6 text-sm text-[#685547]">
              {isKn ? "ಯಾವುದೇ ವಿಚಾರಣೆಗಳಿಲ್ಲ." : "No enquiries yet."}
            </p>
          ) : (
            <div className="space-y-2">
              {enquiries.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5DACA] bg-white p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-[#2B1D14]">
                      {e.product ? (isKn ? e.product.title_kn : e.product.title_en) : e.product_id}
                    </p>
                    <p className="text-xs text-[#685547]">{e.message}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusPillClass(e.status)}`}>
                    {e.status}
                  </span>
                </div>
              ))}
              {bulkEnquiries.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5DACA] bg-white p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-[#2B1D14]">
                      {b.product ? (isKn ? b.product.title_kn : b.product.title_en) : b.product_id}{" "}
                      <span className="text-xs font-semibold text-[#1F3A5F]">
                        (Bulk · {b.quantity} {b.unit})
                      </span>
                    </p>
                    <p className="text-xs text-[#685547]">{b.note || "Bulk enquiry"}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusPillClass(b.status)}`}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // Artisan Dashboard
  return (
    <div className="space-y-7">
      <header className="rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-[#B85A3A]">
          {isKn ? "ಕಲಾವಿದ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್" : "Artisan Dashboard"}
        </p>

        {artisan ? (
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <img
                src={artisan.profile_photo_url}
                alt={artisan.name}
                loading="lazy"
                className="h-16 w-16 shrink-0 rounded-full border-2 border-[#E5DACA] object-cover"
              />
              <div>
                <h1 className="font-display text-2xl font-bold text-[#2B1D14]">
                  {artisan.name}
                </h1>
                <p className="text-sm font-semibold text-[#B85A3A]">{artisan.craft}</p>
                <p className="flex flex-wrap items-center gap-3 text-xs text-[#685547]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {artisan.place}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" />
                    {artisan.experience} {isKn ? "ವರ್ಷ" : "yrs"}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href={`/artisan/${artisan.id}`}
                className="inline-flex min-h-12 items-center rounded-full border-2 border-[#1F3A5F] px-5 text-sm font-bold text-[#1F3A5F]"
              >
                {isKn ? "ಸಾರ್ವಜನಿಕ ಪ್ರೊಫೈಲ್" : "Public Profile"}
              </Link>
              <Link
                href="/sell"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#B85A3A] px-5 text-sm font-bold text-white"
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
                {isKn ? "ಉತ್ಪನ್ನ ಸೇರಿಸಿ" : "Add Product"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-3 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#C98A1A]/40 bg-[#FFF8EB] p-5 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-xl font-bold text-[#2B1D14]">
                {user.full_name || "Welcome to Kalaasetu"}
              </h1>
              <p className="mt-1 text-sm text-[#685547]">
                {isKn
                  ? "ನಿಮ್ಮ ಕಲೆಯನ್ನು ಪ್ರದರ್ಶಿಸಲು ಧ್ವನಿ ಮೂಲಕ ಕಲಾವಿದ ಪ್ರೊಫೈಲ್ ರಚಿಸಿ."
                  : "Finish setting up your voice-first artisan profile to start receiving orders."}
              </p>
            </div>
            <Link
              href="/onboarding"
              className="inline-flex min-h-14 shrink-0 items-center gap-2 rounded-full bg-[#B85A3A] px-6 text-base font-bold text-white shadow hover:bg-[#974327]"
            >
              <UserPlus className="h-5 w-5" aria-hidden="true" />
              {isKn ? "ಕಲಾವಿದ ಪ್ರೊಫೈಲ್ ರಚಿಸಿ" : "Create an artisan profile"}
            </Link>
          </div>
        )}
      </header>

      {updateError && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-700">
          {updateError}
        </div>
      )}

      {/* Artisan Identity Proof Upload Card (always visible for artisan accounts) */}
      <ArtisanVerificationCard
        artisanId={artisan?.id}
        initialStatus={artisan?.verification_status || "not_submitted"}
        initialNote={artisan?.verification_note || null}
        hasIdProof={Boolean(artisan?.verification_status && artisan.verification_status !== "pending")}
      />

      {/* Incoming Buyer Orders (delivery, payment & OTP controls) */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#2B1D14]">
          {isKn ? "ಬಂದಿರುವ ಆರ್ಡರ್‌ಗಳು" : "Incoming Orders"} ({orders.length})
        </h2>

        {orders.length === 0 ? (
          <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center text-sm text-[#685547]">
            {isKn ? "ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್ ಬಂದಿಲ್ಲ." : "No orders received yet."}
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((ord) => {
              const title = ord.product
                ? isKn
                  ? ord.product.title_kn
                  : ord.product.title_en
                : ord.product_id;
              const pm = String(ord.payment_method || "cod").toLowerCase();
              const ps = String(ord.payment_status || "pending").toLowerCase();
              return (
                <div
                  key={ord.id}
                  className="space-y-3 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/orders/${ord.id}`}
                          className="font-mono text-xs font-bold text-[#1F3A5F] hover:underline"
                        >
                          {ord.order_number}
                        </Link>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusPillClass(ord.status)}`}>
                          {statusLabel(ord.status, lang)}
                        </span>
                        <span className="rounded-full border border-[#E5DACA] bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#685547]">
                          {pm === "upi_qr" ? "UPI QR" : "COD"} · {ps.replace(/_/g, " ")}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#2B1D14]">{title}</h3>
                      <p className="text-xs text-[#685547]">
                        {ord.customer_name} (+91 {ord.customer_phone}) ·{" "}
                        {isKn ? "ಪ್ರಮಾಣ" : "Qty"}: {ord.quantity} ·{" "}
                        <strong>₹{Number(ord.total_amount).toLocaleString("en-IN")}</strong>
                        {ord.upi_utr ? ` · UTR: ${ord.upi_utr}` : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/orders/${ord.id}`}
                        className="inline-flex min-h-10 items-center rounded-full border border-[#E5DACA] bg-[#FAF6F0] px-4 text-xs font-bold text-[#2B1D14]"
                      >
                        {isKn ? "ಟ್ರ್ಯಾಕಿಂಗ್ ನೋಡಿ" : "View Tracking"}
                      </Link>
                      {ps !== "paid" && ord.status !== "cancelled" && (
                        <>
                          <button
                            type="button"
                            disabled={updatingId === ord.id}
                            onClick={() => void handlePaymentUpdate(ord.id, "paid")}
                            className="inline-flex min-h-10 items-center rounded-full bg-[#2C5E3B] px-3.5 text-xs font-bold text-white disabled:opacity-50"
                          >
                            Mark Paid
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === ord.id}
                            onClick={() => void handlePaymentUpdate(ord.id, "failed")}
                            className="inline-flex min-h-10 items-center rounded-full border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700 disabled:opacity-50"
                          >
                            Failed
                          </button>
                        </>
                      )}
                      <select
                        aria-label="Update order status"
                        value={ord.status}
                        disabled={updatingId === ord.id}
                        onChange={(e) =>
                          void handleOrderStatusUpdate(ord.id, e.target.value as OrderStatus)
                        }
                        className="min-h-10 rounded-full border-2 border-[#1F3A5F] bg-white px-3.5 text-xs font-bold text-[#1F3A5F] disabled:opacity-50"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {statusLabel(st, lang)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {ord.status !== "cancelled" && (
                    <div className="grid grid-cols-1 gap-2 border-t border-[#F1E9DD] pt-3 sm:grid-cols-4">
                      <input
                        type="text"
                        placeholder={ord.delivery_partner || "Delivery partner (e.g. India Post)"}
                        value={partnerDrafts[ord.id] ?? ord.delivery_partner ?? ""}
                        onChange={(e) => setPartnerDrafts((p) => ({ ...p, [ord.id]: e.target.value }))}
                        className="min-h-10 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-xs"
                      />
                      <input
                        type="text"
                        placeholder={ord.tracking_number || "Tracking number"}
                        value={trackingDrafts[ord.id] ?? ord.tracking_number ?? ""}
                        onChange={(e) => setTrackingDrafts((p) => ({ ...p, [ord.id]: e.target.value }))}
                        className="min-h-10 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 font-mono text-xs"
                      />
                      <select
                        aria-label="Delivery stage"
                        value={ord.delivery_status || "packed"}
                        disabled={updatingId === ord.id}
                        onChange={(e) =>
                          void handleDeliveryUpdate(ord.id, e.target.value as DeliveryStatus)
                        }
                        className="min-h-10 rounded-xl border border-[#2C5E3B]/40 bg-white px-3 text-xs font-bold text-[#2C5E3B]"
                      >
                        {DELIVERY_STAGES.map((ds) => (
                          <option key={ds} value={ds}>
                            Delivery: {ds.replace(/_/g, " ")}
                          </option>
                        ))}
                      </select>
                      {ord.delivery_otp_verified ? (
                        <span className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#2C5E3B]/15 px-3 text-xs font-bold text-[#2C5E3B]">
                          OTP Verified ✓
                        </span>
                      ) : ord.delivery_otp ? (
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="4-digit OTP"
                            value={otpDrafts[ord.id] || ""}
                            onChange={(e) => setOtpDrafts((p) => ({ ...p, [ord.id]: e.target.value }))}
                            className="min-h-10 w-full rounded-xl border border-[#E5DACA] bg-white px-2.5 font-mono text-xs"
                          />
                          <button
                            type="button"
                            disabled={updatingId === ord.id}
                            onClick={() => void handleVerifyOtp(ord.id)}
                            className="shrink-0 rounded-xl bg-[#1F3A5F] px-3 text-xs font-bold text-white"
                          >
                            Verify
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#FAF6F0] px-2 text-[11px] text-[#685547]">
                          OTP generated on dispatch
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Artisan Products */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#2B1D14]">
            {isKn ? "ನಿಮ್ಮ ಉತ್ಪನ್ನಗಳು" : "Your Products"} ({products.length})
          </h2>
          <Link href="/sell" className="text-sm font-bold text-[#B85A3A] hover:underline">
            {isKn ? "+ ಹೊಸ ಉತ್ಪನ್ನ" : "+ New listing"}
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center text-sm text-[#685547]">
            {isKn ? "ಇನ್ನೂ ಯಾವುದೇ ಉತ್ಪನ್ನಗಳಿಲ್ಲ." : "No products listed yet."}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((prod) => (
              <Link
                key={prod.id}
                href={`/product/${prod.id}`}
                className="flex items-center gap-3 rounded-2xl border border-[#E5DACA] bg-white p-3.5 shadow-sm transition hover:border-[#B85A3A]"
              >
                <img
                  src={prod.images?.[0] || "/images/crafts/indigo-saree.svg"}
                  alt={isKn ? prod.title_kn : prod.title_en}
                  loading="lazy"
                  className="h-16 w-16 shrink-0 rounded-xl border border-[#E5DACA] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#2B1D14]">
                    {isKn ? prod.title_kn : prod.title_en}
                  </p>
                  <p className="text-xs font-semibold text-[#1F3A5F]">
                    {prod.artisan_final_price
                      ? `₹${Number(prod.artisan_final_price).toLocaleString("en-IN")}`
                      : `₹${prod.price_min.toLocaleString("en-IN")}–₹${prod.price_max.toLocaleString("en-IN")}`}
                  </p>
                  <span
                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${statusPillClass(prod.status)}`}
                  >
                    {prod.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Incoming Enquiries (Single + Bulk) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#2B1D14]">
            {isKn ? "ವಿಚಾರಣೆಗಳು (ಸಾಮಾನ್ಯ + ಬಲ್ಕ್)" : "Enquiries (Single + Bulk)"} (
            {enquiries.length + bulkEnquiries.length})
          </h2>
          <Link href="/enquiries" className="text-sm font-bold text-[#1F3A5F] hover:underline">
            {isKn ? "ನಿರ್ವಹಿಸಿ →" : "Manage →"}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {enquiries.slice(0, 6).map((e) => (
            <div
              key={e.id}
              className="rounded-2xl border border-[#E5DACA] bg-white p-4 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#685547]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#2C5E3B]" /> Single
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusPillClass(e.status)}`}>
                  {e.status}
                </span>
              </div>
              <p className="text-sm font-bold text-[#2B1D14]">
                {e.product ? (isKn ? e.product.title_kn : e.product.title_en) : e.product_id}
              </p>
              <p className="text-xs text-[#685547]">
                +91 {e.buyer_phone} · {e.message}
              </p>
            </div>
          ))}
          {bulkEnquiries.slice(0, 6).map((b) => (
            <div
              key={b.id}
              className="rounded-2xl border border-[#E5DACA] bg-white p-4 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1F3A5F]">
                  <Package className="h-3.5 w-3.5" /> Bulk ({b.quantity} {b.unit})
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusPillClass(b.status)}`}>
                  {b.status}
                </span>
              </div>
              <p className="text-sm font-bold text-[#2B1D14]">
                {b.product ? (isKn ? b.product.title_kn : b.product.title_en) : b.product_id}
              </p>
              <p className="text-xs text-[#685547]">
                +91 {b.buyer_phone} {b.note ? `· ${b.note}` : ""}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
