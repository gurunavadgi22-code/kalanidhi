"use client";

import Link from "next/link";
import { ShieldCheck, Sparkles, Store, Users } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getPagesText } from "@/lib/i18n/pages-strings";

export default function AboutPage() {
  const { lang } = useApp();
  const t = getPagesText(lang).about;
  const icons = [Users, ShieldCheck, Store];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="rounded-[2rem] border border-[#E5DACA] bg-[#FAF6F0] p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B85A3A]/10 px-3 py-1 text-xs font-bold text-[#B85A3A]">
          <Sparkles className="h-3.5 w-3.5" /> {t.badge}
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-[#2B1D14] sm:text-5xl">
          {t.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#685547] sm:text-lg">
          {t.desc}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {t.cards.map((item, idx) => {
          const Icon = icons[idx] || Users;
          return (
            <div key={item.title} className="space-y-2 rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm">
              <Icon className="h-7 w-7 text-[#2C5E3B]" />
              <h2 className="text-lg font-bold text-[#2B1D14]">{item.title}</h2>
              <p className="text-sm text-[#685547]">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/marketplace" className="inline-flex min-h-12 items-center rounded-full bg-[#B85A3A] px-6 text-sm font-bold text-white">
          {t.exploreBtn}
        </Link>
        <Link href="/artisan/register" className="inline-flex min-h-12 items-center rounded-full border-2 border-[#2C5E3B] px-6 text-sm font-bold text-[#2C5E3B]">
          {t.becomeBtn}
        </Link>
      </div>
    </div>
  );
}
