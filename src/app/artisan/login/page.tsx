"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  ShieldCheck,
  Store,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { LanguageCode } from "@/lib/types";

export default function ArtisanLoginPage() {
  const router = useRouter();
  const { setSessionUser, setUserPhone, setEasyMode, setLang, refreshCartCount, lang } = useApp();
  const isKn = lang === "kn-IN";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [noPasswordSet, setNoPasswordSet] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNoPasswordSet(false);
    const trimmedId = identifier.trim();
    const trimmedPass = password.trim();
    if (!trimmedId || !trimmedPass) {
      setError(
        isKn
          ? "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇಮೇಲ್ ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ."
          : "Please enter your email or mobile number and password."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/v2/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: trimmedId,
          password: trimmedPass,
          remember_me: rememberMe,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        user?: {
          phone: string;
          role: "customer" | "artisan" | "coordinator" | "admin";
          full_name: string;
          preferred_language?: LanguageCode;
          easy_mode?: boolean;
        };
        code?: string;
        error?: string;
      };

      if (!res.ok || !data.user) {
        if (data.code === "NO_PASSWORD_SET") setNoPasswordSet(true);
        setError(data.error || "Invalid email/mobile number or password.");
        return;
      }

      if (data.user.preferred_language) setLang(data.user.preferred_language);
      setEasyMode(
        typeof data.user.easy_mode === "boolean"
          ? data.user.easy_mode
          : data.user.role === "artisan"
      );
      if (data.user.role === "artisan" || data.user.role === "customer") {
        setSessionUser({
          phone: data.user.phone,
          role: data.user.role,
          full_name: data.user.full_name,
        });
        setUserPhone(data.user.phone);
      }
      await refreshCartCount();

      if (data.user.role === "admin") router.push("/admin/dashboard");
      else if (data.user.role === "coordinator") router.push("/coordinator/dashboard");
      else if (data.user.role === "customer") router.push("/customer/dashboard");
      else router.push("/artisan/dashboard");
      router.refresh();
    } catch {
      setError("Network error while logging in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl py-4">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column: Clean Password-Based Artisan Login */}
        <section className="space-y-6 rounded-[2rem] border border-[#E5DACA] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          {/* Brand Header */}
          <div className="flex items-center gap-3 border-b border-[#F1E9DD] pb-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1B3B28] text-xl font-bold text-white shadow">
              ಕ
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#2B1D14] sm:text-3xl">
                {isKn ? "ಕಲಾವಿದ ಲಾಗಿನ್" : "Artisan Login"}
              </h1>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2C5E3B]">
                Powered by Kalaasetu
              </p>
            </div>
          </div>

          <p className="text-sm text-[#685547]">
            {isKn
              ? "ನಿಮ್ಮ ನೋಂದಾಯಿತ ಇಮೇಲ್ ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ ಸೈನ್ ಇನ್ ಮಾಡಿ."
              : "Sign in securely with your registered email or mobile number and password."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5 text-sm font-bold text-[#2B1D14]">
              <span>{isKn ? "ಇಮೇಲ್ ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ" : "Email or Mobile Number"}</span>
              <input
                required
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 10-digit mobile"
                className="min-h-14 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base text-[#2B1D14]"
              />
            </label>

            <div className="space-y-1.5">
              <label
                htmlFor="artisan-login-password"
                className="block text-sm font-bold text-[#2B1D14]"
              >
                {isKn ? "ಪಾಸ್‌ವರ್ಡ್" : "Password"}
              </label>
              <div className="relative">
                <input
                  id="artisan-login-password"
                  required
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isKn ? "ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ" : "Enter your password"}
                  className="min-h-14 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] pl-4 pr-12 text-base text-[#2B1D14]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[#685547] hover:bg-[#EAE0D2]"
                >
                  {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex items-center gap-2 font-medium text-[#2B1D14]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#E5DACA]"
                />
                <span>{isKn ? "ನನ್ನನ್ನು ನೆನಪಿಡಿ" : "Remember me"}</span>
              </label>
              <Link
                href="/forgot-password"
                className="font-bold text-[#1F3A5F] hover:underline"
              >
                {isKn ? "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿದ್ದೀರಾ?" : "Forgot password?"}
              </Link>
            </div>

            {error && (
              <div
                role="alert"
                className="space-y-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700"
              >
                <p>{error}</p>
                {noPasswordSet && (
                  <Link
                    href={`/forgot-password?phone=${encodeURIComponent(identifier.replace(/\D/g, "").slice(-10))}`}
                    className="inline-flex min-h-9 items-center rounded-full bg-[#1B3B28] px-3.5 text-xs font-bold text-white"
                  >
                    Set / Reset Password →
                  </Link>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !identifier.trim() || !password}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#1B3B28] text-base font-bold text-white shadow transition hover:opacity-95 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <LogIn className="h-5 w-5" />
              )}
              <span>{loading ? (isKn ? "ಲಾಗಿನ್ ಆಗುತ್ತಿದೆ..." : "Logging in...") : (isKn ? "ಲಾಗಿನ್" : "Login")}</span>
            </button>
          </form>

          {/* Cross-links */}
          <div className="space-y-3 border-t border-[#F1E9DD] pt-4 text-sm text-[#685547]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href="/artisan/register"
                className="font-bold text-[#2C5E3B] hover:underline"
              >
                {isKn ? "ಹೊಸ ಕಲಾವಿದರಾ? ಸೈನ್ ಅಪ್ ಮಾಡಿ" : "New artisan? Sign up"}
              </Link>
              <Link
                href="/login"
                className="font-bold text-[#1F3A5F] hover:underline"
              >
                {isKn ? "ಗ್ರಾಹಕ ಲಾಗಿನ್" : "Customer login"}
              </Link>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-[#685547]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#2C5E3B]" />
              <span>
                Need voice-guided setup?{" "}
                <Link href="/onboarding" className="font-semibold text-[#1B3B28] underline">
                  Open Voice Onboarding
                </Link>
              </span>
            </p>
          </div>
        </section>

        {/* Right column: Green Studio Info Card */}
        <aside className="flex flex-col justify-between gap-6 rounded-[2rem] bg-[#1B3B28] p-6 text-white shadow-lg sm:p-8 lg:col-span-5">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F6DFA2]">
              <Store className="h-3.5 w-3.5" /> Artisan Studio · Powered by Kalaasetu
            </span>
            <h2 className="font-display text-3xl font-bold leading-tight">
              Sell Directly from Your Village
            </h2>
            <ul className="space-y-3 text-sm text-[#E2EDE5]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F6DFA2]" />
                <span>Secure password-protected access to your artisan dashboard.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F6DFA2]" />
                <span>Upload Aadhaar, PAN, or Voter ID privately from your dashboard.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F6DFA2]" />
                <span>Only approved artisans display the Verified badge on the marketplace.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F6DFA2]" />
                <span>Manage products, orders, Direct UPI QR payments, and delivery OTPs.</span>
              </li>
            </ul>
          </div>

          <p className="border-t border-white/15 pt-4 text-xs font-semibold text-[#C7D9CC]">
            Powered by Kalaasetu · Belagavi Artisan Pilot
          </p>
        </aside>
      </div>
    </div>
  );
}
