"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArtisanPortalLayout } from "@/components/ArtisanPortalNav";
import { ArtisanVerificationCard } from "@/components/ArtisanVerificationCard";
import { useApp } from "@/context/AppContext";
import type { VerificationStatus } from "@/lib/types";

export default function ArtisanProfileSettingsPage() {
  const { sessionUser, artisanSessionId } = useApp();
  const [artisanInfo, setArtisanInfo] = useState<{
    id: string;
    verification_status?: VerificationStatus | "not_submitted";
    verification_note?: string | null;
    has_id_proof?: boolean;
  } | null>(null);

  useEffect(() => {
    fetch("/api/artisans/id-proof")
      .then((r) => (r.ok ? r.json() : { artisan: null }))
      .then((d) => setArtisanInfo(d?.artisan || null))
      .catch(() => {});
  }, []);

  return (
    <ArtisanPortalLayout title="Artisan Profile" subtitle="Share your public artisan storefront and manage ID proof verification.">
      <div className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm">
        <p className="text-lg font-bold text-[#2B1D14]">{sessionUser?.full_name || "Artisan Studio"}</p>
        <p className="text-sm text-[#685547]">Mobile: {sessionUser?.phone || "—"}</p>
        <div className="flex flex-wrap gap-3">
          <Link href={`/artisan/${artisanInfo?.id || artisanSessionId}`} className="inline-flex min-h-12 items-center rounded-full bg-[#2C5E3B] px-6 text-sm font-bold text-white">
            Open Public Profile
          </Link>
          <Link href="/onboarding" className="inline-flex min-h-12 items-center rounded-full border-2 border-[#B85A3A] px-6 text-sm font-bold text-[#B85A3A]">
            Voice Profile Setup
          </Link>
        </div>
      </div>

      <ArtisanVerificationCard
        artisanId={artisanInfo?.id}
        initialStatus={artisanInfo?.verification_status || "not_submitted"}
        initialNote={artisanInfo?.verification_note || null}
        hasIdProof={Boolean(artisanInfo?.has_id_proof)}
      />
    </ArtisanPortalLayout>
  );
}
