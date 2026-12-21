"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Package, Send } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { ProductWithArtisan } from "@/lib/types";

export default function BulkOrdersLandingPage() {
  const { sessionUser, userPhone } = useApp();
  const [products, setProducts] = useState<ProductWithArtisan[]>([]);
  const [productId, setProductId] = useState("");
  const [customerName, setCustomerName] = useState(sessionUser?.full_name || "");
  const [customerPhone, setCustomerPhone] = useState(sessionUser?.phone || userPhone || "");
  const [quantity, setQuantity] = useState("25");
  const [unit, setUnit] = useState("pieces");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [requirements, setRequirements] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdReq, setCreatedReq] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        const list = (d.products || []) as ProductWithArtisan[];
        setProducts(list);
        if (list[0]) setProductId(list[0].id);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/v2/bulk-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId,
          customer_name: customerName,
          customer_phone: customerPhone,
          quantity: Number(quantity),
          unit,
          delivery_location: deliveryLocation,
          target_date: targetDate || null,
          requirements,
        }),
      });
      const data = (await res.json()) as {
        request?: { request_number: string };
        error?: string;
      };
      if (!res.ok || !data.request) {
        setError(data.error || "Could not submit bulk request.");
        return;
      }
      setCreatedReq(data.request.request_number);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="rounded-[2rem] bg-[#1F3A5F] p-6 text-white shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase text-[#F6DFA2]">
          <Package className="h-3.5 w-3.5" /> Wholesale & Event Sourcing
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
          Bulk Orders & Official Quotations
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#E2E8F0] sm:text-base">
          Request quantities of 10+ directly from artisans. Prices and delivery dates are quoted by the artisan — never artificially guaranteed upfront.
        </p>
      </header>

      {createdReq ? (
        <div className="space-y-4 rounded-3xl border-2 border-[#2C5E3B] bg-white p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-14 w-14 text-[#2C5E3B]" />
          <h2 className="font-display text-2xl font-bold text-[#2B1D14]">
            Quotation Request Submitted
          </h2>
          <p className="font-mono text-lg font-extrabold text-[#1F3A5F]">{createdReq}</p>
          <p className="text-sm text-[#685547]">
            The artisan will review inventory and send an official quotation with unit price, delivery charges, and production time.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/customer/bulk-orders"
              className="inline-flex min-h-12 items-center rounded-full bg-[#1F3A5F] px-6 text-sm font-bold text-white"
            >
              View My Bulk Requests
            </Link>
            <button
              type="button"
              onClick={() => setCreatedReq(null)}
              className="inline-flex min-h-12 items-center rounded-full border border-[#E5DACA] px-6 text-sm font-bold text-[#2B1D14]"
            >
              New Request
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 className="font-display text-2xl font-bold text-[#2B1D14]">
            Request a Quotation
          </h2>
          {error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-bold text-[#2B1D14] sm:col-span-2">
              <span>Select Product</span>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-base"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title_en} — ₹{p.artisan_final_price ?? p.price_min} (by {p.artisan?.name || "Artisan"})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5 text-sm font-bold text-[#2B1D14]">
              <span>Full Name</span>
              <input
                required
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your name or organization"
                className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
              />
            </label>

            <label className="space-y-1.5 text-sm font-bold text-[#2B1D14]">
              <span>Mobile Number (+91)</span>
              <input
                required
                type="tel"
                inputMode="numeric"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="9845011223"
                className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
              />
            </label>

            <label className="space-y-1.5 text-sm font-bold text-[#2B1D14]">
              <span>Quantity (minimum 10)</span>
              <input
                required
                type="number"
                min={10}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
              />
            </label>

            <label className="space-y-1.5 text-sm font-bold text-[#2B1D14]">
              <span>Unit</span>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
              >
                <option value="pieces">Pieces</option>
                <option value="sets">Sets</option>
                <option value="meters">Meters</option>
              </select>
            </label>

            <label className="space-y-1.5 text-sm font-bold text-[#2B1D14]">
              <span>Delivery Location</span>
              <input
                required
                type="text"
                value={deliveryLocation}
                onChange={(e) => setDeliveryLocation(e.target.value)}
                placeholder="City, District, State"
                className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
              />
            </label>

            <label className="space-y-1.5 text-sm font-bold text-[#2B1D14]">
              <span>Target Date (optional)</span>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
              />
            </label>

            <label className="space-y-1.5 text-sm font-bold text-[#2B1D14] sm:col-span-2">
              <span>Custom Requirements</span>
              <textarea
                rows={3}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Colors, gift packaging, branding, or delivery notes..."
                className="w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] p-3.5 text-base"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#B85A3A] px-6 text-base font-bold text-white shadow hover:bg-[#974327] disabled:opacity-60"
          >
            <Send className="h-5 w-5" />
            <span>{submitting ? "Submitting..." : "Submit Bulk Quotation Request"}</span>
          </button>
        </form>
      )}
    </div>
  );
}
