"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import type { LucideIcon } from "lucide-react";

export interface PortalNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

interface PortalShellProps {
  badgeText: string;
  title: string;
  subtitle?: string;
  navItems: PortalNavItem[];
  accentColor?: "terracotta" | "forest" | "indigo" | "espresso";
  actions?: React.ReactNode;
  children: React.ReactNode;
}

const ACCENT_MAP = {
  terracotta: "bg-[#B85A3A] text-white",
  forest: "bg-[#2C5E3B] text-white",
  indigo: "bg-[#1F3A5F] text-white",
  espresso: "bg-[#2B1D14] text-white",
};

export function PortalShell({
  badgeText,
  title,
  subtitle,
  navItems,
  accentColor = "terracotta",
  actions,
  children,
}: PortalShellProps) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0 space-y-1">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider",
              ACCENT_MAP[accentColor]
            )}
          >
            {badgeText}
          </span>
          <h1 className="font-display text-2xl font-bold text-[#2B1D14] sm:text-3xl">{title}</h1>
          {subtitle && <p className="text-sm text-[#685547] sm:text-base">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label={title}
            className="flex gap-1.5 overflow-x-auto rounded-2xl border border-[#E5DACA] bg-white p-2 shadow-sm lg:flex-col"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex min-h-11 shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition",
                    active
                      ? ACCENT_MAP[accentColor]
                      : "text-[#2B1D14] hover:bg-[#FAF6F0]"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-bold",
                        active ? "bg-white/25 text-white" : "bg-[#B85A3A]/15 text-[#B85A3A]"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 space-y-6 lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
