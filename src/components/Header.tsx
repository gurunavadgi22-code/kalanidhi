"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Accessibility,
  Globe,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  ShoppingCart,
  Sparkles,
  Store,
  UserPlus,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_OPTIONS, isSupportedLanguage } from "@/lib/i18n/translations";
import { getPortalText } from "@/lib/i18n/portal-strings";
import { openKalaaAI } from "@/lib/utils/ai-events";
import type { LanguageCode } from "@/lib/types";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    copy,
    setLang,
    lang,
    speak,
    sessionUser,
    logoutUser,
    easyMode,
    setEasyMode,
    cartCount,
  } = useApp();

  const dashboardHref =
    sessionUser?.role === "artisan"
      ? "/artisan/dashboard"
      : sessionUser?.role === "customer"
        ? "/customer/dashboard"
        : "/dashboard";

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

  const handleEasyToggle = () => {
    const next = !easyMode;
    setEasyMode(next);
    void speak(
      next
        ? lang === "kn-IN"
          ? "ಸುಲಭ ಮೋಡ್ ಚಾಲನೆ ಮಾಡಲಾಗಿದೆ. ದೊಡ್ಡ ಬಟನ್ ಮತ್ತು ಅಕ್ಷರಗಳು."
          : "Easy Mode enabled with larger buttons and clear fonts."
        : lang === "kn-IN"
          ? "ಸಾಮಾನ್ಯ ಮೋಡ್ ಚಾಲನೆ ಮಾಡಲಾಗಿದೆ."
          : "Normal Mode enabled."
    );
  };

  const handleLogout = async () => {
    await fetch("/api/v2/auth/logout", { method: "POST" }).catch(() => {});
    await logoutUser();
    router.push("/login");
    router.refresh();
  };

  const t = getPortalText(lang).header;

  const navItems = [
    { href: "/", label: t.home },
    { href: "/marketplace", label: t.marketplace },
    { href: "/marketplace#categories", label: t.categories },
    { href: "/artisans", label: t.artisans },
    { href: "/bulk-orders", label: t.bulkOrders },
    { href: "/about", label: t.about },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DACA] bg-[#FAF6F0]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl px-1 transition hover:opacity-90"
          aria-label="Kalaasetu"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B85A3A] text-lg font-bold text-white shadow-sm">
            ಕ
          </span>
          <div className="leading-tight">
            <span className="block font-display text-xl font-bold tracking-tight text-[#2B1D14]">
              {copy.appName}
            </span>
            <span className="hidden text-[11px] font-medium text-[#685547] xl:block">
              {t.brandSubtitle}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : !item.href.includes("#") && pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-[#2B1D14] text-[#FAF6F0]"
                    : "text-[#3A2920] hover:bg-[#EFE5D8] hover:text-[#B85A3A]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => openKalaaAI()}
            className="hidden min-h-10 items-center gap-1.5 rounded-full bg-[#2B1D14] px-3.5 text-xs font-bold text-[#F6DFA2] transition hover:bg-[#3E2A1E] sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.aiAssistant}</span>
          </button>

          <button
            type="button"
            onClick={handleEasyToggle}
            aria-pressed={easyMode}
            title="Easy Mode for village artisans"
            className={`hidden min-h-10 items-center gap-1 rounded-full border px-2.5 text-xs font-bold transition md:inline-flex ${
              easyMode
                ? "border-[#2C5E3B] bg-[#2C5E3B] text-white"
                : "border-[#E5DACA] bg-white text-[#2B1D14] hover:border-[#2C5E3B]"
            }`}
          >
            <Accessibility className="h-4 w-4" aria-hidden="true" />
            <span className="hidden 2xl:inline">{t.easy}</span>
          </button>

          <label className="flex min-h-10 shrink-0 items-center gap-1 rounded-full border border-[#D8CBB8] bg-white px-2.5 py-1 text-xs font-bold text-[#1F3A5F] shadow-sm transition hover:border-[#1F3A5F]">
            <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="sr-only">{copy.langToggle.ariaLabel}</span>
            <select
              aria-label={copy.langToggle.ariaLabel}
              value={lang}
              onChange={(e) => handleLanguageSelect(e.target.value)}
              className="cursor-pointer bg-transparent pr-1 font-bold text-[#1F3A5F] focus:outline-none"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </label>

          <Link
            href="/customer/cart"
            aria-label={t.cartAria}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5DACA] bg-white text-[#2B1D14] transition hover:border-[#B85A3A]"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B85A3A] px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {sessionUser ? (
            <div className="hidden items-center gap-1.5 lg:flex">
              <Link
                href={dashboardHref}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#2C5E3B] px-3.5 text-xs font-bold text-white transition hover:opacity-95"
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.dashboard}</span>
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                aria-label={t.logout}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5DACA] bg-white text-[#B85A3A] hover:bg-[#F5E7E0]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 lg:flex">
              <Link
                href="/login"
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-[#E5DACA] bg-white px-3 text-xs font-bold text-[#2B1D14] hover:border-[#B85A3A]"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.customerLogin}</span>
              </Link>
              <Link
                href="/artisan/login"
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-[#1B3B28]/40 bg-[#EEF5EF] px-3 text-xs font-bold text-[#1B3B28] transition hover:bg-[#1B3B28] hover:text-white"
              >
                <Store className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Artisan Login</span>
              </Link>
              <Link
                href="/artisan/register"
                className="inline-flex min-h-10 items-center gap-1 rounded-full bg-[#B85A3A] px-3 text-xs font-bold text-white transition hover:bg-[#974327]"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.joinArtisan}</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Compact Mobile/Tablet strip */}
      <nav
        className="flex items-center justify-between gap-1 overflow-x-auto border-t border-[#E5DACA]/70 bg-[#FAF6F0] px-2 py-1.5 xl:hidden"
        aria-label="Mobile navigation"
      >
        {[
          { href: "/", label: t.home, icon: Home },
          { href: "/marketplace", label: t.shop, icon: Store },
          { href: "/artisans", label: t.artisans, icon: UserPlus },
          sessionUser
            ? { href: dashboardHref, label: t.dashboard, icon: LayoutDashboard }
            : { href: "/login", label: t.login, icon: LogIn },
        ].map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-11 min-w-[60px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold ${
                active ? "bg-[#EFE3D2] text-[#B85A3A]" : "text-[#685547]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => openKalaaAI()}
          className="flex min-h-11 min-w-[60px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl bg-[#2B1D14] px-2 py-1 text-[11px] font-semibold text-[#F6DFA2]"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Kalaa AI</span>
        </button>
      </nav>
    </header>
  );
}
