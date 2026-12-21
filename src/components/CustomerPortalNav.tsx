"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  FileText,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  PackageCheck,
  Settings,
  ShoppingCart,
  Sparkles,
  Store,
  Truck,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { openKalaaAI } from "@/lib/utils/ai-events";
import { cn } from "@/lib/utils/cn";

export function CustomerPortalLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logoutUser, cartCount } = useApp();

  const handleLogout = async () => {
    await fetch("/api/v2/auth/logout", { method: "POST" }).catch(() => {});
    await logoutUser();
    router.push("/login");
    router.refresh();
  };

  const links = [
    { href: "/customer/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/marketplace", label: "Explore Marketplace", icon: Store },
    { href: "/customer/cart", label: "My Cart", icon: ShoppingCart, badge: cartCount },
    { href: "/customer/orders", label: "My Orders", icon: PackageCheck },
    { href: "/customer/orders", label: "Track Orders", icon: Truck },
    { href: "/customer/bulk-orders", label: "Bulk Orders", icon: Package },
    { href: "/customer/bulk-orders", label: "My Quotations", icon: FileText },
    { href: "/customer/wishlist", label: "Wishlist", icon: Heart },
    { href: "/enquiries", label: "Messages", icon: MessageSquare },
    { href: "/customer/payments", label: "Notifications & Payments", icon: Bell },
    { href: "/customer/profile", label: "My Profile", icon: User },
    { href: "/customer/profile", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-[calc(100vh-120px)] bg-[#F7F1E8]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Warm Ivory & White Shopping Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-3xl border border-[#E6DAC8] bg-white p-4 shadow-sm lg:sticky lg:top-24">
            <div className="mb-4 border-b border-[#F1E9DD] pb-3">
              <span className="inline-flex items-center rounded-full bg-[#B85A3A]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#B85A3A]">
                Customer Shopping
              </span>
              <p className="mt-1.5 text-xs text-[#685547]">
                Warm handmade discovery & orders
              </p>
            </div>

            <nav aria-label="Customer sidebar" className="flex gap-1.5 overflow-x-auto lg:flex-col">
              {links.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href &&
                  !["Track Orders", "My Quotations", "Settings"].includes(item.label);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                      "flex min-h-10 shrink-0 items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-sm font-semibold transition",
                      active
                        ? "bg-[#B85A3A] text-white shadow-sm"
                        : "text-[#3B2B20] hover:bg-[#FAF3E9] hover:text-[#B85A3A]"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="whitespace-nowrap">{item.label}</span>
                    </span>
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-bold",
                          active ? "bg-white/25 text-white" : "bg-[#2C5E3B] text-white"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={() => openKalaaAI("Show handmade products under ₹500")}
                className="flex min-h-10 shrink-0 items-center gap-2.5 rounded-2xl bg-[#EEF5EF] px-3.5 py-2 text-left text-sm font-bold text-[#2C5E3B] transition hover:bg-[#2C5E3B] hover:text-white"
              >
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">AI Shopping Assistant</span>
              </button>

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="mt-1 flex min-h-10 shrink-0 items-center gap-2.5 rounded-2xl px-3.5 py-2 text-left text-sm font-semibold text-[#974327] transition hover:bg-[#FDEEE7]"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Logout</span>
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Light Shopping Surface */}
        <section className="min-w-0 space-y-6 lg:col-span-9">
          <header className="rounded-3xl border border-[#E6DAC8] bg-white p-5 shadow-sm sm:p-6">
            <h1 className="font-display text-2xl font-bold text-[#2B1D14] sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-[#685547] sm:text-base">{subtitle}</p>}
          </header>
          {children}
        </section>
      </div>
    </div>
  );
}
