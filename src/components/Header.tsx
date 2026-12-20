"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  Globe,
  Home,
  LayoutDashboard,
  LogOut,
  Mic,
  PackageCheck,
  Store,
  UserPlus,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_OPTIONS, isSupportedLanguage } from "@/lib/i18n/translations";
import type { LanguageCode } from "@/lib/types";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { copy, setLang, lang, speak, sessionUser, logoutUser } = useApp();

  const navItems = sessionUser
    ? [
        { href: "/", label: copy.nav.home, icon: Home },
        { href: "/marketplace", label: copy.nav.marketplace, icon: Store },
        { href: "/sell", label: copy.nav.sell, icon: Mic },
        { href: "/enquiries", label: copy.nav.enquiries, icon: ClipboardList },
        {
          href: "/dashboard",
          label:
            lang === "kn-IN"
              ? "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್"
              : lang === "hi-IN"
                ? "डैशबोर्ड"
                : lang === "mr-IN"
                  ? "डॅशबोर्ड"
                  : "Dashboard",
          icon: LayoutDashboard,
        },
        {
          href: "/orders",
          label:
            lang === "kn-IN"
              ? "ನನ್ನ ಆರ್ಡರ್‌ಗಳು"
              : lang === "hi-IN"
                ? "मेरे ऑर्डर"
                : lang === "mr-IN"
                  ? "माझे ऑर्डर"
                  : "My Orders",
          icon: PackageCheck,
        },
      ]
    : [
        { href: "/", label: copy.nav.home, icon: Home },
        { href: "/marketplace", label: copy.nav.marketplace, icon: Store },
        { href: "/sell", label: copy.nav.sell, icon: Mic },
        { href: "/enquiries", label: copy.nav.enquiries, icon: ClipboardList },
        { href: "/join", label: copy.nav.onboard, icon: UserPlus },
      ];

  const handleLanguageSelect = (nextValue: string) => {
    if (!isSupportedLanguage(nextValue)) return;
    const nextLang: LanguageCode = nextValue;
    setLang(nextLang);
    const confirmMap: Record<LanguageCode, string> = {
      "kn-IN": "ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.",
      "en-IN": "Switched to English.",
      "hi-IN": "हिंदी भाषा चुनी गई है।",
      "mr-IN": "मराठी भाषा निवडली आहे.",
    };
    void speak(confirmMap[nextLang], nextLang);
  };

  const handleLogout = async () => {
    await logoutUser();
    router.push("/join");
    router.refresh();
  };

  const logoutLabel =
    lang === "kn-IN"
      ? "ಲಾಗ್‌ಔಟ್"
      : lang === "hi-IN"
        ? "लॉगआउट"
        : lang === "mr-IN"
          ? "लॉगआउट"
          : "Logout";

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DACA] bg-[#FAF6F0]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:py-3">
        <Link
          href="/"
          className="flex min-h-12 shrink-0 items-center gap-2.5 rounded-xl px-1 transition hover:opacity-90"
          aria-label={copy.appName}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B85A3A] text-lg font-bold text-white shadow-sm">
            ಕ
          </span>
          <div className="leading-tight">
            <span className="block font-display text-xl font-bold text-[#2B1D14]">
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
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-11 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition ${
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
          {sessionUser && (
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex min-h-11 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-[#B85A3A] transition hover:bg-[#F5E7E0]"
              aria-label={logoutLabel}
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{logoutLabel}</span>
            </button>
          )}
        </nav>

        <label className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-[#1F3A5F] bg-white px-3 py-1.5 text-sm font-bold text-[#1F3A5F] shadow-sm transition hover:bg-[#F3F6FA]">
          <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sr-only">{copy.langToggle.ariaLabel}</span>
          <select
            aria-label={copy.langToggle.ariaLabel}
            value={lang}
            onChange={(e) => handleLanguageSelect(e.target.value)}
            className="min-h-8 cursor-pointer bg-transparent pr-1 text-sm font-bold text-[#1F3A5F] focus:outline-none"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.nativeLabel}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Mobile horizontal icon strip */}
      <nav
        className="flex items-center justify-between gap-1 overflow-x-auto border-t border-[#E5DACA]/70 bg-[#FAF6F0] px-2 py-1.5 md:hidden"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-12 min-w-[60px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold transition ${
                active ? "bg-[#EFE3D2] text-[#B85A3A]" : "text-[#685547]"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="max-w-[72px] truncate">{item.label}</span>
            </Link>
          );
        })}
        {sessionUser && (
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex min-h-12 min-w-[60px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold text-[#B85A3A]"
            aria-label={logoutLabel}
          >
            <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{logoutLabel}</span>
          </button>
        )}
      </nav>
    </header>
  );
}
