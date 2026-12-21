"use client";

import Link from "next/link";
import { ArtisanPortalLayout } from "@/components/ArtisanPortalNav";
import { useApp } from "@/context/AppContext";

export default function ArtisanProfileSettingsPage() {
  const { sessionUser, artisanSessionId } = useApp();
  return (
    <ArtisanPortalLayout title="Artisan Profile" subtitle="Share your public artisan storefront and QR profile.">
      <div className="rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm space-y-4">
        <p className="text-lg font-bold text-[#2B1D14]">{sessionUser?.full_name || "Artisan Studio"}</p>
        <p className="text-sm text-[#685547]">Mobile: {sessionUser?.phone || "—"}</p>
        <div className="flex flex-wrap gap-3">
          <Link href={`/artisan/${artisanSessionId}`} className="inline-flex min-h-12 items-center rounded-full bg-[#2C5E3B] px-6 text-sm font-bold text-white">
            Open Public Profile
          </Link>
          <Link href="/onboarding" className="inline-flex min-h-12 items-center rounded-full border-2 border-[#B85A3A] px-6 text-sm font-bold text-[#B85A3A]">
            Voice Profile Setup
          </Link>
        </div>
      </div>
    </ArtisanPortalLayout>
  );
}
