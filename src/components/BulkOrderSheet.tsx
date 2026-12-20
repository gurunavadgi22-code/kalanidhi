"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, MessageCircle, Minus, Package, Plus, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { AudioRecorderButton } from "@/components/AudioRecorderButton";
import { buildWhatsAppLink } from "@/lib/utils/whatsapp";
import type { BulkUnit, ProductWithArtisan } from "@/lib/types";

interface BulkOrderSheetProps {
  open: boolean;
  onClose: () => void;
  product: ProductWithArtisan;
  initialQuantity?: number;
}

export function BulkOrderSheet({
  open,
  onClose,
  product,
  initialQuantity = 10,
}: BulkOrderSheetProps) {
  const { lang, copy, speak, userPhone, setUserPhone } = useApp();

  const defaultUnit: BulkUnit = product.id.includes("bangles") ? "sets" : "pieces";

  const [quantity, setQuantity] = useState(Math.max(10, initialQuantity));
  const [unit, setUnit] = useState<BulkUnit>(defaultUnit);
  const [targetDate, setTargetDate] = useState("");
  const [note, setNote] = useState("");
  const [buyerPhone, setBuyerPhone] = useState(userPhone || "");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setQuantity(Math.max(10, initialQuantity));
      if (userPhone && !buyerPhone) setBuyerPhone(userPhone);
      setSubmitted(false);
      setError("");
    }
  }, [open, initialQuantity, userPhone, buyerPhone]);

  if (!open) return null;

  const title = lang === "kn-IN" ? product.title_kn : product.title_en;
  const artisanPhone = product.artisan?.phone || "9845011223";
  const estimatedTotal = product.price_min * quantity;
  const cleanPhone = buyerPhone.replace(/\D/g, "").slice(-10);
  const dateLabel = targetDate || (lang === "kn-IN" ? "ನಿಗದಿಯಾಗಿಲ್ಲ" : "flexible");

  const whatsappMessage = `Hi, I want to place a bulk order for ${product.title_en} — quantity ${quantity} ${unit}, target date ${dateLabel}. My phone: ${cleanPhone || buyerPhone}${note.trim() ? `. Note: ${note.trim()}` : ""}`;
  const whatsappUrl = buildWhatsAppLink(artisanPhone, whatsappMessage);

  const changeQty = (delta: number) => {
    setQuantity((prev) => Math.max(10, prev + delta));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cleanPhone.length < 10) {
      setError(
        lang === "kn-IN"
          ? "ದಯವಿಟ್ಟು 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ."
          : "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/bulk-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          artisan_id: product.artisan_id,
          buyer_phone: cleanPhone,
          quantity,
          unit,
          target_delivery_date: targetDate || null,
          note: note.trim(),
        }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error || "Could not submit bulk enquiry.");
        return;
      }
      setUserPhone(cleanPhone);
      setSubmitted(true);
      await speak(copy.product.bulkSent);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2B1D14]/55 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={copy.product.bulkSheetTitle}
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] border border-[#E5DACA] bg-[#FAF6F0] p-5 shadow-2xl sm:rounded-[2rem] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#1F3A5F]/10 px-3 py-1 text-xs font-bold text-[#1F3A5F]">
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.product.bulkMinNote}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#2B1D14]">
              {copy.product.bulkSheetTitle}
            </h2>
            <p className="text-sm font-semibold text-[#685547]">{title}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.product.closeSheet}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E5DACA] bg-white text-[#2B1D14]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6 space-y-4 rounded-3xl border border-[#2C5E3B]/30 bg-white p-6 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-[#2C5E3B]" aria-hidden="true" />
            <p className="text-base font-bold text-[#2B1D14]">{copy.product.bulkSent}</p>
            <p className="text-sm text-[#685547]">
              {quantity} {copy.product.bulkUnits[unit]} · {copy.product.estimatedTotal}:{" "}
              <strong className="text-[#1F3A5F]">₹{estimatedTotal.toLocaleString("en-IN")}</strong>
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-14 items-center gap-2 rounded-full bg-[#25D366] px-6 text-base font-bold text-[#0F2A1A] shadow"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                {copy.product.openWhatsapp}
              </a>
              <Link
                href={`/enquiries?tab=bulk&phone=${cleanPhone}`}
                onClick={onClose}
                className="inline-flex min-h-14 items-center rounded-full border-2 border-[#1F3A5F] bg-white px-6 text-sm font-bold text-[#1F3A5F]"
              >
                {copy.enquiries.bulkTab} {copy.nav.enquiries}
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}

            {/* Big touch-target Quantity Stepper (no typing required) */}
            <div className="rounded-3xl border border-[#E5DACA] bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#2B1D14]">
                  {copy.product.quantityLabel}
                </span>
                <span className="text-xs font-semibold text-[#685547]">
                  ₹{product.price_min.toLocaleString("en-IN")} / {copy.product.bulkUnits[unit]}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => changeQty(-10)}
                  aria-label={`${copy.product.decreaseQty} 10`}
                  className="flex h-12 min-w-12 items-center justify-center rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] px-2 text-sm font-bold text-[#2B1D14]"
                >
                  -10
                </button>
                <button
                  type="button"
                  onClick={() => changeQty(-1)}
                  aria-label={copy.product.decreaseQty}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1F3A5F] text-white"
                >
                  <Minus className="h-5 w-5" />
                </button>

                <span
                  aria-live="polite"
                  className="min-w-12 text-center text-2xl font-extrabold text-[#2B1D14] sm:text-3xl"
                >
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() => changeQty(1)}
                  aria-label={copy.product.increaseQty}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1F3A5F] text-white"
                >
                  <Plus className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => changeQty(10)}
                  aria-label={`${copy.product.increaseQty} 10`}
                  className="flex h-12 min-w-12 items-center justify-center rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] px-2 text-sm font-bold text-[#2B1D14]"
                >
                  +10
                </button>
              </div>

              {/* Unit chips */}
              <div className="mt-3 flex flex-wrap gap-2">
                {(["pieces", "sets", "meters"] as BulkUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
                      unit === u
                        ? "bg-[#B85A3A] text-white"
                        : "border border-[#E5DACA] bg-[#FAF6F0] text-[#2B1D14]"
                    }`}
                  >
                    {copy.product.bulkUnits[u]}
                  </button>
                ))}
              </div>
            </div>

            {/* Fair Price Estimate Hint */}
            <div className="rounded-2xl border border-[#2C5E3B]/30 bg-[#EEF6F0] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-[#2C5E3B]">
                  {copy.product.estimatedTotal}
                </span>
                <span className="text-2xl font-extrabold text-[#2B1D14]">
                  ₹{estimatedTotal.toLocaleString("en-IN")}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#2C5E3B]">
                {copy.product.quoteDisclaimer}
              </p>
            </div>

            {/* Optional Target Delivery Date */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-bold text-[#2B1D14]">
                <Calendar className="h-4 w-4 text-[#B85A3A]" aria-hidden="true" />
                {copy.product.targetDateLabel}
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="min-h-12 w-full rounded-2xl border border-[#E5DACA] bg-white px-4 text-base text-[#2B1D14]"
              />
            </div>

            {/* Buyer Phone (prefilled if known from /onboarding) */}
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-[#2B1D14]">
                {copy.product.buyerPhoneLabel}
              </label>
              <input
                type="tel"
                inputMode="numeric"
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                placeholder="9880012345"
                className="min-h-12 w-full rounded-2xl border border-[#E5DACA] bg-white px-4 text-base font-semibold tracking-wide text-[#2B1D14]"
              />
            </div>

            {/* Optional Voice Note */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-[#2B1D14]">
                {copy.product.noteLabel}
              </label>
              <AudioRecorderButton
                onInterimTranscript={(text) => setNote(text)}
                onTranscript={(res) => {
                  if (res.text) setNote(res.text);
                }}
                className="!min-h-12 !px-5 !text-sm"
              />
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                placeholder={
                  lang === "kn-IN"
                    ? "ಉದಾ: ಮದುವೆ ಗಿಫ್ಟ್‌ಗೆ ಬೇಕು, ವಿಶೇಷ ಬಣ್ಣ..."
                    : "e.g. For wedding return gifts, mixed colors..."
                }
                className="w-full rounded-2xl border border-[#E5DACA] bg-white p-3 text-sm text-[#2B1D14]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#B85A3A] px-6 text-base font-bold text-white shadow-md hover:bg-[#974327] disabled:opacity-50"
            >
              <Package className="h-5 w-5" aria-hidden="true" />
              {copy.product.submitBulk}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
