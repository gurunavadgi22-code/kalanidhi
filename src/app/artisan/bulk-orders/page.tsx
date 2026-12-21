"use client";

import { useEffect, useState } from "react";
import { ArtisanPortalLayout } from "@/components/ArtisanPortalNav";
import type { BulkOrderRequestExt } from "@/lib/types-v2";

export default function ArtisanBulkOrdersPage() {
  const [requests, setRequests] = useState<BulkOrderRequestExt[]>([]);
  const [error, setError] = useState("");
  const [unitPriceMap, setUnitPriceMap] = useState<Record<string, string>>({});
  const [deliveryMap, setDeliveryMap] = useState<Record<string, string>>({});
  const [daysMap, setDaysMap] = useState<Record<string, string>>({});

  const load = async () => {
    const res = await fetch("/api/v2/bulk-requests?scope=all", { cache: "no-store" });
    if (res.status === 401) {
      setError("Please sign in as an Artisan to view bulk requests.");
      return;
    }
    const d = (await res.json()) as { requests?: BulkOrderRequestExt[] };
    setRequests(d.requests || []);
  };

  useEffect(() => {
    void load();
  }, []);

  const sendQuote = async (reqId: string, artisanId: string) => {
    setError("");
    const res = await fetch(`/api/v2/bulk-requests/${reqId}/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        artisan_id: artisanId,
        unit_price: Number(unitPriceMap[reqId] || 0),
        delivery_charge: Number(deliveryMap[reqId] || 0),
        production_days: Number(daysMap[reqId] || 10),
        terms_note: "Handcrafted to order after quotation acceptance.",
      }),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) setError(d.error || "Could not send quote.");
    else await load();
  };

  return (
    <ArtisanPortalLayout title="Bulk Order Requests" subtitle="Review inventory and send official quotations.">
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
      {requests.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center text-[#685547]">
          No bulk order requests yet.
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r.id} className="rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-[#1F3A5F]">{r.request_number}</span>
                  <h2 className="text-lg font-bold text-[#2B1D14]">{r.product?.title_en || r.product_id}</h2>
                  <p className="text-xs text-[#685547]">
                    {r.customer_name} · {r.quantity} {r.unit} · {r.delivery_location}
                  </p>
                  {r.requirements && <p className="mt-1 text-sm text-[#2B1D14]">{r.requirements}</p>}
                </div>
                <span className="self-start rounded-full bg-[#C98A1A]/20 px-3 py-1 text-xs font-bold capitalize text-[#7A5109]">
                  {r.status.replace(/_/g, " ")}
                </span>
              </div>

              {(r.status === "requested" || r.status === "revision_requested") && (
                <div className="grid grid-cols-1 gap-2 rounded-2xl bg-[#FAF6F0] p-4 sm:grid-cols-4">
                  <input
                    type="number"
                    min={1}
                    placeholder="Unit price (₹)"
                    value={unitPriceMap[r.id] || ""}
                    onChange={(e) => setUnitPriceMap((m) => ({ ...m, [r.id]: e.target.value }))}
                    className="min-h-11 rounded-xl border border-[#E5DACA] bg-white px-3 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Delivery (₹)"
                    value={deliveryMap[r.id] || ""}
                    onChange={(e) => setDeliveryMap((m) => ({ ...m, [r.id]: e.target.value }))}
                    className="min-h-11 rounded-xl border border-[#E5DACA] bg-white px-3 text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Prod. days"
                    value={daysMap[r.id] || "10"}
                    onChange={(e) => setDaysMap((m) => ({ ...m, [r.id]: e.target.value }))}
                    className="min-h-11 rounded-xl border border-[#E5DACA] bg-white px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => void sendQuote(r.id, r.artisan_id)}
                    className="min-h-11 rounded-full bg-[#2C5E3B] px-4 text-xs font-bold text-white"
                  >
                    Send Official Quote
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </ArtisanPortalLayout>
  );
}
