"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Mic,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  UserCheck,
} from "lucide-react";
import { useApp, type ClientSessionUser } from "@/context/AppContext";
import type { UserRole } from "@/lib/types";

export default function JoinPage() {
  const router = useRouter();
  const { lang, setSessionUser, speak } = useApp();
  const isKn = lang === "kn-IN";

  const [role, setRole] = useState<UserRole>("artisan");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [signinPhone, setSigninPhone] = useState("");
  const [signinError, setSigninError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError("");
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    if (!fullName.trim()) {
      setCreateError(
        isKn ? "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ." : "Please enter your full name."
      );
      return;
    }
    if (cleanPhone.length < 10) {
      setCreateError(
        isKn
          ? "ದಯವಿಟ್ಟು 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ."
          : "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/auth/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          phone: cleanPhone,
          role,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        user?: ClientSessionUser;
        error?: string;
      };
      if (!res.ok || !data.user) {
        setCreateError(data.error || "Could not create profile.");
        return;
      }
      setSessionUser(data.user);
      void speak(
        isKn
          ? "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸಿದ್ಧವಾಗಿದೆ. ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೆರೆಯುತ್ತಿದ್ದೇನೆ."
          : "Profile ready. Opening your dashboard."
      );
      router.push("/dashboard");
      router.refresh();
    } catch {
      setCreateError("Network error. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigninError("");
    const cleanPhone = signinPhone.replace(/\D/g, "").slice(-10);
    if (cleanPhone.length < 10) {
      setSigninError(
        isKn
          ? "ದಯವಿಟ್ಟು 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ."
          : "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    setSigningIn(true);
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanPhone }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        user?: ClientSessionUser;
        error?: string;
      };
      if (!res.ok || !data.user) {
        setSigninError(
          data.error ||
            (isKn
              ? "ಪ್ರೊಫೈಲ್ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಹೊಸ ಪ್ರೊಫೈಲ್ ರಚಿಸಿ."
              : "No profile found. Please create one.")
        );
        return;
      }
      setSessionUser(data.user);
      router.push("/dashboard");
      router.refresh();
    } catch {
      setSigninError("Network error. Please try again.");
    } finally {
      setSigningIn(false);
    }
  };

  const bullets = isKn
    ? [
        "ಪಾವತಿ OTP ಇಲ್ಲ — ಶೂನ್ಯ-ವೆಚ್ಚದ ಬೆಳಗಾವಿ ಪೈಲಟ್",
        "ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಧ್ವನಿ-ಮೊದಲ ಕ್ಯಾಟಲಾಗ್",
        "ಪಾರದರ್ಶಕ ಸಾಮಗ್ರಿ + ಶ್ರಮ + AI ನ್ಯಾಯ ಬೆಲೆ",
        "5-ಹಂತದ ನೇರ ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್ ಮತ್ತು WhatsApp ಸಂಪರ್ಕ",
      ]
    : [
        "No paid SMS OTP — zero-cost Belagavi pilot",
        "Voice-first Kannada & English AI cataloguing",
        "Transparent material, labour & AI fair pricing",
        "5-stage order tracking & direct WhatsApp link",
      ];

  return (
    <div className="mx-auto max-w-5xl py-2">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Auth Form Card */}
        <section className="space-y-6 rounded-[2rem] border border-[#E5DACA] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
              {isKn ? "ಕಲಾಸೇತುಗೆ ಸೇರಿ" : "Join Kalaasetu"}
            </h1>
            <p className="text-base leading-relaxed text-[#685547]">
              {isKn
                ? "ಕಲಾವಿದರಾಗಿ ಮಾರಾಟ ಮಾಡಿ ಅಥವಾ ಖರೀದಿದಾರರಾಗಿ ನೇರವಾಗಿ ಆರ್ಡರ್ ಮಾಡಿ."
                : "Sell directly as an artisan or order authentic crafts as a customer."}
            </p>
          </div>

          {/* Two Role Tabs */}
          <div
            className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-1.5"
            role="tablist"
            aria-label={isKn ? "ಪಾತ್ರ ಆಯ್ಕೆ ಮಾಡಿ" : "Select your role"}
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === "artisan"}
              onClick={() => setRole("artisan")}
              className={`flex min-h-14 items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold transition ${
                role === "artisan"
                  ? "bg-[#B85A3A] text-white shadow"
                  : "text-[#2B1D14] hover:bg-white/70"
              }`}
            >
              <Store className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{isKn ? "ನಾನು ಕಲಾವಿದ" : "I am an artisan"}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={role === "customer"}
              onClick={() => setRole("customer")}
              className={`flex min-h-14 items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold transition ${
                role === "customer"
                  ? "bg-[#1F3A5F] text-white shadow"
                  : "text-[#2B1D14] hover:bg-white/70"
              }`}
            >
              <ShoppingBag className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{isKn ? "ನಾನು ಗ್ರಾಹಕ" : "I am a customer"}</span>
            </button>
          </div>

          {/* Create Profile Form */}
          <form onSubmit={handleCreateProfile} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="join-full-name"
                className="block text-sm font-bold text-[#2B1D14]"
              >
                {isKn ? "ಪೂರ್ಣ ಹೆಸರು" : "Full name"}
              </label>
              <input
                id="join-full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={isKn ? "ಉದಾ: ಲಕ್ಷ್ಮೀ ಕುಲಕರ್ಣಿ" : "e.g. Laxmi Kulkarni"}
                className="min-h-14 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base text-[#2B1D14]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="join-phone"
                className="block text-sm font-bold text-[#2B1D14]"
              >
                {isKn ? "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ" : "Phone number"}
              </label>
              <input
                id="join-phone"
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9845011223"
                className="min-h-14 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base font-semibold tracking-wider text-[#2B1D14]"
              />
            </div>

            {createError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700"
              >
                {createError}
              </p>
            )}

            <button
              type="submit"
              disabled={creating}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#B85A3A] px-6 text-base font-bold text-white shadow-md transition hover:bg-[#974327] disabled:opacity-60"
            >
              <UserCheck className="h-5 w-5" aria-hidden="true" />
              <span>
                {creating
                  ? isKn
                    ? "ರಚಿಸಲಾಗುತ್ತಿದೆ..."
                    : "Creating..."
                  : isKn
                    ? "ಪ್ರೊಫೈಲ್ ರಚಿಸಿ"
                    : "Create profile"}
              </span>
            </button>
          </form>

          {/* Returning Sign-In */}
          <div className="border-t border-[#E5DACA] pt-5">
            <h2 className="text-base font-bold text-[#2B1D14]">
              {isKn
                ? "ಈಗಾಗಲೇ ಪ್ರೊಫೈಲ್ ಇದೆಯೇ? ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆಯಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ."
                : "Already have a profile? Sign in with your phone number."}
            </h2>

            <form
              onSubmit={handleSignIn}
              className="mt-3 flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="tel"
                inputMode="numeric"
                aria-label={isKn ? "ಸೈನ್ ಇನ್ ಫೋನ್ ಸಂಖ್ಯೆ" : "Sign in phone number"}
                value={signinPhone}
                onChange={(e) => setSigninPhone(e.target.value)}
                placeholder="9845011223"
                className="min-h-14 flex-1 rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base font-semibold tracking-wider text-[#2B1D14]"
              />
              <button
                type="submit"
                disabled={signingIn}
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#1F3A5F] px-7 text-base font-bold text-white shadow transition hover:opacity-95 disabled:opacity-60"
              >
                <span>
                  {signingIn
                    ? isKn
                      ? "ಸೈನ್ ಇನ್..."
                      : "Signing in..."
                    : isKn
                      ? "ಸೈನ್ ಇನ್"
                      : "Sign in"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            {signinError && (
              <p
                role="alert"
                className="mt-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700"
              >
                {signinError}
              </p>
            )}
          </div>
        </section>

        {/* Right Green Info Card */}
        <aside className="flex flex-col justify-between gap-6 rounded-[2rem] bg-[#2C5E3B] p-6 text-[#FAF6F0] shadow-md sm:p-8 lg:col-span-5">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F6DFA2]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              JOIN KALAASETU
            </span>

            <h2 className="font-display text-3xl font-bold leading-snug">
              {isKn
                ? "ಬೆಳಗಾವಿ ಕಲಾವಿದ ಪೈಲಟ್ · 2026"
                : "Belagavi artisan pilot · 2026"}
            </h2>

            <p className="text-base leading-relaxed text-[#E9F2EC]">
              {isKn
                ? "ಕೈಮಗ್ಗ ನೇಕಾರರು, ಕುಂಬಾರರು, ಬಿದಿರು ಕಲಾವಿದರು ಮತ್ತು ಕಸೂತಿ ಕುಶಲಕರ್ಮಿಗಳನ್ನು ನೇರವಾಗಿ ಖರೀದಿದಾರರೊಂದಿಗೆ ಸಂಪರ್ಕಿಸುತ್ತಿದೆ."
                : "Connecting Shahapur weavers, Khanapur potters, Bailhongal bamboo artisans, and Kasuti embroiderers directly with buyers."}
            </p>

            <ul className="space-y-3 pt-2">
              {bullets.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm font-medium">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#F6DFA2]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 rounded-2xl bg-white/10 p-4 text-xs text-[#E9F2EC]">
            <p className="flex items-center gap-2 font-bold text-[#F6DFA2]">
              <Mic className="h-4 w-4" aria-hidden="true" />
              {isKn ? "100% ಧ್ವನಿ-ಮೊದಲ ಬೆಂಬಲ" : "100% Voice-First Support"}
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              {isKn
                ? "ನಿಮ್ಮ ಡೇಟಾ ಸುರಕ್ಷಿತವಾಗಿದೆ. ಯಾವುದೇ OTP ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ದಾಖಲಿಸಲಾಗುವುದಿಲ್ಲ."
                : "Demo-safe free pilot. No OTPs, passwords, or tokens are ever logged."}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
