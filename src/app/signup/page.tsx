"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ShoppingBag, Store, UserPlus } from "lucide-react";
import {
  evaluatePasswordStrength,
  validateEmail,
  validateFullName,
  validateIndianPhone,
  validatePassword,
} from "@/lib/validation";
import { LANGUAGE_OPTIONS } from "@/lib/i18n/translations";
import { useApp } from "@/context/AppContext";
import type { LanguageCode } from "@/lib/types";

export default function SignupPage() {
  const router = useRouter();
  const { setSessionUser, setLang, setEasyMode, lang } = useApp();

  const [role, setRole] = useState<"customer" | "artisan">("customer");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [preferredLang, setPreferredLang] = useState<LanguageCode>(lang);
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const nameCheck = fullName ? validateFullName(fullName) : { ok: true };
  const emailCheck = email ? validateEmail(email) : { ok: true };
  const phoneCheck = phone ? validateIndianPhone(phone) : { ok: true };
  const passCheck = password ? validatePassword(password) : { ok: true };
  const matchOk = !confirmPassword || password === confirmPassword;
  const strength = evaluatePasswordStrength(password);

  const canSubmit =
    fullName.trim().length >= 2 &&
    email.trim().length > 0 &&
    phone.trim().length > 0 &&
    password.length >= 8 &&
    password === confirmPassword &&
    nameCheck.ok &&
    emailCheck.ok &&
    phoneCheck.ok &&
    passCheck.ok;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!canSubmit) {
      setError("Please fix the highlighted fields before continuing.");
      return;
    }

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
          confirm_password: confirmPassword,
          preferred_language: preferredLang,
          role,
          easy_mode: role === "artisan",
        }),
      });
      const data = (await res.json()) as {
        user?: { phone: string; role: "customer" | "artisan"; full_name: string };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Could not create account.");
        return;
      }

      setLang(preferredLang);
      if (role === "artisan") setEasyMode(true);
      setSessionUser({
        phone: data.user.phone,
        role: data.user.role,
        full_name: data.user.full_name,
      });

      router.push(role === "artisan" ? "/artisan/dashboard" : "/customer/dashboard");
      router.refresh();
    } catch {
      setError("Network error while creating account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl py-4">
      <div className="space-y-6 rounded-[2rem] border border-[#E5DACA] bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-[#2B1D14]">Create Your Account</h1>
          <p className="text-sm text-[#685547]">
            Admin & coordinator accounts are provisioned securely by authorized administrators only.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-1.5">
          <button
            type="button"
            onClick={() => setRole("customer")}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl text-sm font-bold transition ${
              role === "customer" ? "bg-[#1F3A5F] text-white shadow" : "text-[#2B1D14]"
            }`}
          >
            <ShoppingBag className="h-4 w-4" /> Customer
          </button>
          <button
            type="button"
            onClick={() => setRole("artisan")}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl text-sm font-bold transition ${
              role === "artisan" ? "bg-[#2C5E3B] text-white shadow" : "text-[#2B1D14]"
            }`}
          >
            <Store className="h-4 w-4" /> Artisan
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-bold text-[#2B1D14]" htmlFor="su-name">
              Full Name (Kannada, English, Hindi, Marathi supported)
            </label>
            <input
              id="su-name"
              required
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. ಲಕ್ಷ್ಮೀ ಕುಲಕರ್ಣಿ or Laxmi Kulkarni"
              className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base"
            />
            {!nameCheck.ok && <p className="mt-1 text-xs font-semibold text-red-700">{nameCheck.error}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-bold text-[#2B1D14]" htmlFor="su-email">
                Email Address
              </label>
              <input
                id="su-email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base"
              />
              {!emailCheck.ok && <p className="mt-1 text-xs font-semibold text-red-700">{emailCheck.error}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-bold text-[#2B1D14]" htmlFor="su-phone">
                Indian Mobile (+91)
              </label>
              <input
                id="su-phone"
                required
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9845011223"
                className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base"
              />
              {!phoneCheck.ok && <p className="mt-1 text-xs font-semibold text-red-700">{phoneCheck.error}</p>}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-[#2B1D14]" htmlFor="su-lang">
              Preferred Language
            </label>
            <select
              id="su-lang"
              value={preferredLang}
              onChange={(e) => setPreferredLang(e.target.value as LanguageCode)}
              className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base font-semibold"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel} ({opt.englishName})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-bold text-[#2B1D14]" htmlFor="su-pass">
                Password
              </label>
              <div className="relative">
                <input
                  id="su-pass"
                  required
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] pl-4 pr-11 text-base"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#685547]"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {password && (
                <div className="mt-1.5 space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((bar) => (
                      <span
                        key={bar}
                        className={`h-1.5 flex-1 rounded-full ${
                          strength.score >= bar
                            ? strength.score >= 3
                              ? "bg-[#2C5E3B]"
                              : "bg-[#C98A1A]"
                            : "bg-[#E5DACA]"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] font-semibold text-[#685547]">{strength.label}</p>
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-bold text-[#2B1D14]" htmlFor="su-confirm">
                Confirm Password
              </label>
              <input
                id="su-confirm"
                required
                type={showPass ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base"
              />
              {!matchOk && (
                <p className="mt-1 text-xs font-semibold text-red-700">Passwords do not match.</p>
              )}
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !canSubmit}
            className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#B85A3A] text-base font-bold text-white shadow hover:bg-[#974327] disabled:opacity-50"
          >
            <UserPlus className="h-5 w-5" />
            <span>{submitting ? "Creating account..." : "Create Account"}</span>
          </button>
        </form>

        <p className="text-center text-sm text-[#685547]">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-[#1F3A5F] hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}
