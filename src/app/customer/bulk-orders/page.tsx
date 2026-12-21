"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CustomerPortalLayout } from "@/components/CustomerPortalNav";
import type { BulkOrderRequestExt } from "@/lib/types-v2";

export default function CustomerBulkOrdersPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<BulkOrderRequestExt[]>([]);
  const [unauth, setUnauth] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const res = await fetch("/api/v2/bulk-requests", { cache: "no-store" });
    if (res.status === 401) {
      setUnauth(true);
      return;
    }
    const d = (await res.json()) as { requests?: BulkOrderRequestExt[] };
    setRequests(d.requests || []);
  };

  useEffect(() => {
    void load();
  }, []);

  const respond = async (requestId: string, action: "accept" | "reject" | "revision") => {
    setMsg("");
    const res = await fetch(`/api/v2/bulk-requests/${requestId}/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const d = (await res.json()) as { order?: { id: string }; error?: string };
    if (!res.ok) {
      setMsg(d.error || "Action failed.");
      return;
    }
    if (d.order) {
      router.push(`/customer/orders/${d.order.id}/track`);
      return;
    }
    await load();
  };

  return (
    <CustomerPortalLayout title="My Bulk Orders" subtitle="Review official artisan quotations.">
      {msg && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{msg}</p>}
      {unauth ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center">
          <Link href="/login" className="inline-flex min-h-12 items-center rounded-full bg-[#B85A3A] px-6 text-sm font-bold text-white">
            Login to view Bulk Requests
          </Link>
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center space-y-3">
          <p className="text-[#685547]">No bulk requests yet.</p>
          <Link href="/bulk-orders" className="inline-flex min-h-12 items-center rounded-full bg-[#1F3A5F] px-6 text-sm font-bold text-white">
            Request Bulk Quote
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((r) => {
            const activeQuote = r.quotes?.find((q) => q.status === "sent");
            return (
              <div key={r.id} className="rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#1F3A5F]">{r.request_number}</span>
                    <h2 className="text-lg font-bold text-[#2B1D14]">{r.product?.title_en || r.product_id}</h2>
                    <p className="text-xs text-[#685547]">
                      {r.quantity} {r.unit} · {r.delivery_location}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#C98A1A]/20 px-3 py-1 text-xs font-bold capitalize text-[#7A5109]">
                    {r.status.replace(/_/g, " ")}
                  </span>
                </div>

                {activeQuote && (
                  <div className="rounded-2xl border border-[#2C5E3B]/30 bg-[#EEF6F0] p-4 space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-bold text-[#2C5E3B]">
                        Official Quote: ₹{activeQuote.total_amount.toLocaleString("en-IN")}
                      </p>
                      <span className="text-xs text-[#685547]">
                        ₹{activeQuote.unit_price}/unit + ₹{activeQuote.delivery_charge} delivery · {activeQuote.production_days} days · Valid until {activeQuote.valid_until}
                      </span>
                    </div>
                    {activeQuote.terms_note && <p className="text-xs text-[#2B1D14]">{activeQuote.terms_note}</p>}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void respond(r.id, "accept")}
                        className="min-h-11 rounded-full bg-[#2C5E3B] px-5 text-xs font-bold text-white"
                      >
                        Accept Quote & Create Order
                      </button>
                      <button
                        type="button"
                        onClick={() => void respond(r.id, "revision")}
                        className="min-h-11 rounded-full border border-[#1F3A5F] bg-white px-4 text-xs font-bold text-[#1F3A5F]"
                      >
                        Request Revision
                      </button>
                      <button
                        type="button"
                        onClick={() => void respond(r.id, "reject")}
                        className="min-h-11 rounded-full border border-red-300 bg-white px-4 text-xs font-bold text-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </CustomerPortalLayout>
  );
}
