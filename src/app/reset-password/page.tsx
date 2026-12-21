"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function ResetForm() {
  const params = useSearchParams();
  const [token, setToken] = useState(params.get("token") || "");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/v2/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) setError(data.error || "Could not reset password.");
      else setMessage(data.message || "Password updated.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="space-y-5 rounded-[2rem] border border-[#E5DACA] bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-display text-3xl font-bold text-[#2B1D14]">Reset Password</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            required
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Reset token"
            className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base"
          />
          <input
            required
            type="password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="min-h-12 w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] px-4 text-base"
          />
          {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
          {message && <p className="text-sm font-semibold text-[#2C5E3B]">{message}</p>}
          <button
            type="submit"
            disabled={loading}
            className="min-h-12 w-full rounded-full bg-[#2C5E3B] text-base font-bold text-white"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
        <Link href="/login" className="block text-center text-sm font-bold text-[#B85A3A]">
          Go to Login →
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <ResetForm />
    </Suspense>
  );
}
