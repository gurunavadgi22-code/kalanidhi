"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Check,
  Copy,
  ExternalLink,
  KeyRound,
  Loader2,
  MapPin,
  PackageCheck,
  QrCode,
  Truck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { OrderStatus, OrderWithDetails } from "@/lib/types";

const STAGES: Array<{ key: OrderStatus; en: string; kn: string }> = [
  { key: "placed", en: "Order placed", kn: "ಆರ್ಡರ್ ಮಾಡಲಾಗಿದೆ" },
  { key: "confirmed", en: "Confirmed", kn: "ದೃಢಪಡಿಸಲಾಗಿದೆ" },
  { key: "shipped", en: "Shipped", kn: "ಕಳುಹಿಸಲಾಗಿದೆ" },
  { key: "out_for_delivery", en: "Out for delivery", kn: "ತಲುಪಿಸಲು ಹೊರಟಿದೆ" },
  { key: "delivered", en: "Delivered", kn: "ತಲುಪಿಸಲಾಗಿದೆ" },
];

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function paymentStatusBadge(status: string): { label: string; cls: string } {
  const s = status.toLowerCase();
  if (s === "paid") return { label: "Paid", cls: "bg-[#2C5E3B]/15 text-[#2C5E3B]" };
  if (s === "verification_pending")
    return { label: "Verification Pending", cls: "bg-[#1F3A5F]/15 text-[#1F3A5F]" };
  if (s === "failed") return { label: "Failed", cls: "bg-red-100 text-red-700" };
  return { label: "Pending", cls: "bg-amber-100 text-amber-800" };
}

interface UpiQrResponse {
  configured: boolean;
  upiId?: string;
  payeeName?: string;
  amount: number;
  orderNumber: string;
  upiUri?: string;
  qrDataUrl?: string;
  error?: string;
}

export function OrderTrackingClient({ order: initialOrder }: { order: OrderWithDetails }) {
  const { lang } = useApp();
  const isKn = lang === "kn-IN";

  const [order, setOrder] = useState<OrderWithDetails>(initialOrder);
  const [upiQr, setUpiQr] = useState<UpiQrResponse | null>(null);
  const [utrInput, setUtrInput] = useState(initialOrder.upi_utr || "");
  const [busyUpi, setBusyUpi] = useState(false);
  const [upiMsg, setUpiMsg] = useState("");
  const [upiErr, setUpiErr] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [busyCancel, setBusyCancel] = useState(false);
  const [cancelErr, setCancelErr] = useState("");

  const pm = String(order.payment_method || "cod").toLowerCase();
  const ps = String(order.payment_status || "pending").toLowerCase();
  const isUpi = pm === "upi_qr" || pm === "online_upi" || pm === "online";
  const isCancelled = order.status === "cancelled";
  const canCancel = !isCancelled && (order.status === "placed" || order.status === "confirmed");
  const showOtp =
    Boolean(order.delivery_otp) &&
    (order.delivery_status === "out_for_delivery" ||
      order.delivery_status === "delivered" ||
      order.status === "out_for_delivery" ||
      order.status === "delivered");

  useEffect(() => {
    if (isUpi && ps !== "paid" && !isCancelled) {
      fetch(`/api/orders/${order.id}/upi-qr`, { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => setUpiQr(d as UpiQrResponse))
        .catch(() => {});
    }
  }, [isUpi, ps, isCancelled, order.id]);

  const handleSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpiErr("");
    setUpiMsg("");
    setBusyUpi(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/upi-paid`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ utr: utrInput }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        order?: OrderWithDetails;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setUpiErr(data.error || "Could not submit UTR.");
        return;
      }
      setOrder((prev) => ({ ...prev, ...data.order, payment_status: "verification_pending", upi_utr: utrInput.trim() }));
      setUpiMsg("UTR submitted! Your payment is now pending verification by artisan/admin.");
    } finally {
      setBusyUpi(false);
    }
  };

  const handleCancelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCancelErr("");
    setBusyCancel(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: cancelReason || "Cancelled before dispatch" }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        order?: OrderWithDetails;
        admin_commission_amount?: number;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setCancelErr(data.error || "Could not cancel order. Please log in first.");
        return;
      }
      setOrder((prev) => ({
        ...prev,
        ...data.order,
        status: "cancelled",
        admin_commission_amount: data.admin_commission_amount ?? data.order?.admin_commission_amount ?? 0,
      }));
      setShowCancel(false);
    } finally {
      setBusyCancel(false);
    }
  };

  const currentIdx = Math.max(0, STAGES.findIndex((s) => s.key === order.status));
  const currentStage = STAGES[currentIdx] || STAGES[0];
  const productTitle = order.product
    ? isKn
      ? order.product.title_kn
      : order.product.title_en
    : order.product_id;

  const hasCoords =
    typeof order.delivery_lat === "number" &&
    Number.isFinite(order.delivery_lat) &&
    typeof order.delivery_lng === "number" &&
    Number.isFinite(order.delivery_lng);

  const osmEmbedUrl = hasCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${order.delivery_lng! - 0.025}%2C${order.delivery_lat! - 0.02}%2C${order.delivery_lng! + 0.025}%2C${order.delivery_lat! + 0.02}&layer=mapnik&marker=${order.delivery_lat}%2C${order.delivery_lng}`
    : null;

  const openMapsUrl = hasCoords
    ? `https://www.openstreetmap.org/?mlat=${order.delivery_lat}&mlon=${order.delivery_lng}#map=15/${order.delivery_lat}/${order.delivery_lng}`
    : order.delivery_address
      ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(order.delivery_address)}`
      : null;

  const payBadge = paymentStatusBadge(ps);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/orders"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#685547] hover:text-[#2B1D14]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {isKn ? "ನನ್ನ ಆರ್ಡರ್‌ಗಳಿಗೆ ಹಿಂತಿರುಗಿ" : "Back to My Orders"}
        </Link>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
            isCancelled
              ? "bg-red-100 text-red-700"
              : "bg-[#2C5E3B]/15 text-[#2C5E3B]"
          }`}
        >
          {isCancelled ? (
            <Ban className="h-3.5 w-3.5" />
          ) : order.status === "delivered" ? (
            <PackageCheck className="h-3.5 w-3.5" />
          ) : (
            <Truck className="h-3.5 w-3.5" />
          )}
          {isCancelled ? (isKn ? "ರದ್ದಾಗಿದೆ" : "Cancelled") : isKn ? currentStage.kn : currentStage.en}
        </span>
      </div>

      {/* Direct UPI QR Payment Card (when buyer selected upi_qr & not yet paid) */}
      {isUpi && ps !== "paid" && !isCancelled && (
        <section className="rounded-[2rem] border-2 border-[#1F3A5F]/40 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[#1F3A5F]">
              <QrCode className="h-6 w-6" />
              Direct UPI QR Payment
            </h2>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${payBadge.cls}`}>
              {payBadge.label}
            </span>
          </div>

          {!upiQr ? (
            <p className="flex items-center gap-2 text-sm text-[#685547]">
              <Loader2 className="h-4 w-4 animate-spin" /> Generating UPI QR code...
            </p>
          ) : !upiQr.configured ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
              {upiQr.error}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
              <div className="flex flex-col items-center gap-2 md:col-span-5">
                {upiQr.qrDataUrl && (
                  <img
                    src={upiQr.qrDataUrl}
                    alt={`UPI QR for order ${order.order_number}`}
                    className="h-56 w-56 rounded-2xl border border-[#E5DACA] bg-white p-2 shadow"
                  />
                )}
                <p className="text-sm font-extrabold text-[#1F3A5F]">
                  ₹{Number(order.total_amount).toLocaleString("en-IN")}
                </p>
              </div>

              <div className="space-y-4 md:col-span-7">
                <div className="rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-3.5 text-sm">
                  <p className="text-xs font-bold uppercase text-[#685547]">Pay to UPI ID</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#2B1D14]">{upiQr.upiId}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(upiQr.upiId || "");
                        setCopiedUpi(true);
                        setTimeout(() => setCopiedUpi(false), 2000);
                      }}
                      className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[#E5DACA] bg-white px-3 text-xs font-bold text-[#1F3A5F]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copiedUpi ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>

                {upiErr && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">{upiErr}</p>}
                {upiMsg && <p role="status" className="rounded-xl bg-[#EEF6F0] p-3 text-xs font-semibold text-[#2C5E3B]">{upiMsg}</p>}

                <form onSubmit={handleSubmitUtr} className="space-y-3">
                  <label className="block space-y-1 text-sm font-bold text-[#2B1D14]">
                    <span>Enter UPI UTR / Transaction Reference</span>
                    <input
                      required
                      type="text"
                      value={utrInput}
                      onChange={(e) => setUtrInput(e.target.value)}
                      placeholder="e.g. 435812904512"
                      className="min-h-12 w-full rounded-xl border-2 border-[#E5DACA] bg-white px-3.5 font-mono text-base"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={busyUpi}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1F3A5F] px-6 text-sm font-bold text-white shadow disabled:opacity-60"
                  >
                    {busyUpi ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    I&apos;ve Paid — Submit UTR
                  </button>
                </form>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Delivery OTP Banner (ONLY visible to buyer after out_for_delivery!) */}
      {showOtp && !isCancelled && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-[#2C5E3B] bg-[#EEF6F0] p-5">
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2C5E3B]">
              <KeyRound className="h-4 w-4" /> Delivery OTP (Demo OTP — no paid SMS)
            </p>
            <p className="text-sm text-[#2B1D14]">
              {order.delivery_otp_verified
                ? "Delivery OTP verified! Package delivered safely."
                : "Share this 4-digit OTP with your delivery partner when receiving your order."}
            </p>
          </div>
          <span className="rounded-2xl border border-[#2C5E3B]/30 bg-white px-5 py-2.5 font-mono text-3xl font-extrabold tracking-widest text-[#1B3B28]">
            {order.delivery_otp}
          </span>
        </section>
      )}

      {/* Cancelled Order Summary */}
      {isCancelled && (
        <section className="rounded-3xl border-2 border-red-200 bg-red-50 p-5 space-y-1.5 text-sm text-red-900">
          <p className="flex items-center gap-1.5 font-bold">
            <AlertTriangle className="h-4 w-4" /> Order Cancelled
          </p>
          <p>Reason: {order.cancellation_reason || "—"} · By: {order.cancelled_by || "user"}</p>
          <p className="text-xs">
            Cancelled at: {formatDateTime(order.cancelled_at)} · Recorded Admin Commission (15%):{" "}
            <strong>₹{Number(order.admin_commission_amount || 0).toLocaleString("en-IN")}</strong>
          </p>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Card: Order Number + Timeline + Details Grid */}
        <section className="space-y-6 rounded-[2rem] border border-[#E5DACA] bg-white p-6 shadow-sm lg:col-span-7 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFE5D8] pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#685547]">
                {isKn ? "ಆರ್ಡರ್ ಸಂಖ್ಯೆ" : "ORDER NUMBER"}
              </p>
              <h1 className="mt-1 break-all font-mono text-2xl font-extrabold text-[#1F3A5F] sm:text-3xl">
                {order.order_number}
              </h1>
            </div>
            <p className="text-xs font-semibold text-[#685547]">
              {isKn ? "ದಿನಾಂಕ" : "Placed"}: {formatDateTime(order.created_at)}
            </p>
          </div>

          {!isCancelled && (
            <ol className="relative space-y-5 pl-2" aria-label="Order tracking timeline">
              {STAGES.map((stage, idx) => {
                const completed = idx < currentIdx || (idx === currentIdx && order.status === "delivered");
                const active = idx === currentIdx && order.status !== "delivered";
                const isLast = idx === STAGES.length - 1;

                return (
                  <li key={stage.key} className="relative flex items-start gap-4">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[13px] top-8 h-[calc(100%+4px)] w-0.5 ${
                          idx < currentIdx ? "bg-[#2C5E3B]" : "bg-[#E5DACA]"
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                        completed
                          ? "border-[#2C5E3B] bg-[#2C5E3B] text-white"
                          : active
                            ? "border-[#B85A3A] bg-[#B85A3A] text-white ring-4 ring-[#B85A3A]/20"
                            : "border-[#D8CBB8] bg-[#FAF6F0] text-[#685547]"
                      }`}
                    >
                      {completed ? <Check className="h-4 w-4" aria-hidden="true" /> : <span className="h-2 w-2 rounded-full bg-current" />}
                    </span>

                    <div className="flex-1 pb-1">
                      <p className={`text-base font-bold ${completed || active ? "text-[#2B1D14]" : "text-[#9A897B]"}`}>
                        {isKn ? stage.kn : stage.en}
                      </p>
                      <p className="text-xs text-[#685547]">
                        {idx === 0
                          ? formatDateTime(order.created_at)
                          : idx === currentIdx
                            ? `${isKn ? "ನವೀಕರಿಸಲಾಗಿದೆ" : "Updated"}: ${formatDateTime(order.updated_at)}`
                            : idx < currentIdx
                              ? isKn ? "ಪೂರ್ಣಗೊಂಡಿದೆ" : "Completed"
                              : isKn ? "ಬಾಕಿ ಇದೆ" : "Pending"}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          <dl className="grid grid-cols-1 gap-3 border-t border-[#EFE5D8] pt-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-3.5">
              <dt className="text-[11px] font-bold uppercase text-[#685547]">Product</dt>
              <dd className="mt-0.5 text-sm font-bold text-[#2B1D14]">{productTitle}</dd>
            </div>
            <div className="rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-3.5">
              <dt className="text-[11px] font-bold uppercase text-[#685547]">Total ({order.quantity} qty)</dt>
              <dd className="mt-0.5 text-base font-extrabold text-[#1F3A5F]">
                ₹{Number(order.total_amount).toLocaleString("en-IN")}
              </dd>
            </div>
            <div className="rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-3.5">
              <dt className="text-[11px] font-bold uppercase text-[#685547]">Payment Method & Status</dt>
              <dd className="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="uppercase">{isUpi ? "Direct UPI QR" : "COD"}</span>
                <span className={`rounded-full px-2.5 py-0.5 ${payBadge.cls}`}>{payBadge.label}</span>
              </dd>
              {order.upi_utr && <p className="mt-1 font-mono text-[11px] text-[#685547]">UTR: {order.upi_utr}</p>}
            </div>
            <div className="rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-3.5">
              <dt className="text-[11px] font-bold uppercase text-[#685547]">Delivery Partner & Tracking</dt>
              <dd className="mt-0.5 text-sm font-bold text-[#2B1D14]">
                {order.delivery_partner || "Pending dispatch"}
                {order.tracking_number ? ` · ${order.tracking_number}` : ""}
              </dd>
              <p className="text-[11px] capitalize text-[#685547]">
                Stage: {(order.delivery_status || "packed").replace(/_/g, " ")}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-3.5">
              <dt className="text-[11px] font-bold uppercase text-[#685547]">Artisan</dt>
              <dd className="mt-0.5 text-sm font-bold text-[#2B1D14]">{order.artisan?.name || order.artisan_id}</dd>
            </div>
            <div className="rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-3.5">
              <dt className="text-[11px] font-bold uppercase text-[#685547]">Likely Delivery</dt>
              <dd className="mt-0.5 text-sm font-bold text-[#2B1D14]">{formatDate(order.likely_delivery_date)}</dd>
            </div>
          </dl>

          {/* Cancel Order before shipped */}
          {canCancel && (
            <div className="border-t border-[#EFE5D8] pt-4">
              {!showCancel ? (
                <button
                  type="button"
                  onClick={() => setShowCancel(true)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-red-300 bg-white px-5 text-xs font-bold text-red-700 hover:bg-red-50"
                >
                  <Ban className="h-4 w-4" /> Cancel Order (before shipment)
                </button>
              ) : (
                <form onSubmit={handleCancelOrder} className="space-y-3 rounded-2xl border border-red-200 bg-red-50 p-4">
                  <p className="text-xs font-bold text-red-800">
                    Cancelling records a 15% admin commission (₹{Math.round(Number(order.total_amount) * 0.15).toLocaleString("en-IN")}) on the order total (not charged online).
                  </p>
                  {cancelErr && <p className="text-xs font-semibold text-red-700">{cancelErr}</p>}
                  <input
                    type="text"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Reason for cancellation"
                    className="min-h-11 w-full rounded-xl border border-red-200 bg-white px-3 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={busyCancel}
                      className="inline-flex min-h-10 items-center rounded-full bg-red-700 px-5 text-xs font-bold text-white"
                    >
                      {busyCancel ? "Cancelling..." : "Confirm Cancel"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCancel(false)}
                      className="inline-flex min-h-10 items-center rounded-full border border-[#E5DACA] bg-white px-4 text-xs font-bold"
                    >
                      Keep Order
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </section>

        {/* Right Card: Free OpenStreetMap Delivery Location */}
        <aside className="flex flex-col gap-4 rounded-[2rem] border border-[#E5DACA] bg-white p-6 shadow-sm lg:col-span-5 sm:p-8">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[#B85A3A]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#2B1D14]">
              {isKn ? "ತಲುಪಿಸುವ ಸ್ಥಳ" : "Delivery location"}
            </h2>
          </div>

          {osmEmbedUrl ? (
            <div className="overflow-hidden rounded-2xl border border-[#E5DACA] bg-[#F1E9DD]">
              <iframe title="Delivery location map" src={osmEmbedUrl} className="h-64 w-full border-0 sm:h-72" loading="lazy" />
            </div>
          ) : (
            <div className="flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8CBB8] bg-[#FAF6F0] p-6 text-center">
              <MapPin className="h-8 w-8 text-[#B85A3A]" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold text-[#2B1D14]">
                {order.delivery_address || (isKn ? "ವಿಳಾಸ ನೀಡಲಾಗಿಲ್ಲ" : "No delivery address coordinates provided")}
              </p>
            </div>
          )}

          <div className="space-y-1.5 rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-4 text-xs text-[#685547]">
            <p className="font-bold text-[#2B1D14]">
              {order.delivery_address || order.artisan?.place || "Belagavi, Karnataka"}
            </p>
            {hasCoords && (
              <p className="font-mono">
                {order.delivery_lat!.toFixed(4)}, {order.delivery_lng!.toFixed(4)}
              </p>
            )}
          </div>

          {openMapsUrl && (
            <a
              href={openMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[#1F3A5F] bg-white px-5 text-sm font-bold text-[#1F3A5F] transition hover:bg-[#1F3A5F] hover:text-white"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              {isKn ? "ನಕ್ಷೆಯಲ್ಲಿ ತೆರೆಯಿರಿ" : "Open in maps"}
            </a>
          )}
        </aside>
      </div>
    </div>
  );
}
