"use client";

import { useState } from "react";
import { CustomerPortalLayout } from "@/components/CustomerPortalNav";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_OPTIONS } from "@/lib/i18n/translations";
import type { LanguageCode } from "@/lib/types";

export default function CustomerProfilePage() {
  const { sessionUser, lang, setLang, easyMode, setEasyMode } = useApp();
  const [name, setName] = useState(sessionUser?.full_name || "");
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg("");
    setError("");
    const res = await fetch("/api/v2/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: name,
        preferred_language: lang,
        easy_mode: easyMode,
      }),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) setError(d.error || "Could not update profile.");
    else setSavedMsg("Profile preferences saved.");
  };

  return (
    <CustomerPortalLayout title="Profile & Preferences">
      <form onSubmit={save} className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm">
        {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
        {savedMsg && <p className="text-sm font-semibold text-[#2C5E3B]">{savedMsg}</p>}
        <label className="block space-y-1 text-sm font-bold">
          <span>Full Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-4 text-base" />
        </label>
        <label className="block space-y-1 text-sm font-bold">
          <span>Preferred Language</span>
          <select value={lang} onChange={(e) => setLang(e.target.value as LanguageCode)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-4 text-base">
            {LANGUAGE_OPTIONS.map((o) => (
              <option key={o.code} value={o.code}>{o.nativeLabel}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={easyMode} onChange={(e) => setEasyMode(e.target.checked)} className="h-5 w-5" />
          <span>Enable Easy Mode (larger buttons & voice guidance)</span>
        </label>
        <button type="submit" className="min-h-12 rounded-full bg-[#1F3A5F] px-8 text-sm font-bold text-white">
          Save Preferences
        </button>
      </form>
    </CustomerPortalLayout>
  );
}
