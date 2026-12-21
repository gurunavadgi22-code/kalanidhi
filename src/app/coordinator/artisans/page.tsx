"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CoordinatorPortalLayout } from "@/components/CoordinatorPortalNav";
import type { Artisan } from "@/lib/types";

export default function CoordinatorArtisansPage() {
  const [artisans, setArtisans] = useState<Artisan[]>([]);
  useEffect(() => {
    fetch("/api/artisans").then((r) => r.json()).then((d) => setArtisans(d.artisans || []));
  }, []);

  return (
    <CoordinatorPortalLayout title="Assigned District Artisans" subtitle="Public artisan profiles only — private credentials are never exposed.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {artisans.map((a) => (
          <Link key={a.id} href={`/artisan/${a.id}`} className="flex items-center gap-4 rounded-2xl border border-[#E5DACA] bg-white p-4 hover:border-[#B85A3A]">
            <img src={a.profile_photo_url} alt={a.name} className="h-14 w-14 rounded-full object-cover" />
            <div>
              <p className="font-bold text-[#2B1D14]">{a.name}</p>
              <p className="text-xs text-[#685547]">{a.craft} · {a.place}</p>
            </div>
          </Link>
        ))}
      </div>
    </CoordinatorPortalLayout>
  );
}
