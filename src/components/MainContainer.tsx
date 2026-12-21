"use client";

import { usePathname } from "next/navigation";

const FULL_BLEED_PREFIXES = [
  "/customer/",
  "/admin/",
  "/coordinator/",
  "/artisan/dashboard",
  "/artisan/products",
  "/artisan/inventory",
  "/artisan/orders",
  "/artisan/bulk-orders",
  "/artisan/quotations",
  "/artisan/earnings",
  "/artisan/profile",
  "/artisan/settings",
];

export function MainContainer({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const isFullBleed =
    pathname === "/" || FULL_BLEED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  return (
    <main
      id="main-content"
      className={
        isFullBleed
          ? "w-full flex-1"
          : "mx-auto w-full max-w-6xl flex-1 px-4 pb-10 pt-6 sm:px-6"
      }
    >
      {children}
    </main>
  );
}
