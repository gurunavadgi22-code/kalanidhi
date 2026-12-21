"use client";

import Link from "next/link";
import { CoordinatorPortalLayout } from "@/components/CoordinatorPortalNav";

export default function CoordinatorOnboardingPage() {
  return (
    <CoordinatorPortalLayout title="Assisted Artisan Onboarding" subtitle="Step-by-step field onboarding for village artisans.">
      <div className="rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm space-y-4">
        <p className="text-sm leading-relaxed text-[#685547]">
          Coordinators can guide artisans using either the voice-first onboarding flow or the full registration form with Easy Mode enabled automatically.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/onboarding" className="inline-flex min-h-12 items-center rounded-full bg-[#B85A3A] px-6 text-sm font-bold text-white">
            Start Voice Onboarding
          </Link>
          <Link href="/artisan/register" className="inline-flex min-h-12 items-center rounded-full border-2 border-[#2C5E3B] px-6 text-sm font-bold text-[#2C5E3B]">
            Full Artisan Registration Form
          </Link>
        </div>
      </div>
    </CoordinatorPortalLayout>
  );
}
