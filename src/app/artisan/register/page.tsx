"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mic, ShieldCheck, Store } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_OPTIONS } from "@/lib/i18n/translations";
import { validateEmail, validateFullName, validateIndianPhone, validatePassword } from "@/lib/validation";
import type { LanguageCode } from "@/lib/types";

export default function ArtisanRegisterPage() {
  const router = useRouter();
  const { lang, setLang, setEasyMode, setSessionUser, speak } = useApp();

  const [fullName, setFullName] = useState("");
  const [shopName, setShopName] = useState("");
  const [village, setVillage] = useState("");
  const [district, setDistrict] = useState("Belagavi");
  const [craftSpecialty, setCraftSpecialty] = useState("Handloom Sarees");
  const [experienceYears, setExperienceYears] = useState("5");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [preferredLang, setPreferredLang] = useState<LanguageCode>(lang);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const n = validateFullName(fullName);
    const em = validateEmail(email, true);
    const ph = validateIndianPhone(phone);
    const pw = validatePassword(password);
    if (!n.ok) return setError(n.error || "Invalid name");
    if (!em.ok) return setError(em.error || "Invalid email");
    if (!ph.ok) return setError(ph.error || "Invalid phone");
    if (!pw.ok) return setError(pw.error || "Invalid password");

    setSubmitting(true);
    try {
      const res = await fetch("/api/v2/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone,
          password,
          confirm_password: password,
          role: "artisan",
          preferred_language: preferredLang,
          easy_mode: true,
          shop_name: shopName || `${fullName}'s Craft Studio`,
          village,
          district,
          state: "Karnataka",
          craft_specialty: craftSpecialty,
          experience_years: Number(experienceYears) || 0,
        }),
      });
      const data = (await res.json()) as {
        user?: { phone: string; full_name: string };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Could not complete artisan registration.");
        return;
      }
      setLang(preferredLang);
      setEasyMode(true);
      setSessionUser({
        phone: data.user.phone,
        role: "artisan",
        full_name: data.user.full_name,
      });
      void speak(
        preferredLang === "kn-IN"
          ? "ಕಲಾವಿದ ನೋಂದಣಿ ಪೂರ್ಣಗೊಂಡಿದೆ. ಈಗ ನಿಮ್ಮ ಉತ್ಪನ್ನ ಸೇರಿಸಬಹುದು."
          : "Artisan registration complete! Opening your Easy Mode dashboard."
      );
      router.push("/artisan/dashboard");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-2">
      <div className="rounded-[2rem] bg-[#2C5E3B] p-6 text-white shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-[#F6DFA2]">
          <Mic className="h-3.5 w-3.5" /> Easy Mode Enabled Automatically
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold">
          Artisan Registration · ಕಲಾವಿದ ನೋಂದಣಿ
        </h1>
        <p className="mt-1.5 text-sm text-[#E9F2EC]">
          Want voice-guided setup without typing? You can also use{" "}
          <Link href="/onboarding" className="font-bold underline text-[#F6DFA2]">
            Voice Onboarding (/onboarding)
          </Link>
          .
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-[2rem] border border-[#E5DACA] bg-white p-6 shadow-sm sm:p-8"
      >
        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Full Name *</span>
            <input
              required
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. ಲಕ್ಷ್ಮೀ ನೇಕಾರ"
              className="min-h-12 w-full rounded-xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
            />
          </label>
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Shop / Studio Name</span>
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="e.g. Shahapur Handloom Studio"
              className="min-h-12 w-full rounded-xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
            />
          </label>
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Village / Town</span>
            <input
              required
              type="text"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              placeholder="e.g. Shahapur"
              className="min-h-12 w-full rounded-xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
            />
          </label>
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>District</span>
            <input
              required
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="min-h-12 w-full rounded-xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
            />
          </label>
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Craft Specialty</span>
            <select
              value={craftSpecialty}
              onChange={(e) => setCraftSpecialty(e.target.value)}
              className="min-h-12 w-full rounded-xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
            >
              <option>Handloom Sarees</option>
              <option>Terracotta & Pottery</option>
              <option>Bamboo Craft</option>
              <option>Embroidery</option>
              <option>Wood & Stone Craft</option>
              <option>Other Traditional Craft</option>
            </select>
          </label>
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Years of Experience</span>
            <input
              type="number"
              min={0}
              max={90}
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              className="min-h-12 w-full rounded-xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
            />
          </label>
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Indian Mobile (+91) *</span>
            <input
              required
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9845011223"
              className="min-h-12 w-full rounded-xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
            />
          </label>
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Email Address *</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="artisan@example.com"
              className="min-h-12 w-full rounded-xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
            />
          </label>
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Preferred Language</span>
            <select
              value={preferredLang}
              onChange={(e) => setPreferredLang(e.target.value as LanguageCode)}
              className="min-h-12 w-full rounded-xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Password (min 8 chars) *</span>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a secure password"
              className="min-h-12 w-full rounded-xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-3.5 text-base"
            />
          </label>
        </div>

        <p className="flex items-center gap-1.5 text-xs text-[#685547]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#2C5E3B]" />
          New artisan profiles start as Pending Verification until reviewed by an authorized administrator.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#2C5E3B] text-base font-bold text-white shadow hover:opacity-95 disabled:opacity-60"
        >
          <Store className="h-5 w-5" />
          <span>{submitting ? "Registering..." : "Create Artisan Account"}</span>
        </button>
      </form>
    </div>
  );
}
