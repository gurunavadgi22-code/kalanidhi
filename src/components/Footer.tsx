"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { APP_NAME } from "@/lib/i18n/translations";
import { getPortalText } from "@/lib/i18n/portal-strings";

export function Footer() {
  const { copy, lang } = useApp();
  const t = getPortalText(lang).footer;

  return (
    <footer className="border-t border-[#E5DACA] bg-[#241812] pb-24 pt-12 text-[#F5EDE2]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 md:grid-cols-12">
        <div className="space-y-3 md:col-span-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B85A3A] text-lg font-bold text-white">
              ಕ
            </span>
            <span className="font-display text-2xl font-bold text-white">{copy.appName}</span>
          </Link>
          <p className="text-sm leading-relaxed text-[#D8CBB8]">
            {t.tagline}
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6DFA2]">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{APP_NAME} · ಕನ್ನಡ · English · हिंदी · मराठी</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-sm md:col-span-8 md:grid-cols-4">
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F6DFA2]">{t.explore}</h3>
            <ul className="space-y-2 text-[#E5DACA]">
              <li><Link href="/about" className="hover:text-white">{t.aboutLink}</Link></li>
              <li><Link href="/marketplace" className="hover:text-white">{t.marketplaceLink}</Link></li>
              <li><Link href="/artisans" className="hover:text-white">{t.meetArtisans}</Link></li>
              <li><Link href="/bulk-orders" className="hover:text-white">{t.bulkOrdersLink}</Link></li>
              <li><Link href="/learn" className="hover:text-white">{t.learningCenter}</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F6DFA2]">{t.support}</h3>
            <ul className="space-y-2 text-[#E5DACA]">
              <li><Link href="/contact" className="hover:text-white">{t.contact}</Link></li>
              <li><Link href="/help" className="hover:text-white">{t.helpCentre}</Link></li>
              <li><Link href="/help#shipping" className="hover:text-white">{t.shipping}</Link></li>
              <li><Link href="/help#returns" className="hover:text-white">{t.returns}</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F6DFA2]">{t.legal}</h3>
            <ul className="space-y-2 text-[#E5DACA]">
              <li><Link href="/help#privacy" className="hover:text-white">{t.privacy}</Link></li>
              <li><Link href="/help#terms" className="hover:text-white">{t.terms}</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F6DFA2]">{t.portals}</h3>
            <ul className="space-y-2 text-[#E5DACA]">
              <li><Link href="/customer/dashboard" className="hover:text-white">{t.customerDash}</Link></li>
              <li><Link href="/artisan/dashboard" className="hover:text-white">{t.artisanStudio}</Link></li>
              <li><Link href="/admin/dashboard" className="hover:text-white">{t.adminConsole}</Link></li>
              <li><Link href="/coordinator/dashboard" className="hover:text-white">{t.coordinatorDesk}</Link></li>
              <li className="flex flex-wrap gap-3 pt-1 text-xs font-semibold text-[#F6DFA2]">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:underline">Instagram</a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="hover:underline">YouTube</a>
                <a href="https://whatsapp.com" target="_blank" rel="noopener noreferrer" className="hover:underline">WhatsApp</a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 px-4 pt-6 text-center text-xs text-[#C7B7A3] sm:px-6">
        © {new Date().getFullYear()} {t.copyright}
      </div>
    </footer>
  );
}
