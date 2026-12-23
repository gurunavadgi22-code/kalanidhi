"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn, ShieldCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getPagesText } from "@/lib/i18n/pages-strings";

export default function LoginPage() {
  const router = useRouter();
  const { setSessionUser, setEasyMode, setLang, refreshCartCount, lang } = useApp();
  const t = getPagesText(lang).login;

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
      setError(t.missingFields);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/v2/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: trimmedId, password: trimmedPass, remember_me: rememberMe }),
      });
      const data = (await res.json()) as {
        user?: {
          phone: string;
          role: "customer" | "artisan" | "coordinator" | "admin";
          full_name: string;
          preferred_language?: "kn-IN" | "en-IN" | "hi-IN" | "mr-IN";
          easy_mode?: boolean;
        };
        code?: string;
        error?: string;
      };
      if (!res.ok || !data.user) {
        if (data.code === "NO_PASSWORD_SET") setNoPasswordSet(true);
        setError(data.error || "Invalid credentials.");
        return;
      }

      if (data.user.preferred_language) setLang(data.user.preferred_language);
      if (typeof data.user.easy_mode === "boolean") setEasyMode(data.user.easy_mode);
      if (data.user.role === "customer" || data.user.role === "artisan") {
        setSessionUser({
          phone: data.user.phone,
          role: data.user.role,
          full_name: data.user.full_name,
        });
      }
      await refreshCartCount();

      if (data.user.role === "admin") router.push("/admin/dashboard");
      else if (data.user.role === "coordinator") router.push("/coordinator/dashboard");
      else if (data.user.role === "artisan") router.push("/artisan/dashboard");
      else router.push("/customer/dashboard");
      router.refresh();
    } catch {
      setError("Network error while logging in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-4">
      <div className="space-y-6 rounded-[2rem] border border-[#E5DACA] bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-1.5 text-center">
          <h1 className="font-display text-3xl font-bold text-[#2B1D14]">{t.title}</h1>
          <p className="text-sm text-[#685547]">
            {t.subtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5 text-sm font-bold text-[#2B1D14]">
            <span>{t.identifierLabel}</span>
            <input
              required
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={t.identifierPlaceholder}
              className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base text-[#2B1D14]"
            />
          </label>

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-sm font-bold text-[#2B1D14]">
              {t.passwordLabel}
            </label>
            <div className="relative">
              <input
                id="login-password"
                required
                type={showPass ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passwordPlaceholder}
                className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] pl-4 pr-12 text-base text-[#2B1D14]"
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
              <span>{t.rememberMe}</span>
            </label>
            <Link href="/forgot-password" className="font-bold text-[#1F3A5F] hover:underline">
              {t.forgotPassword}
            </Link>
          </div>

          {error && (
            <div role="alert" className="space-y-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700">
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
            className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#B85A3A] text-base font-bold text-white shadow hover:bg-[#974327] disabled:opacity-60"
          >
            <LogIn className="h-5 w-5" />
            <span>{loading ? t.submitting : t.submitBtn}</span>
          </button>
        </form>

        <div className="space-y-3 border-t border-[#E5DACA] pt-4 text-center text-sm text-[#685547]">
          <p className="inline-flex items-center gap-1.5 text-xs">
            <ShieldCheck className="h-4 w-4 text-[#2C5E3B]" />
            Admin portal also available at{" "}
            <Link href="/admin" className="font-bold text-[#1F3A5F] underline">
              /admin
            </Link>
          </p>
          <p>
            {t.noAccount}{" "}
            <Link href="/signup" className="font-bold text-[#B85A3A] hover:underline">
              {t.createAccount}
            </Link>
          </p>
          <p>
            Are you a village artisan?{" "}
            <Link href="/artisan/login" className="font-bold text-[#2C5E3B] hover:underline">
              Artisan Login
            </Link>{" "}
            ·{" "}
            <Link href="/artisan/register" className="font-bold text-[#2C5E3B] hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
