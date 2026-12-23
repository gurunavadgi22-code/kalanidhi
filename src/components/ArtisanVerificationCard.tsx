"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Loader2, ShieldAlert, ShieldCheck, Upload } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { resizeImageToDataUrl } from "@/lib/utils/image";

export type CardVerificationStatus = "not_submitted" | "pending" | "approved" | "rejected";

interface ArtisanVerificationCardProps {
  artisanId?: string | null;
  initialStatus?: CardVerificationStatus | string | null;
  initialNote?: string | null;
  hasIdProof?: boolean;
}

export function ArtisanVerificationCard({
  artisanId,
  initialStatus,
  initialNote = null,
  hasIdProof = false,
}: ArtisanVerificationCardProps) {
  const { lang } = useApp();
  const isKn = lang === "kn-IN";

  const normalizedInitial: CardVerificationStatus =
    initialStatus === "approved"
      ? "approved"
      : initialStatus === "rejected"
        ? "rejected"
        : initialStatus === "pending" && hasIdProof
          ? "pending"
          : initialStatus === "not_submitted" || !initialStatus || !hasIdProof
            ? "not_submitted"
            : "pending";

  const [status, setStatus] = useState<CardVerificationStatus>(normalizedInitial);
  const [note, setNote] = useState<string | null>(initialNote);
  const [resolvedArtisanId, setResolvedArtisanId] = useState<string | null>(artisanId || null);
  const [selectedDataUrl, setSelectedDataUrl] = useState<string | null>(null);
  const [selectedName, setSelectedName] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resizing, setResizing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  // Hydrate real verification state from authenticated server endpoint (works on /dashboard, /artisan/dashboard, /artisan/profile)
  useEffect(() => {
    let active = true;
    fetch("/api/artisans/id-proof", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d) return;
        const st = d.verification_status as CardVerificationStatus | undefined;
        if (st === "approved" || st === "rejected" || st === "pending" || st === "not_submitted") {
          setStatus(st);
        }
        if (d.artisan?.id) setResolvedArtisanId(d.artisan.id);
        if (d.artisan?.verification_note !== undefined) setNote(d.artisan.verification_note || null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setMsg("");
    setResizing(true);
    try {
      const resized = await resizeImageToDataUrl(file, 800, 0.78);
      setSelectedDataUrl(resized.dataUrl);
      setSelectedName(file.name);
      setPreviewUrl(resized.dataUrl);
    } catch {
      setError("Could not process image. Please choose a valid JPG, PNG, or WebP photo.");
    } finally {
      setResizing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDataUrl) {
      setError(
        isKn
          ? "ದಯವಿಟ್ಟು ಮೊದಲು ID ಪ್ರೂಫ್ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ."
          : "Please select an ID proof image first."
      );
      return;
    }

    setError("");
    setMsg("");
    setUploading(true);
    try {
      const res = await fetch("/api/artisans/id-proof", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artisan_id: resolvedArtisanId || artisanId || undefined,
          id_proof_url: selectedDataUrl,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        verification_status?: string;
        storage?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Could not upload identity proof.");
        return;
      }
      setStatus("pending");
      setNote(null);
      setSelectedDataUrl(null);
      setSelectedName("");
      setMsg(
        isKn
          ? "ಅಪ್‌ಲೋಡ್ ಯಶಸ್ವಿಯಾಗಿದೆ! ಅಡ್ಮಿನ್ ಪರಿಶೀಲನೆ ಬಾಕಿ ಇದೆ."
          : `Pending admin review. Your ID proof was saved securely (${data.storage === "supabase-storage" ? "private cloud storage" : "local fallback"}).`
      );
    } catch {
      setError("Network error while uploading ID proof. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl border-2 border-[#E5DACA] bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {status === "approved" ? (
            <ShieldCheck className="h-5 w-5 text-[#2C5E3B]" />
          ) : status === "rejected" ? (
            <ShieldAlert className="h-5 w-5 text-red-700" />
          ) : (
            <Clock className="h-5 w-5 text-amber-700" />
          )}
          <h3 className="text-base font-bold text-[#2B1D14]">
            {isKn ? "ಕಲಾವಿದರ ಗುರುತಿನ ಪರಿಶೀಲನೆ (ID Proof)" : "Artisan Identity Verification (ID Proof)"}
          </h3>
        </div>

        {status === "approved" ? (
          <span className="rounded-full bg-[#2C5E3B]/15 px-3 py-1 text-xs font-bold text-[#2C5E3B]">
            {isKn ? "ಪರಿಶೀಲಿತ (Verified)" : "Approved · Verified"}
          </span>
        ) : status === "rejected" ? (
          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
            {isKn ? "ತಿರಸ್ಕೃತ (Rejected)" : "Rejected"}
          </span>
        ) : status === "pending" ? (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            {isKn ? "ಅಡ್ಮಿನ್ ಪರಿಶೀಲನೆ ಬಾಕಿ" : "Pending admin review"}
          </span>
        ) : (
          <span className="rounded-full bg-[#F1E9DD] px-3 py-1 text-xs font-bold text-[#685547]">
            {isKn ? "ಸಲ್ಲಿಸಲಾಗಿಲ್ಲ (Not submitted)" : "Not submitted"}
          </span>
        )}
      </div>

      <p className="text-xs leading-relaxed text-[#685547]">
        {isKn
          ? "ಆಧಾರ್ / PAN / ವೋಟರ್ ID ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ (800px ಒಳಗೆ ರಿಸೈಜ್ ಆಗುತ್ತದೆ) ಮತ್ತು ಸಲ್ಲಿಸಿ. ಇದು ಖಾಸಗಿಯಾಗಿ ಉಳಿಯುತ್ತದೆ — ಕೇವಲ ಅಡ್ಮಿನ್ ಮಾತ್ರ ನೋಡಬಹುದು."
          : "Upload an Aadhaar, PAN, or Voter ID photo (auto-resized to max 800px). Strictly private — only admin can view it. Your Verified badge appears once approved."}
      </p>

      {note && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
          Admin note: {note}
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          {error}
        </p>
      )}

      {msg && (
        <p role="status" className="flex items-start gap-1.5 rounded-xl border border-[#2C5E3B]/30 bg-[#EEF6F0] px-3 py-2 text-xs font-semibold text-[#1B3B28]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{msg}</span>
        </p>
      )}

      {previewUrl && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-2.5">
          <img
            src={previewUrl}
            alt="ID proof preview"
            className="h-20 w-28 rounded-xl border border-[#E5DACA] object-cover"
          />
          <div className="min-w-0 text-xs text-[#685547]">
            <p className="truncate font-bold text-[#2B1D14]">{selectedName || "Uploaded ID Proof"}</p>
            <p>{selectedDataUrl ? "Ready to submit (resized ≤800px)" : "Submitted for admin review"}</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-[#1F3A5F] bg-white px-5 text-xs font-bold text-[#1F3A5F] transition hover:bg-[#EFF4FA]">
          {resizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          <span>
            {resizing
              ? "Resizing..."
              : selectedDataUrl
                ? "Change ID Image"
                : isKn
                  ? "ID ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ"
                  : "Choose ID Image"}
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={resizing || uploading}
            className="sr-only"
          />
        </label>

        <button
          type="submit"
          disabled={uploading || resizing || !selectedDataUrl}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#2C5E3B] px-6 text-xs font-bold text-white shadow transition hover:opacity-95 disabled:opacity-50"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
          <span>
            {uploading
              ? isKn
                ? "ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ..."
                : "Submitting..."
              : isKn
                ? "ಪರಿಶೀಲನೆಗೆ ಸಲ್ಲಿಸಿ"
                : "Submit ID Proof"}
          </span>
        </button>
      </div>
    </form>
  );
}
