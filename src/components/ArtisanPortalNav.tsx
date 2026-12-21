"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Boxes,
  FileText,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Mic,
  Package,
  PackageCheck,
  Settings,
  ShieldCheck,
  Sparkles,
  Store,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getPortalText } from "@/lib/i18n/portal-strings";
import { openKalaaAI } from "@/lib/utils/ai-events";
import { cn } from "@/lib/utils/cn";

export function ArtisanPortalLayout({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logoutUser, lang } = useApp();
  const t = getPortalText(lang).artisanNav;

  const handleLogout = async () => {
    await fetch("/api/v2/auth/logout", { method: "POST" }).catch(() => {});
    await logoutUser();
    router.push("/login");
    router.refresh();
  };

  const links = [
    { href: "/artisan/dashboard", key: "overview", label: t.overview, icon: LayoutDashboard },
    { href: "/artisan/products", key: "products", label: t.myProducts, icon: Store },
    { href: "/artisan/products/add", key: "add", label: t.addNewProduct, icon: Mic },
    { href: "/artisan/inventory", key: "inventory", label: t.inventory, icon: Boxes },
    { href: "/artisan/orders", key: "orders", label: t.incomingOrders, icon: PackageCheck },
    { href: "/artisan/bulk-orders", key: "bulk", label: t.bulkOrderRequests, icon: Package },
    { href: "/artisan/quotations", key: "quotations", label: t.submitQuotations, icon: FileText },
    { href: "/enquiries", key: "messages", label: t.customerMessages, icon: MessageSquare },
    { href: "/artisan/earnings", key: "analytics", label: t.salesAnalytics, icon: BarChart3 },
    { href: "/artisan/earnings", key: "earnings", label: t.earnings, icon: IndianRupee },
    { href: "/artisan/profile", key: "profile", label: t.artisanProfile, icon: User },
    { href: "/artisan/profile", key: "verification", label: t.verificationStatus, icon: ShieldCheck },
    { href: "/artisan/settings", key: "settings", label: t.settings, icon: Settings },
  ];

  return (
    <div className="min-h-[calc(100vh-120px)] bg-[#F3F1EA]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Deep Forest Green Business Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-3xl bg-[#1B3B28] p-4 text-[#EDF4EF] shadow-lg lg:sticky lg:top-24">
            <div className="mb-4 border-b border-white/15 pb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C96A49] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                {t.badge}
              </span>
              <p className="mt-2 text-xs text-[#C7D9CC]">
                {t.subtitle}
              </p>
            </div>

            <nav aria-label="Artisan sidebar" className="flex gap-1.5 overflow-x-auto lg:flex-col">
              {links.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href &&
                  !["earnings", "verification"].includes(item.key);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={cn(
                      "flex min-h-10 shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition",
                      active
                        ? "bg-[#C96A49] text-white shadow-sm"
                        : "text-[#E2EDE5] hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={() => openKalaaAI("How do I sell a handmade basket?")}
                className="mt-1 flex min-h-10 shrink-0 items-center gap-2.5 rounded-xl bg-white/10 px-3.5 py-2 text-left text-sm font-bold text-[#F6DFA2] transition hover:bg-white/20"
              >
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">{t.aiAssistant}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="mt-1 flex min-h-10 shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2 text-left text-sm font-semibold text-[#F6B49E] transition hover:bg-white/10"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">{t.logout}</span>
              </button>
            </nav>
          </div>
        </aside>

        {/* Clean Warm Cream Business Workspace */}
        <section className="min-w-0 space-y-6 lg:col-span-9">
          <header className="flex flex-col gap-4 rounded-3xl border border-[#DDD8CC] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-bold text-[#1B3B28] sm:text-3xl">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-[#5B655D]">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
          </header>
          {children}
        </section>
      </div>
    </div>
  );
}
