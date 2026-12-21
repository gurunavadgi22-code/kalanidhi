"use client";

import Link from "next/link";
import { Mic, UserPlus, Users } from "lucide-react";
import { CoordinatorPortalLayout } from "@/components/CoordinatorPortalNav";

export default function CoordinatorDashboardPage() {
  return (
    <CoordinatorPortalLayout
      title="Coordinator Dashboard"
      subtitle="Assist village artisans with onboarding and photo uploads. Private customer data and admin actions are restricted."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link href="/coordinator/onboarding" className="rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm hover:border-[#B85A3A] space-y-2">
          <UserPlus className="h-7 w-7 text-[#B85A3A]" />
          <h2 className="text-lg font-bold text-[#2B1D14]">Assisted Artisan Onboarding</h2>
          <p className="text-sm text-[#685547]">Help artisans speak their details in Kannada, Hindi, Marathi, or English.</p>
        </Link>
        <Link href="/coordinator/artisans" className="rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm hover:border-[#2C5E3B] space-y-2">
          <Users className="h-7 w-7 text-[#2C5E3B]" />
          <h2 className="text-lg font-bold text-[#2B1D14]">Regional Artisan Roster</h2>
          <p className="text-sm text-[#685547]">View public artisan profiles in your assigned district.</p>
        </Link>
        <Link href="/artisan/products/add" className="rounded-3xl border border-[#E5DACA] bg-[#FFF8EB] p-6 shadow-sm hover:border-[#C98A1A] space-y-2 sm:col-span-2">
          <Mic className="h-7 w-7 text-[#B85A3A]" />
          <h2 className="text-lg font-bold text-[#2B1D14]">Help Upload Product Photo (Easy Mode)</h2>
          <p className="text-sm text-[#685547]">Use the 6-step guided voice wizard alongside the artisan.</p>
        </Link>
      </div>
    </CoordinatorPortalLayout>
  );
}
