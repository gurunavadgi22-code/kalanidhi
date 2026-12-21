"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, ShieldCheck, Truck } from "lucide-react";
import { CustomerPortalLayout } from "@/components/CustomerPortalNav";
import { useApp } from "@/context/AppContext";
import { validateAddress } from "@/lib/validation";

export default function CustomerCheckoutPage() {
  const router = useRouter();
  const { sessionUser, refreshCartCount } = useApp();

  const [recipientName, setRecipientName] = useState(sessionUser?.full_name || "");
  const [phone, setPhone] = useState(sessionUser?.phone || "");
  const [village, setVillage] = useState("");
  const [street, setStreet] = useState("");
  const [district, setDistrict] = useState("Belagavi");
  const [stateName, setStateName] = useState("Karnataka");
  const [pincode, setPincode] = useState("590001");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "ONLINE">("COD");
  const [onlineConfigured, setOnlineConfigured] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/v2/payments/status")
      .then((r) => r.json())
      .then((d) => setOnlineConfigured(Boolean(d.onlinePaymentConfigured)))
      .catch(() => {});
  }, []);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const addr = validateAddress({
      recipient_name: recipientName,
      phone,
      village,
      street,
      district,
      state: stateName,
      pincode,
    });
    if (!addr.ok || !addr.value) {
      setError(addr.error || "Please complete a valid address.");
      return;
    }

    setSubmitting(true);
    try {
      const idempKey = `chk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const res = await fetch("/api/v2/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_source: "CART",
          customer_name: addr.value.recipient_name,
          customer_phone: addr.value.phone,
          address: addr.value,
          payment_method: paymentMethod,
          idempotency_key: idempKey,
        }),
      });
      const data = (await res.json()) as {
        order?: { id: string };
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error || "Could not place order.");
        return;
      }
      await refreshCartCount();
      router.push(`/customer/orders/${data.order.id}/track`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CustomerPortalLayout
      title="Checkout"
      subtitle="COD orders stay PENDING until cash is physically collected on delivery."
    >
      <form
        onSubmit={handlePlaceOrder}
        className="space-y-5 rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm"
      >
        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
            {error}
          </p>
        )}

        <h2 className="font-display text-xl font-bold text-[#2B1D14]">Delivery Address</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-bold">
            <span>Recipient Name</span>
            <input required value={recipientName} onChange={(e) => setRecipientName(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base" />
          </label>
          <label className="space-y-1 text-sm font-bold">
            <span>Mobile (+91)</span>
            <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base" />
          </label>
          <label className="space-y-1 text-sm font-bold">
            <span>Village / Town</span>
            <input required value={village} onChange={(e) => setVillage(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base" />
          </label>
          <label className="space-y-1 text-sm font-bold">
            <span>Street / Landmark</span>
            <input required value={street} onChange={(e) => setStreet(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base" />
          </label>
          <label className="space-y-1 text-sm font-bold">
            <span>District</span>
            <input required value={district} onChange={(e) => setDistrict(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base" />
          </label>
          <label className="space-y-1 text-sm font-bold">
            <span>State</span>
            <input required value={stateName} onChange={(e) => setStateName(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base" />
          </label>
          <label className="space-y-1 text-sm font-bold">
            <span>PIN Code (6 digits)</span>
            <input required inputMode="numeric" value={pincode} onChange={(e) => setPincode(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base" />
          </label>
        </div>

        <div className="space-y-3 border-t border-[#E5DACA] pt-4">
          <h2 className="font-display text-xl font-bold text-[#2B1D14]">Payment Method</h2>
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-[#2C5E3B] bg-[#EEF6F0] p-4">
            <input type="radio" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} className="mt-1" />
            <div>
              <p className="flex items-center gap-1.5 font-bold text-[#2B1D14]">
                <Truck className="h-4 w-4 text-[#2C5E3B]" /> Cash on Delivery (COD)
              </p>
              <p className="text-xs text-[#685547]">
                Payment status starts as PENDING and updates to PAID only after cash is collected.
              </p>
            </div>
          </label>

          <label className={`flex items-start gap-3 rounded-2xl border p-4 ${onlineConfigured ? "cursor-pointer border-[#E5DACA]" : "opacity-60 border-dashed border-[#D8CBB8]"}`}>
            <input
              type="radio"
              disabled={!onlineConfigured}
              checked={paymentMethod === "ONLINE"}
              onChange={() => setPaymentMethod("ONLINE")}
              className="mt-1"
            />
            <div>
              <p className="flex items-center gap-1.5 font-bold text-[#2B1D14]">
                <CreditCard className="h-4 w-4 text-[#1F3A5F]" /> Online Payment
              </p>
              <p className="text-xs text-[#685547]">
                {onlineConfigured
                  ? "Verified server-side with signed payment webhook."
                  : "Not configured yet on the server. Cash on Delivery (COD) is active — no fake payments allowed."}
              </p>
            </div>
          </label>
        </div>

        <p className="flex items-center gap-1.5 text-xs text-[#685547]">
          <ShieldCheck className="h-4 w-4 text-[#2C5E3B]" />
          Atomic stock reservation & idempotency protection enabled.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="min-h-14 w-full rounded-full bg-[#B85A3A] text-base font-bold text-white shadow hover:bg-[#974327] disabled:opacity-60"
        >
          {submitting ? "Confirming order..." : `Place Order (${paymentMethod})`}
        </button>
      </form>
    </CustomerPortalLayout>
  );
}
