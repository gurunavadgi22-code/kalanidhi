"use client";

import Link from "next/link";
import { ArrowLeft, Check, ExternalLink, MapPin, PackageCheck, Truck } from "lucide-react";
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

export function OrderTrackingClient({ order }: { order: OrderWithDetails }) {
  const { lang } = useApp();
  const isKn = lang === "kn-IN";

  const currentIdx = Math.max(
    0,
    STAGES.findIndex((s) => s.key === order.status)
  );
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
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2C5E3B]/15 px-3.5 py-1 text-xs font-bold text-[#2C5E3B]">
          {order.status === "delivered" ? (
            <PackageCheck className="h-3.5 w-3.5" />
          ) : (
            <Truck className="h-3.5 w-3.5" />
          )}
          {isKn ? currentStage.kn : currentStage.en}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Card: Order Number + 5-step vertical timeline + 2-col details grid */}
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

          {/* Vertical 5-step timeline */}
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
                    {completed ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-current" />
                    )}
                  </span>

                  <div className="flex-1 pb-1">
                    <p
                      className={`text-base font-bold ${
                        completed || active ? "text-[#2B1D14]" : "text-[#9A897B]"
                      }`}
                    >
                      {isKn ? stage.kn : stage.en}
                    </p>
                    <p className="text-xs text-[#685547]">
                      {idx === 0
                        ? formatDateTime(order.created_at)
                        : idx === currentIdx
                          ? `${isKn ? "ನವೀಕರಿಸಲಾಗಿದೆ" : "Updated"}: ${formatDateTime(order.updated_at)}`
                          : idx < currentIdx
                            ? isKn
                              ? "ಪೂರ್ಣಗೊಂಡಿದೆ"
                              : "Completed"
                            : isKn
                              ? "ಬಾಕಿ ಇದೆ"
                              : "Pending"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* 2-column Details Grid */}
          <dl className="grid grid-cols-1 gap-3 border-t border-[#EFE5D8] pt-5 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#FAF6F0] p-3.5 border border-[#E5DACA]">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-[#685547]">
                {isKn ? "ಉತ್ಪನ್ನ" : "Product"}
              </dt>
              <dd className="mt-0.5 text-sm font-bold text-[#2B1D14]">{productTitle}</dd>
            </div>

            <div className="rounded-2xl bg-[#FAF6F0] p-3.5 border border-[#E5DACA]">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-[#685547]">
                {isKn ? "ಪ್ರಮಾಣ" : "Quantity"}
              </dt>
              <dd className="mt-0.5 text-sm font-bold text-[#2B1D14]">{order.quantity}</dd>
            </div>

            <div className="rounded-2xl bg-[#FAF6F0] p-3.5 border border-[#E5DACA]">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-[#685547]">
                {isKn ? "ಒಟ್ಟು ಮೊತ್ತ" : "Total"}
              </dt>
              <dd className="mt-0.5 text-base font-extrabold text-[#1F3A5F]">
                ₹{Number(order.total_amount).toLocaleString("en-IN")}
              </dd>
            </div>

            <div className="rounded-2xl bg-[#FAF6F0] p-3.5 border border-[#E5DACA]">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-[#685547]">
                {isKn ? "ಗ್ರಾಹಕ" : "Customer"}
              </dt>
              <dd className="mt-0.5 text-sm font-bold text-[#2B1D14]">
                {order.customer_name} · +91 {order.customer_phone}
              </dd>
            </div>

            <div className="rounded-2xl bg-[#FAF6F0] p-3.5 border border-[#E5DACA]">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-[#685547]">
                {isKn ? "ಕಲಾವಿದರು" : "Artisan"}
              </dt>
              <dd className="mt-0.5 text-sm font-bold text-[#2B1D14]">
                {order.artisan?.name || order.artisan_id}
              </dd>
            </div>

            <div className="rounded-2xl bg-[#FAF6F0] p-3.5 border border-[#E5DACA]">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-[#685547]">
                {isKn ? "ಪ್ರದೇಶ" : "Area"}
              </dt>
              <dd className="mt-0.5 text-sm font-bold text-[#2B1D14]">
                {order.delivery_address || order.artisan?.place || "Belagavi"}
              </dd>
            </div>

            <div className="rounded-2xl bg-[#FAF6F0] p-3.5 border border-[#E5DACA]">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-[#685547]">
                {isKn ? "ಸ್ಥಿತಿ" : "Status"}
              </dt>
              <dd className="mt-0.5 text-sm font-bold text-[#2C5E3B]">
                {isKn ? currentStage.kn : currentStage.en}
              </dd>
            </div>

            <div className="rounded-2xl bg-[#FAF6F0] p-3.5 border border-[#E5DACA]">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-[#685547]">
                {isKn ? "ಸಂಭವನೀಯ ತಲುಪಿಸುವ ದಿನಾಂಕ" : "Likely delivery"}
              </dt>
              <dd className="mt-0.5 text-sm font-bold text-[#2B1D14]">
                {formatDate(order.likely_delivery_date)}
              </dd>
            </div>
          </dl>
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
              <iframe
                title="Delivery location map"
                src={osmEmbedUrl}
                className="h-64 w-full border-0 sm:h-72"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8CBB8] bg-[#FAF6F0] p-6 text-center">
              <MapPin className="h-8 w-8 text-[#B85A3A]" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold text-[#2B1D14]">
                {order.delivery_address ||
                  (isKn ? "ವಿಳಾಸ ನೀಡಲಾಗಿಲ್ಲ" : "No delivery address coordinates provided")}
              </p>
              <p className="mt-1 text-xs text-[#685547]">
                {isKn
                  ? "ಕಲಾವಿದರು WhatsApp ನಲ್ಲಿ ತಲುಪಿಸುವ ವಿವರ ಹಂಚಿಕೊಳ್ಳುತ್ತಾರೆ."
                  : "The artisan will confirm exact drop details over WhatsApp."}
              </p>
            </div>
          )}

          <div className="space-y-1.5 rounded-2xl bg-[#FAF6F0] p-4 border border-[#E5DACA] text-xs text-[#685547]">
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
