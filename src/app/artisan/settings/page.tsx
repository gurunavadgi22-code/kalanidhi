"use client";

import { ArtisanPortalLayout } from "@/components/ArtisanPortalNav";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_OPTIONS } from "@/lib/i18n/translations";
import type { LanguageCode } from "@/lib/types";

export default function ArtisanSettingsPage() {
  const { lang, setLang, easyMode, setEasyMode, slowSpeech, setSlowSpeech } = useApp();
  return (
    <ArtisanPortalLayout title="Artisan Settings" subtitle="Language, Easy Mode, and voice speed preferences.">
      <div className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm">
        <label className="block space-y-1 text-sm font-bold">
          <span>Language</span>
          <select value={lang} onChange={(e) => setLang(e.target.value as LanguageCode)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-4 text-base">
            {LANGUAGE_OPTIONS.map((o) => <option key={o.code} value={o.code}>{o.nativeLabel}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={easyMode} onChange={(e) => setEasyMode(e.target.checked)} className="h-5 w-5" />
          <span>Easy Mode (ಗ್ರಾಮೀಣ ಬಳಕೆದಾರರಿಗಾಗಿ — larger fonts & buttons)</span>
        </label>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={slowSpeech} onChange={(e) => setSlowSpeech(e.target.checked)} className="h-5 w-5" />
          <span>Slow Voice Guidance</span>
        </label>
      </div>
    </ArtisanPortalLayout>
  );
}
