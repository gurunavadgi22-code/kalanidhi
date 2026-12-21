"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  Package,
  PackageCheck,
  Settings,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users & Roles", icon: Users },
  { href: "/admin/artisans", label: "Artisan Verify", icon: ShieldCheck },
  { href: "/admin/products", label: "Products", icon: Store },
  { href: "/admin/orders", label: "Orders", icon: PackageCheck },
  { href: "/admin/bulk-orders", label: "Bulk Requests", icon: Package },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminPortalLayout({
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
    <div className="min-h-[calc(100vh-120px)] bg-[#F1F4F8]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Deep Navy / Charcoal Control Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl bg-[#142136] p-4 text-[#E2E8F0] shadow-lg lg:sticky lg:top-24">
            <div className="mb-4 border-b border-white/10 pb-3">
              <span className="inline-flex items-center rounded-md bg-[#2563EB] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                Admin Control Panel
              </span>
              <p className="mt-2 text-xs text-[#94A3B8]">
                System governance & verification
              </p>
            </div>

            <nav aria-label="Admin sidebar" className="flex gap-1.5 overflow-x-auto lg:flex-col">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex min-h-10 shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition",
                      active
                        ? "bg-[#2563EB] text-white"
                        : "text-[#CBD5E1] hover:bg-white/10 hover:text-white"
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

        {/* Neutral Business Management Workspace */}
        <section className="min-w-0 space-y-6 lg:col-span-9">
          <header className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm sm:p-6">
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-[#475569]">{subtitle}</p>}
          </header>
          {children}
        </section>
      </div>
    </div>
  );
}
