"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, UserPlus, Users } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const NAV_ITEMS = [
  { href: "/coordinator/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/coordinator/artisans", label: "Artisans", icon: Users },
  { href: "/coordinator/onboarding", label: "Assisted Onboarding", icon: UserPlus },
];

export function CoordinatorPortalLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-[calc(100vh-120px)] bg-[#EDF5F0]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="rounded-3xl border border-[#CBE0D2] bg-white p-4 shadow-sm lg:sticky lg:top-24">
            <div className="mb-4 border-b border-[#E3EFE7] pb-3">
              <span className="inline-flex items-center rounded-full bg-[#2C5E3B]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2C5E3B]">
                Coordinator Desk
              </span>
              <p className="mt-1.5 text-xs text-[#4F6B57]">
                Field artisan onboarding support
              </p>
            </div>
            <nav aria-label="Coordinator sidebar" className="flex gap-1.5 overflow-x-auto lg:flex-col">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex min-h-10 shrink-0 items-center gap-2.5 rounded-2xl px-3.5 py-2 text-sm font-semibold transition",
                      active
                        ? "bg-[#2C5E3B] text-white"
                        : "text-[#2A4231] hover:bg-[#E7F2EB]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <section className="min-w-0 space-y-6 lg:col-span-9">
          <header className="rounded-3xl border border-[#CBE0D2] bg-white p-5 shadow-sm sm:p-6">
            <h1 className="font-display text-2xl font-bold text-[#1B3B28] sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-[#4F6B57]">{subtitle}</p>}
          </header>
          {children}
        </section>
      </div>
    </div>
  );
}
