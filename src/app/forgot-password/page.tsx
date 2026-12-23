"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, KeyRound, Mail } from "lucide-react";

function ForgotResetContent() {
  const searchParams = useSearchParams();
  const initialPhone = (searchParams.get("phone") || "").replace(/\D/g, "").slice(-10);

  const [tab, setTab] = useState<"otp" | "email">("otp");

  // Mobile + Demo OTP set/reset state
  const [phone, setPhone] = useState(initialPhone);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [otpMessage, setOtpMessage] = useState("");

  // Email reset link state
  const [identifier, setIdentifier] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [emailMessage, setEmailMessage] = useState("");

  const handleOtpReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError("");
    setOtpMessage("");

    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    if (cleanPhone.length !== 10) {
      setOtpError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (password.trim().length < 8) {
      setOtpError("Password must be at least 8 characters long.");
      return;
    }
    if (password.trim() !== confirmPassword.trim()) {
      setOtpError("Passwords do not match.");
      return;
    }

    setOtpLoading(true);
    try {
      const res = await fetch("/api/v2/auth/set-password-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: cleanPhone,
          otp: otp.trim(),
          password: password.trim(),
          confirm_password: confirmPassword.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setOtpError(data.error || "Could not set password.");
        return;
      }
      setOtpMessage(data.message || "Password updated successfully.");
      setOtp("");
      setPassword("");
      setConfirmPassword("");
    } catch {
      setOtpError("Network error. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleEmailReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    setEmailMessage("");
    setEmailLoading(true);
    try {
      const res = await fetch("/api/v2/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) setEmailError(data.error || "Could not process request.");
      else setEmailMessage(data.message || "Request processed.");
    } catch {
      setEmailError("Network error. Please try again.");
    } finally {
      setEmailLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="space-y-5 rounded-[2rem] border border-[#E5DACA] bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-[#2B1D14]">
            Set / Reset Password
          </h1>
          <p className="text-sm text-[#685547]">
            For existing accounts without a password or if you forgot your password.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-1">
          <button
            type="button"
            onClick={() => setTab("otp")}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
              tab === "otp" ? "bg-[#1B3B28] text-white shadow" : "text-[#2B1D14]"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" /> Mobile + OTP
          </button>
          <button
            type="button"
            onClick={() => setTab("email")}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
              tab === "email" ? "bg-[#1F3A5F] text-white shadow" : "text-[#2B1D14]"
            }`}
          >
            <Mail className="h-3.5 w-3.5" /> Email Link
          </button>
        </div>

        {tab === "otp" ? (
          <form onSubmit={handleOtpReset} className="space-y-4">
            <p className="rounded-xl border border-[#2C5E3B]/20 bg-[#EEF6F0] px-3 py-2 text-xs font-semibold text-[#1B3B28]">
              Demo verification mode (no SMS charges): use fixed OTP <strong>123456</strong>.
            </p>

            <label className="block space-y-1 text-sm font-bold text-[#2B1D14]">
              <span>Registered Mobile Number</span>
              <input
                required
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base"
              />
            </label>

            <label className="block space-y-1 text-sm font-bold text-[#2B1D14]">
              <span>6-digit OTP</span>
              <input
                required
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 123456"
                className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 font-mono text-base tracking-[0.25em]"
              />
            </label>

            <div className="space-y-1">
              <label htmlFor="new-pw" className="block text-sm font-bold text-[#2B1D14]">
                New Password
              </label>
              <div className="relative">
                <input
                  id="new-pw"
                  required
                  type={showPass ? "text" : "password"}
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] pl-4 pr-11 text-base"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#685547]"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="block space-y-1 text-sm font-bold text-[#2B1D14]">
              <span>Confirm New Password</span>
              <input
                required
                type={showPass ? "text" : "password"}
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base"
              />
            </label>

            {otpError && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
                {otpError}
              </p>
            )}

            {otpMessage && (
              <div className="space-y-3 rounded-xl border border-[#2C5E3B]/30 bg-[#EEF6F0] p-3.5 text-sm text-[#1B3B28]">
                <p className="flex items-start gap-2 font-semibold">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2C5E3B]" />
                  <span>{otpMessage}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/artisan/login"
                    className="inline-flex min-h-10 items-center rounded-full bg-[#1B3B28] px-4 text-xs font-bold text-white"
                  >
                    Artisan Login →
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex min-h-10 items-center rounded-full border border-[#1B3B28] bg-white px-4 text-xs font-bold text-[#1B3B28]"
                  >
                    Customer Login →
                  </Link>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={otpLoading}
              className="min-h-12 w-full rounded-full bg-[#1B3B28] text-base font-bold text-white shadow disabled:opacity-60"
            >
              {otpLoading ? "Saving Password..." : "Set / Reset Password"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleEmailReset} className="space-y-4">
            <p className="text-xs text-[#685547]">
              Enter your registered email or mobile number to request a reset link.
            </p>
            <input
              required
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Email or mobile number"
              className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base"
            />
            {emailError && <p role="alert" className="text-sm font-semibold text-red-700">{emailError}</p>}
            {emailMessage && (
              <p className="rounded-xl border border-[#2C5E3B]/30 bg-[#EEF6F0] p-3 text-sm text-[#2C5E3B]">
                {emailMessage}
              </p>
            )}
            <button
              type="submit"
              disabled={emailLoading}
              className="min-h-12 w-full rounded-full bg-[#1F3A5F] text-base font-bold text-white disabled:opacity-60"
            >
              {emailLoading ? "Sending..." : "Request Reset Link"}
            </button>
          </form>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DACA] pt-3 text-sm">
          <Link href="/artisan/login" className="font-bold text-[#2C5E3B] hover:underline">
            ← Artisan Login
          </Link>
          <Link href="/login" className="font-bold text-[#B85A3A] hover:underline">
            Customer Login →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading...</div>}>
      <ForgotResetContent />
    </Suspense>
  );
}
