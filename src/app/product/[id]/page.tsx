"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, MapPin, MessageCircle, Package, Send, ShieldCheck, ShoppingBag } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { PriceBreakdownCard } from "@/components/PriceBreakdownCard";
import { ReadAloudButton } from "@/components/ReadAloudButton";
import { AudioRecorderButton } from "@/components/AudioRecorderButton";
import { BulkOrderSheet } from "@/components/BulkOrderSheet";
import { OrderNowSheet } from "@/components/OrderNowSheet";
import { ProductExtras } from "@/components/ProductExtras";
import { buildWhatsAppLink } from "@/lib/utils/whatsapp";
import type { ProductWithArtisan } from "@/lib/types";

function ProductDetailContent({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const { lang, copy, speak, userPhone, sessionUser } = useApp();

  const [product, setProduct] = useState<ProductWithArtisan | null>(null);
  const [serverCanEditPrice, setServerCanEditPrice] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showEnquiry, setShowEnquiry] = useState(searchParams.get("enquire") === "1");
  const [showBulkSheet, setShowBulkSheet] = useState(searchParams.get("bulk") === "1");
  const [showOrderNow, setShowOrderNow] = useState(false);
  const qtyParam = Number(searchParams.get("qty") || 0);
  const initialBulkQty = Number.isFinite(qtyParam) && qtyParam >= 10 ? Math.round(qtyParam) : 10;

  const [buyerPhone, setBuyerPhone] = useState(userPhone || "");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setShowBulkSheet(searchParams.get("bulk") === "1");
    setShowEnquiry(searchParams.get("enquire") === "1");
  }, [searchParams]);

  useEffect(() => {
    if (userPhone && !buyerPhone) setBuyerPhone(userPhone);
  }, [userPhone, buyerPhone]);

  useEffect(() => {
    fetch(`/api/products/${id}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { product?: ProductWithArtisan; can_edit_price?: boolean } | null) => {
        if (d?.product) setProduct(d.product);
        setServerCanEditPrice(Boolean(d?.can_edit_price));
      })
      .finally(() => setLoading(false));
  }, [id, sessionUser?.role, sessionUser?.phone]);

  if (loading) {
    return <div className="aspect-[4/3] animate-pulse rounded-3xl bg-[#EAE0D2]" />;
  }

  if (!product) {
    return (
      <div className="rounded-3xl border border-[#E5DACA] bg-white p-10 text-center">
        <p className="text-lg font-bold text-[#2B1D14]">Product not found.</p>
        <Link href="/marketplace" className="mt-4 inline-block font-bold text-[#B85A3A] underline">
          {copy.product.backToMarket}
        </Link>
      </div>
    );
  }

  const title = lang === "kn-IN" ? product.title_kn : product.title_en;
  const description = lang === "kn-IN" ? product.description_kn : product.description_en;
  const artisanPhone = product.artisan?.phone || "9845011223";
  // Strictly server-verified ownership; customers and logged-out visitors are always read-only.
  const canEditPrice = serverCanEditPrice;
  const isVerifiedArtisan = product.artisan?.verification_status === "approved";

  const whatsappText =
    lang === "kn-IN"
      ? `ನಮಸ್ಕಾರ ${product.artisan?.name || ""}, ಕಲಾಸೇತುವಿನಲ್ಲಿ "${product.title_kn}" (₹${product.price_min}–₹${product.price_max}) ಬಗ್ಗೆ ವಿಚಾರಿಸಬೇಕಾಗಿದೆ. ${message}`
      : `Hello ${product.artisan?.name || ""}, I saw "${product.title_en}" (₹${product.price_min}–₹${product.price_max}) on Kalaasetu. ${message}`;

  const whatsappUrl = buildWhatsAppLink(artisanPhone, whatsappText);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = buyerPhone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError(lang === "kn-IN" ? "10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ." : "Enter a 10-digit mobile number.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          buyer_phone: digits.slice(-10),
          message: message || `Interested in ${product.title_en}`,
        }),
      });
      if (!res.ok) {
        setError("Could not save enquiry.");
        return;
      }
      setSubmitted(true);
      await speak(copy.product.enquirySent);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/marketplace"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#685547] hover:text-[#2B1D14]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {copy.product.backToMarket}
      </Link>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <img
            src={product.images?.[0] || "/images/products/indigo-saree.jpg"}
            alt={title}
            className="aspect-[4/5] w-full rounded-[2rem] border border-[#E5DACA] object-cover shadow-md"
          />
        </div>

        <div className="space-y-5 md:col-span-7">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-bold leading-tight text-[#2B1D14] sm:text-4xl">
              {title}
            </h1>
            <p className="text-base font-medium text-[#685547]">
              {lang === "kn-IN" ? product.title_en : product.title_kn}
            </p>
          </div>

          <p className="text-base leading-relaxed text-[#2B1D14]">{description}</p>

          <ReadAloudButton
            label={copy.product.readFeatures}
            text={`${title}. ${description}. ${copy.product.priceRange}: ${product.price_min} to ${product.price_max} rupees.`}
          />

          <PriceBreakdownCard
            canEdit={canEditPrice}
            priceMin={product.price_min}
            priceMax={product.price_max}
            breakdown={product.price_breakdown}
            artisanCostPrice={product.artisan_cost_price}
            artisanFinalPrice={product.artisan_final_price}
            materialCost={product.material_cost}
            labourHours={product.labour_hours}
            artisanHourlyWage={product.artisan_hourly_wage}
            productId={product.id}
            category={product.category}
            title={product.title_en}
            onSaved={(updated) => setProduct((prev) => (prev ? { ...prev, ...updated } : prev))}
          />

          {/* Artisan card */}
          {product.artisan && (
            <Link
              href={`/artisan/${product.artisan.id}`}
              className="flex items-center gap-4 rounded-3xl border border-[#E5DACA] bg-white p-4 transition hover:border-[#B85A3A]"
            >
              <img
                src={product.artisan.profile_photo_url}
                alt={product.artisan.name}
                loading="lazy"
                className="h-14 w-14 shrink-0 rounded-full border border-[#E5DACA] object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#685547]">{copy.product.artisanLabel}</p>
                <p className="flex flex-wrap items-center gap-2 text-base font-bold text-[#2B1D14]">
                  <span className="truncate">{product.artisan.name}</span>
                  {isVerifiedArtisan ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#2C5E3B]/15 px-2 py-0.5 text-[11px] font-bold text-[#2C5E3B]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {lang === "kn-IN" ? "ಪರಿಶೀಲಿತ" : "Verified"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                      <Clock className="h-3.5 w-3.5" />
                      {lang === "kn-IN" ? "ಪರಿಶೀಲನೆ ಬಾಕಿ" : "Pending verification"}
                    </span>
                  )}
                </p>
                <p className="flex items-center gap-1 text-xs text-[#685547]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B85A3A]" aria-hidden="true" />
                  <span className="truncate">{product.artisan.place}</span>
                </p>
              </div>
              <span className="shrink-0 text-sm font-bold text-[#1F3A5F]">{copy.product.viewProfile} →</span>
            </Link>
          )}

          {/* Order Now + Direct WhatsApp + Voice Enquiry + Bulk Order actions */}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setShowOrderNow(true)}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#2C5E3B] px-6 text-base font-bold text-white shadow-md transition hover:opacity-95"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {lang === "kn-IN" ? "ಈಗ ಆರ್ಡರ್ ಮಾಡಿ / ಖರೀದಿಸಿ" : "Order Now / Buy"}
              {" · ₹"}
              {Number(product.artisan_final_price ?? product.price_min).toLocaleString("en-IN")}
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 text-base font-bold text-[#0F2A1A] shadow-md transition hover:brightness-95 sm:flex-1"
            >
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{copy.product.whatsappOrder}</span>
            </a>

            <button
              type="button"
              onClick={() => setShowEnquiry((v) => !v)}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#B85A3A] px-6 text-base font-bold text-white shadow-md hover:bg-[#974327] sm:flex-1"
            >
              <Send className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{copy.product.orderVoice}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowBulkSheet(true)}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full border-2 border-[#1F3A5F] bg-[#1F3A5F] px-6 text-base font-bold text-white shadow-md transition hover:opacity-95"
            >
              <Package className="h-5 w-5" aria-hidden="true" />
              {copy.product.bulkOrderBtn}
            </button>
          </div>

          <OrderNowSheet
            open={showOrderNow}
            onClose={() => setShowOrderNow(false)}
            product={product}
          />

          <BulkOrderSheet
            open={showBulkSheet}
            onClose={() => setShowBulkSheet(false)}
            product={product}
            initialQuantity={initialBulkQty}
          />

          <ProductExtras productId={product.id} />

          {showEnquiry && (
            <div className="rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm">
              {submitted ? (
                <div className="space-y-3 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-[#2C5E3B]" />
                  <p className="font-bold text-[#2B1D14]">{copy.product.enquirySent}</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#25D366] px-5 font-bold text-[#0F2A1A]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {copy.product.openWhatsapp}
                    </a>
                    <Link
                      href={`/enquiries?phone=${buyerPhone.replace(/\D/g, "").slice(-10)}`}
                      className="inline-flex min-h-12 items-center rounded-full border border-[#1F3A5F] px-5 font-bold text-[#1F3A5F]"
                    >
                      {copy.nav.enquiries}
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-4">
                  <h2 className="text-lg font-bold text-[#2B1D14]">{copy.product.enquiryTitle}</h2>
                  {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}

                  <div className="space-y-1.5">
                    <label htmlFor="enquiry-buyer-phone" className="block text-sm font-bold text-[#2B1D14]">
                      {copy.product.buyerPhoneLabel}
                    </label>
                    <input
                      id="enquiry-buyer-phone"
                      type="tel"
                      inputMode="numeric"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="9880012345"
                      className="min-h-12 w-full rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] px-4 text-base text-[#2B1D14]"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="enquiry-message" className="block text-sm font-bold text-[#2B1D14]">
                      {copy.product.messageLabel}
                    </label>
                    <AudioRecorderButton
                      onInterimTranscript={(text) => setMessage(text)}
                      onTranscript={(res) => {
                        if (res.text) setMessage(res.text);
                      }}
                      className="!min-h-12 !px-5 !text-sm"
                    />
                    <textarea
                      id="enquiry-message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={2}
                      placeholder={
                        lang === "kn-IN"
                          ? "ನನಗೆ ಈ ಸೀರೆ ಬೇಕು..."
                          : "I want to order this item..."
                      }
                      className="w-full rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-3 text-base text-[#2B1D14]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-14 w-full rounded-full bg-[#1F3A5F] text-base font-bold text-white shadow disabled:opacity-50"
                  >
                    {copy.product.sendEnquiry}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <Suspense fallback={<div className="p-8 text-center text-[#685547]">Loading...</div>}>
      <ProductDetailContent id={id} />
    </Suspense>
  );
}
