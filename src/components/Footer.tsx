"use client";

import Link from "next/link";
import { Mic, ShieldCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { APP_NAME } from "@/lib/i18n/translations";
import type { LanguageCode } from "@/lib/types";

const FOOTER_SUBTITLE: Record<LanguageCode, string> = {
  "kn-IN": "ಬೆಳಗಾವಿ ಕಲಾವಿದರಿಗಾಗಿ 100% ಧ್ವನಿ-ಮೊದಲ, AI-ಚಾಲಿತ ಮಾರುಕಟ್ಟೆ.",
  "en-IN": "100% voice-first, AI-powered marketplace for Belagavi artisans.",
  "hi-IN": "बेलगावी के कारीगरों के लिए 100% आवाज़-आधारित, AI बाज़ार।",
  "mr-IN": "बेळगावमधील कारागिरांसाठी 100% आवाज-आधारित, AI बाजारपेठ.",
};

export function Footer() {
  const { copy, lang } = useApp();

  return (
    <footer className="mt-10 border-t border-[#E5DACA] bg-[#F1E9DD]/60 pb-28 pt-8 text-[#2B1D14]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-md space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#B85A3A] text-base font-bold text-white">
              ಕ
            </span>
            <span className="font-display text-xl font-bold text-[#2B1D14]">
              {copy.appName}
            </span>
          </Link>
          <p className="text-sm leading-relaxed text-[#685547]">{FOOTER_SUBTITLE[lang]}</p>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#685547]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#2C5E3B]" aria-hidden="true" />
            <span>{APP_NAME} · Belagavi Pilot · ಕನ್ನಡ · English · हिंदी · मराठी</span>
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm font-semibold sm:grid-cols-3"
        >
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-[#2B1D14] hover:text-[#B85A3A]"
          >
            {copy.nav.home}
          </Link>
          <Link
            href="/marketplace"
            className="inline-flex min-h-11 items-center text-[#2B1D14] hover:text-[#B85A3A]"
          >
            {copy.nav.marketplace}
          </Link>
          <Link
            href="/sell"
            className="inline-flex min-h-11 items-center gap-1 text-[#2B1D14] hover:text-[#B85A3A]"
          >
            <Mic className="h-3.5 w-3.5 shrink-0 text-[#B85A3A]" aria-hidden="true" />
            <span>{copy.nav.sell}</span>
          </Link>
          <Link
            href="/enquiries"
            className="inline-flex min-h-11 items-center text-[#2B1D14] hover:text-[#B85A3A]"
          >
            {copy.nav.enquiries}
          </Link>
          <Link
            href="/orders"
            className="inline-flex min-h-11 items-center text-[#2B1D14] hover:text-[#B85A3A]"
          >
            {lang === "kn-IN"
              ? "ನನ್ನ ಆರ್ಡರ್‌ಗಳು"
              : lang === "hi-IN"
                ? "मेरे ऑर्डर"
                : lang === "mr-IN"
                  ? "माझे ऑर्डर"
                  : "My Orders"}
          </Link>
          <Link
            href="/join"
            className="inline-flex min-h-11 items-center text-[#2B1D14] hover:text-[#B85A3A]"
          >
            {copy.nav.onboard}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
