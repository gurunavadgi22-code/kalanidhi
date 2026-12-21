"use client";

import { useEffect, useState } from "react";
import { AdminPortalLayout } from "@/components/AdminPortalNav";
import type { ArtisanProfileExt } from "@/lib/types-v2";

export default function AdminArtisansPage() {
  const [list, setList] = useState<ArtisanProfileExt[]>([]);

  const load = async () => {
    const res = await fetch("/api/v2/admin/overview", { cache: "no-store" });
    if (res.ok) {
      const d = (await res.json()) as { artisanProfiles?: ArtisanProfileExt[] };
      setList(d.artisanProfiles || []);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const verify = async (id: string, status: "verified" | "rejected") => {
    await fetch("/api/v2/admin/verify-artisan", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await load();
  };

  return (
    <AdminPortalLayout title="Artisan Verification Queue" subtitle="Approve or reject village artisan profiles.">
      <div className="space-y-3">
        {list.length === 0 ? (
          <div className="rounded-3xl border border-[#E5DACA] bg-white p-8 text-center text-[#685547]">
            No extended artisan verification requests yet.
          </div>
        ) : (
          list.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm">
              <div>
                <h2 className="text-lg font-bold text-[#2B1D14]">{a.shop_name}</h2>
                <p className="text-xs text-[#685547]">
                  {a.craft_specialty} · {a.village}, {a.district} · Status: <strong>{a.verification_status}</strong>
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => void verify(a.id, "verified")} className="min-h-10 rounded-full bg-[#2C5E3B] px-4 text-xs font-bold text-white">Verify</button>
                <button type="button" onClick={() => void verify(a.id, "rejected")} className="min-h-10 rounded-full border border-red-300 px-4 text-xs font-bold text-red-700">Reject</button>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminPortalLayout>
  );
}
