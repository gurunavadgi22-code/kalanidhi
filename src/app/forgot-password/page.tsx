"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/v2/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) setError(data.error || "Could not process request.");
      else setMessage(data.message || "Request processed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="space-y-5 rounded-[2rem] border border-[#E5DACA] bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-display text-3xl font-bold text-[#2B1D14]">Forgot Password</h1>
        <p className="text-sm text-[#685547]">
          Enter your registered email or mobile number to request a secure password reset.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            required
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Email or mobile number"
            className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base"
          />
          {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
          {message && (
            <p className="rounded-xl border border-[#2C5E3B]/30 bg-[#EEF6F0] p-3 text-sm text-[#2C5E3B]">
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="min-h-12 w-full rounded-full bg-[#1F3A5F] text-base font-bold text-white disabled:opacity-60"
          >
            {loading ? "Sending..." : "Request Reset Link"}
          </button>
        </form>

        <Link href="/login" className="block text-center text-sm font-bold text-[#B85A3A] hover:underline">
          ← Back to Login
        </Link>
      </div>
    </div>
  );
}
