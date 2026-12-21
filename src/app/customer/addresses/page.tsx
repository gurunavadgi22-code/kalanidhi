"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { CustomerPortalLayout } from "@/components/CustomerPortalNav";
import type { AddressRecord } from "@/lib/types-v2";

export default function CustomerAddressesPage() {
  const [addresses, setAddresses] = useState<AddressRecord[]>([]);
  const [form, setForm] = useState({
    label: "Home",
    recipient_name: "",
    phone: "",
    village: "",
    street: "",
    district: "Belagavi",
    state: "Karnataka",
    pincode: "590001",
  });
  const [error, setError] = useState("");

  const load = async () => {
    const res = await fetch("/api/v2/addresses", { cache: "no-store" });
    if (res.ok) {
      const d = (await res.json()) as { addresses?: AddressRecord[] };
      setAddresses(d.addresses || []);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/v2/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(d.error || "Could not save address.");
      return;
    }
    setForm({ ...form, recipient_name: "", phone: "", village: "", street: "" });
    await load();
  };

  const del = async (id: string) => {
    await fetch(`/api/v2/addresses?id=${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <CustomerPortalLayout title="Saved Addresses" subtitle="Manage your village, street, district, state, and PIN code.">
      <form onSubmit={add} className="grid grid-cols-1 gap-3 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm sm:grid-cols-2">
        {error && <p role="alert" className="text-sm font-semibold text-red-700 sm:col-span-2">{error}</p>}
        <input required placeholder="Recipient name" value={form.recipient_name} onChange={(e) => setForm({ ...form, recipient_name: e.target.value })} className="min-h-11 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
        <input required placeholder="Mobile (+91)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="min-h-11 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
        <input required placeholder="Village / Town" value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} className="min-h-11 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
        <input required placeholder="Street / Landmark" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} className="min-h-11 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
        <input required placeholder="District" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="min-h-11 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
        <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="min-h-11 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
        <input required placeholder="PIN Code" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} className="min-h-11 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
        <button type="submit" className="min-h-11 rounded-full bg-[#1F3A5F] px-6 text-sm font-bold text-white">Save Address</button>
      </form>

      <div className="space-y-3">
        {addresses.map((a) => (
          <div key={a.id} className="flex items-start justify-between gap-3 rounded-2xl border border-[#E5DACA] bg-white p-4">
            <div>
              <p className="font-bold text-[#2B1D14]">{a.recipient_name} ({a.label})</p>
              <p className="text-sm text-[#685547]">
                {a.street}, {a.village}, {a.district}, {a.state} - {a.pincode}
              </p>
              <p className="text-xs text-[#685547]">+91 {a.phone}</p>
            </div>
            <button type="button" onClick={() => void del(a.id)} aria-label="Delete address" className="p-2 text-red-600 hover:bg-red-50 rounded-full">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </CustomerPortalLayout>
  );
}
