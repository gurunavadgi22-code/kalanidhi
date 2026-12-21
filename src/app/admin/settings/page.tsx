"use client";

import { useEffect, useState } from "react";
import { AdminPortalLayout } from "@/components/AdminPortalNav";
import type { PlatformSettings } from "@/lib/types-v2";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    fetch("/api/v2/admin/overview", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setSettings(d?.settings || null));
  }, []);

  const save = async () => {
    if (!settings) return;
    setSaved("");
    const res = await fetch("/api/v2/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) setSaved("Platform settings saved.");
  };

  return (
    <AdminPortalLayout title="Platform Settings" subtitle="Configure COD, online payment flags, and minimum bulk quantities.">
      {!settings ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-6 text-sm text-[#685547]">
          Sign in as Admin via /admin to edit settings.
        </div>
      ) : (
        <div className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm">
          {saved && <p className="text-sm font-bold text-[#2C5E3B]">{saved}</p>}
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input type="checkbox" checked={settings.cod_enabled} onChange={(e) => setSettings({ ...settings, cod_enabled: e.target.checked })} className="h-5 w-5" />
            <span>Enable Cash on Delivery (COD)</span>
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input type="checkbox" checked={settings.online_payments_enabled} onChange={(e) => setSettings({ ...settings, online_payments_enabled: e.target.checked })} className="h-5 w-5" />
            <span>Allow Online Payments (requires server gateway keys)</span>
          </label>
          <label className="block space-y-1 text-sm font-bold">
            <span>Minimum Bulk Quantity</span>
            <input type="number" min={1} value={settings.min_bulk_quantity} onChange={(e) => setSettings({ ...settings, min_bulk_quantity: Number(e.target.value) })} className="min-h-11 w-40 rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
          </label>
          <button type="button" onClick={() => void save()} className="min-h-12 rounded-full bg-[#1F3A5F] px-7 text-sm font-bold text-white">
            Save Settings
          </button>
        </div>
      )}
    </AdminPortalLayout>
  );
}
