"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Calendar, CheckCircle2, Clock, MessageCircle, Package, Search, Volume2, XCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { buildWhatsAppLink } from "@/lib/utils/whatsapp";
import type { BulkEnquiryStatus, BulkEnquiryWithProduct, EnquiryWithProduct } from "@/lib/types";

const BULK_STATUSES: BulkEnquiryStatus[] = ["enquiry", "quoted", "confirmed", "declined"];

function EnquiriesContent() {
  const searchParams = useSearchParams();
  const { lang, copy, speak } = useApp();

  const [activeTab, setActiveTab] = useState<"single" | "bulk">(
    searchParams.get("tab") === "bulk" ? "bulk" : "single"
  );
  const [phoneFilter, setPhoneFilter] = useState(searchParams.get("phone") || "");
  const [enquiries, setEnquiries] = useState<EnquiryWithProduct[]>([]);
  const [bulkEnquiries, setBulkEnquiries] = useState<BulkEnquiryWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "bulk") setActiveTab("bulk");
    else if (tabParam === "single") setActiveTab("single");
    const phoneParam = searchParams.get("phone");
    if (phoneParam !== null) setPhoneFilter(phoneParam);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const singleParams = phoneFilter.trim() ? `?buyer_phone=${encodeURIComponent(phoneFilter.trim())}` : "";
    const bulkParams = phoneFilter.trim() ? `?phone=${encodeURIComponent(phoneFilter.trim())}` : "";
    Promise.all([
      fetch(`/api/enquiries${singleParams}`).then((r) => r.json()),
      fetch(`/api/bulk-enquiries${bulkParams}`).then((r) => r.json()),
    ])
      .then(([singleData, bulkData]) => {
        setEnquiries(singleData.enquiries || []);
        setBulkEnquiries(bulkData.bulk_enquiries || []);
      })
      .finally(() => setLoading(false));
  }, [phoneFilter]);

  const handleConfirm = async (id: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "confirmed" }),
      });
      if (res.ok) {
        setEnquiries((prev) =>
          prev.map((e) => (e.id === id ? { ...e, status: "confirmed" } : e))
        );
        speak(
          lang === "kn-IN"
            ? "ವಿಚಾರಣೆ ದೃಢಪಡಿಸಲಾಗಿದೆ."
            : "Enquiry marked as confirmed."
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const getBulkStatusLabel = (status: BulkEnquiryStatus) => {
    switch (status) {
      case "quoted":
        return copy.enquiries.statusQuoted;
      case "confirmed":
        return copy.enquiries.statusConfirmed;
      case "declined":
        return copy.enquiries.statusDeclined;
      default:
        return copy.enquiries.statusEnquiry;
    }
  };

  const getBulkBadgeClass = (status: BulkEnquiryStatus) => {
    switch (status) {
      case "confirmed":
        return "bg-[#2C5E3B]/15 text-[#2C5E3B]";
      case "quoted":
        return "bg-[#1F3A5F]/15 text-[#1F3A5F]";
      case "declined":
        return "bg-red-100 text-red-700";
      default:
        return "bg-[#C98A1A]/20 text-[#7A5109]";
    }
  };

  const handleBulkStatusChange = async (id: string, nextStatus: BulkEnquiryStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/bulk-enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setBulkEnquiries((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b))
        );
        speak(
          lang === "kn-IN"
            ? `ಬಲ್ಕ್ ಆರ್ಡರ್ ಸ್ಥಿತಿ: ${getBulkStatusLabel(nextStatus)}`
            : `Bulk order status updated to ${getBulkStatusLabel(nextStatus)}.`
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
          {copy.enquiries.title}
        </h1>
        <p className="text-base leading-relaxed text-[#685547]">{copy.enquiries.subtitle}</p>
      </header>

      {/* Tabs: Single vs Bulk */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={copy.enquiries.title}>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "single"}
          onClick={() => setActiveTab("single")}
          className={`inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-sm font-bold transition ${
            activeTab === "single"
              ? "bg-[#2B1D14] text-[#FAF6F0]"
              : "border border-[#E5DACA] bg-white text-[#2B1D14]"
          }`}
        >
          <span>{copy.enquiries.singleTab}</span>
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
            {enquiries.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "bulk"}
          onClick={() => setActiveTab("bulk")}
          className={`inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-sm font-bold transition ${
            activeTab === "bulk"
              ? "bg-[#1F3A5F] text-white"
              : "border border-[#E5DACA] bg-white text-[#2B1D14]"
          }`}
        >
          <Package className="h-4 w-4" aria-hidden="true" />
          <span>{copy.enquiries.bulkTab}</span>
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
            {bulkEnquiries.length}
          </span>
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#685547]" aria-hidden="true" />
        <input
          type="tel"
          inputMode="numeric"
          value={phoneFilter}
          onChange={(e) => setPhoneFilter(e.target.value)}
          placeholder={copy.enquiries.filterPlaceholder}
          aria-label={copy.enquiries.filterPlaceholder}
          className="min-h-14 w-full rounded-full border-2 border-[#E5DACA] bg-white pl-12 pr-4 text-base text-[#2B1D14]"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-3xl bg-[#EAE0D2]" />
          ))}
        </div>
      ) : activeTab === "single" ? (
        enquiries.length === 0 ? (
          <div className="rounded-3xl border border-[#E5DACA] bg-white p-10 text-center text-[#685547]">
            {copy.enquiries.noEnquiries}
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map((enq) => {
              const productTitle = enq.product
                ? lang === "kn-IN"
                  ? enq.product.title_kn
                  : enq.product.title_en
                : enq.product_id;
              const isConfirmed = enq.status === "confirmed";
              const statusText = isConfirmed
                ? copy.enquiries.statusConfirmed
                : copy.enquiries.statusEnquiry;

              return (
                <div
                  key={enq.id}
                  className="flex flex-col gap-4 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                          isConfirmed
                            ? "bg-[#2C5E3B]/15 text-[#2C5E3B]"
                            : "bg-[#C98A1A]/20 text-[#7A5109]"
                        }`}
                      >
                        {isConfirmed ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Clock className="h-3.5 w-3.5" />
                        )}
                        {statusText}
                      </span>
                      <span className="text-xs font-semibold text-[#685547]">
                        {copy.enquiries.buyer}: +91 {enq.buyer_phone}
                      </span>
                    </div>

                    <Link
                      href={enq.product ? `/product/${enq.product.id}` : "/marketplace"}
                      className="block text-lg font-bold text-[#2B1D14] hover:text-[#B85A3A]"
                    >
                      {productTitle}
                    </Link>
                    <p className="text-sm text-[#685547]">{enq.message}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        speak(
                          lang === "kn-IN"
                            ? `${productTitle}. ಸ್ಥಿತಿ: ${statusText}.`
                            : `${productTitle}. Status is ${statusText}.`
                        )
                      }
                      className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-[#B85A3A] bg-white px-4 text-xs font-bold text-[#B85A3A]"
                    >
                      <Volume2 className="h-4 w-4" />
                      {copy.enquiries.readStatus}
                    </button>

                    <a
                      href={buildWhatsAppLink(
                        enq.buyer_phone,
                        `Hello! Regarding your Kalaasetu enquiry for "${productTitle}". Status: ${enq.status}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-[#25D366] px-4 text-xs font-bold text-[#0F2A1A]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {copy.enquiries.whatsappBuyer}
                    </a>

                    {!isConfirmed ? (
                      <button
                        type="button"
                        onClick={() => handleConfirm(enq.id)}
                        disabled={updatingId === enq.id}
                        className="min-h-12 rounded-full bg-[#2C5E3B] px-5 text-xs font-bold text-white shadow disabled:opacity-50"
                      >
                        {copy.enquiries.markConfirmed}
                      </button>
                    ) : (
                      <span className="inline-flex min-h-12 items-center rounded-full bg-[#FAF6F0] px-4 text-xs font-bold text-[#2C5E3B] border border-[#2C5E3B]/30">
                        {copy.enquiries.confirmedDone}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : bulkEnquiries.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-10 text-center text-[#685547]">
          {copy.enquiries.noBulkEnquiries}
        </div>
      ) : (
        <div className="space-y-4">
          {bulkEnquiries.map((bulk) => {
            const productTitle = bulk.product
              ? lang === "kn-IN"
                ? bulk.product.title_kn
                : bulk.product.title_en
              : bulk.product_id;
            const statusText = getBulkStatusLabel(bulk.status);
            const estTotal = bulk.product ? bulk.product.price_min * bulk.quantity : null;

            return (
              <div
                key={bulk.id}
                className="flex flex-col gap-4 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${getBulkBadgeClass(bulk.status)}`}
                    >
                      {bulk.status === "confirmed" ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : bulk.status === "declined" ? (
                        <XCircle className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {statusText}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF6F0] px-3 py-1 text-xs font-bold text-[#1F3A5F] border border-[#E5DACA]">
                      <Package className="h-3.5 w-3.5" />
                      {copy.enquiries.quantity}: {bulk.quantity}{" "}
                      {copy.product.bulkUnits[bulk.unit] || bulk.unit}
                    </span>

                    {bulk.target_delivery_date && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#685547]">
                        <Calendar className="h-3.5 w-3.5 text-[#B85A3A]" />
                        {copy.enquiries.targetDate}: {bulk.target_delivery_date}
                      </span>
                    )}
                  </div>

                  <Link
                    href={bulk.product ? `/product/${bulk.product.id}` : "/marketplace"}
                    className="block text-lg font-bold text-[#2B1D14] hover:text-[#B85A3A]"
                  >
                    {productTitle}
                  </Link>

                  <p className="text-xs font-semibold text-[#685547]">
                    {copy.enquiries.buyer}: +91 {bulk.buyer_phone}
                    {estTotal !== null && (
                      <>
                        {" · "}
                        {copy.product.estimatedTotal}: ₹{estTotal.toLocaleString("en-IN")}
                      </>
                    )}
                  </p>

                  {bulk.note && <p className="text-sm text-[#2B1D14]">{bulk.note}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      speak(
                        lang === "kn-IN"
                          ? `${productTitle}. ಪ್ರಮಾಣ ${bulk.quantity}. ಸ್ಥಿತಿ: ${statusText}.`
                          : `${productTitle}. Quantity ${bulk.quantity} ${bulk.unit}. Status is ${statusText}.`
                      )
                    }
                    className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-[#B85A3A] bg-white px-4 text-xs font-bold text-[#B85A3A]"
                  >
                    <Volume2 className="h-4 w-4" />
                    {copy.enquiries.readStatus}
                  </button>

                  <a
                    href={buildWhatsAppLink(
                      bulk.buyer_phone,
                      `Hello! Regarding your bulk order enquiry for "${productTitle}" (${bulk.quantity} ${bulk.unit}). Status: ${bulk.status}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-[#25D366] px-4 text-xs font-bold text-[#0F2A1A]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {copy.enquiries.whatsappBuyer}
                  </a>

                  <label className="sr-only" htmlFor={`bulk-status-${bulk.id}`}>
                    {copy.enquiries.updateStatus}
                  </label>
                  <select
                    id={`bulk-status-${bulk.id}`}
                    value={bulk.status}
                    disabled={updatingId === bulk.id}
                    onChange={(e) =>
                      handleBulkStatusChange(bulk.id, e.target.value as BulkEnquiryStatus)
                    }
                    className="min-h-12 rounded-full border-2 border-[#1F3A5F] bg-white px-4 text-xs font-bold text-[#1F3A5F] disabled:opacity-50"
                  >
                    {BULK_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {getBulkStatusLabel(st)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function EnquiriesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-[#685547]">Loading...</div>}>
      <EnquiriesContent />
    </Suspense>
  );
}
