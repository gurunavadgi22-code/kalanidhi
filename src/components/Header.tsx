"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Globe, Home, Mic, Store, UserPlus } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function Header() {
  const pathname = usePathname();
  const { copy, toggleLang, lang, speak } = useApp();

  const navItems = [
    { href: "/", label: copy.nav.home, icon: Home },
    { href: "/marketplace", label: copy.nav.marketplace, icon: Store },
    { href: "/sell", label: copy.nav.sell, icon: Mic },
    { href: "/enquiries", label: copy.nav.enquiries, icon: ClipboardList },
    { href: "/onboarding", label: copy.nav.onboard, icon: UserPlus },
  ];

  const handleToggle = () => {
    const nextLang = lang === "kn-IN" ? "en-IN" : "kn-IN";
    toggleLang();
    speak(
      nextLang === "kn-IN" ? "ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ." : "Switched to English.",
      nextLang
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DACA] bg-[#FAF6F0]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <Link
          href="/"
          className="flex min-h-12 items-center gap-2.5 rounded-xl px-1 transition hover:opacity-90"
          aria-label={copy.appName}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B85A3A] text-lg font-bold text-white shadow-sm">
            ಕ
          </span>
          <div className="leading-tight">
            <span className="block font-[var(--font-fraunces)] text-xl font-bold text-[#2B1D14]">
              {copy.appName}
            </span>
            <span className="hidden text-xs font-medium text-[#685547] sm:block">
              Belagavi · Voice-First
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-11 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-[#2B1D14] text-[#FAF6F0]"
                    : "text-[#2B1D14] hover:bg-[#EFE5D8]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleToggle}
          aria-label={copy.langToggle.ariaLabel}
          className="flex min-h-12 items-center gap-2 rounded-full border-2 border-[#1F3A5F] bg-white px-4 py-2 text-sm font-bold text-[#1F3A5F] shadow-sm transition hover:bg-[#1F3A5F] hover:text-white"
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
          <span>{copy.langToggle.current}</span>
          <span className="opacity-50">→</span>
          <span className="rounded-full bg-[#1F3A5F]/10 px-2 py-0.5 text-xs">
            {copy.langToggle.switchTo}
          </span>
        </button>
      </div>

      {/* Mobile horizontal icon strip */}
      <nav
        className="flex items-center justify-around border-t border-[#E5DACA]/70 bg-[#FAF6F0] px-2 py-1.5 md:hidden"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
                active ? "bg-[#EFE3D2] text-[#B85A3A]" : "text-[#685547]"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="max-w-[70px] truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
