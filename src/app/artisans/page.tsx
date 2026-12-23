"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Clock, MapPin, Search, ShieldCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getPagesText } from "@/lib/i18n/pages-strings";
import type { Artisan } from "@/lib/types";

export default function ArtisansDirectoryPage() {
  const { lang } = useApp();
  const t = getPagesText(lang).artisans;
  const [artisans, setArtisans] = useState<Artisan[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/artisans")
      .then((r) => r.json())
      .then((d) => setArtisans(d.artisans || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = artisans.filter((a) => {
    if (!query.trim()) return true;
    return `${a.name} ${a.place} ${a.craft} ${a.skills}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
  });

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
          {t.title}
        </h1>
        <p className="text-base text-[#685547]">
          {t.subtitle}
        </p>
      </header>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#685547]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchAria}
          className="min-h-12 w-full rounded-full border-2 border-[#E5DACA] bg-white pl-12 pr-4 text-base text-[#2B1D14]"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-3xl bg-[#EAE0D2]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DACA] bg-white p-10 text-center text-[#685547]">
          {t.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((art) => (
            <Link
              key={art.id}
              href={`/artisan/${art.id}`}
              className="flex flex-col gap-4 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm transition hover:border-[#B85A3A]"
            >
              <div className="flex items-center gap-4">
                <img
                  src={art.profile_photo_url}
                  alt={art.name}
                  loading="lazy"
                  className="h-16 w-16 shrink-0 rounded-full border-2 border-[#E5DACA] object-cover"
                />
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold text-[#2B1D14]">{art.name}</h2>
                  <p className="truncate text-sm font-semibold text-[#B85A3A]">{art.craft}</p>
                  {art.verification_status === "approved" ? (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#2C5E3B]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#2C5E3B]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {lang === "kn-IN" ? "ಪರಿಶೀಲಿತ" : "Verified"}
                    </span>
                  ) : (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {lang === "kn-IN" ? "ಪರಿಶೀಲನೆ ಬಾಕಿ" : "Pending verification"}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-[#685547]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#B85A3A]" /> {art.place}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Award className="h-3.5 w-3.5 text-[#2C5E3B]" /> {art.experience} {t.yrsExp}
                </span>
              </div>
              <p className="line-clamp-2 text-sm text-[#685547]">{art.skills}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
