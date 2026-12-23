"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Camera, CheckCircle2, Loader2, Lock, Sparkles, Volume2 } from "lucide-react";
import { ArtisanPortalLayout } from "@/components/ArtisanPortalNav";
import { AudioRecorderButton } from "@/components/AudioRecorderButton";
import { useApp } from "@/context/AppContext";
import { resizeImageToDataUrl } from "@/lib/utils/image";

const STEPS = [
  "1. Photo",
  "2. Speak",
  "3. AI Details",
  "4. Price",
  "5. Confirm",
  "6. Publish",
];

const CATEGORY_OPTIONS = [
  { id: "handloom-saree", label: "Handloom Sarees" },
  { id: "terracotta", label: "Terracotta & Pottery" },
  { id: "bamboo-craft", label: "Bamboo Craft" },
  { id: "embroidery", label: "Embroidery & Textile" },
  { id: "wooden-craft", label: "Wooden Crafts" },
  { id: "traditional-painting", label: "Traditional Paintings" },
  { id: "handmade-jewellery", label: "Handmade Jewellery" },
  { id: "home-decor", label: "Home Decor" },
];

export default function EasyModeAddProductPage() {
  const { lang, speak, artisanSessionId, sessionUser } = useApp();
  const isKn = lang === "kn-IN";

  const [authChecked, setAuthChecked] = useState(false);
  const [verifiedRole, setVerifiedRole] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d: { user?: { role?: string } | null }) => {
        setVerifiedRole(d.user?.role || null);
      })
      .catch(() => setVerifiedRole(null))
      .finally(() => setAuthChecked(true));
  }, [sessionUser?.role, sessionUser?.phone]);

  const effectiveRole = verifiedRole ?? sessionUser?.role ?? null;
  const isAuthorizedArtisan = effectiveRole === "artisan" || effectiveRole === "admin";

  const [step, setStep] = useState(0);
  const [imagePreview, setImagePreview] = useState("/images/products/indigo-saree.jpg");
  const [transcript, setTranscript] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [titleKn, setTitleKn] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descKn, setDescKn] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [category, setCategory] = useState("handloom-saree");
  const [materialCost, setMaterialCost] = useState("600");
  const [labourHours, setLabourHours] = useState("10");
  const [hourlyWage, setHourlyWage] = useState("60");
  const [packagingCost, setPackagingCost] = useState("50");
  const [transportCost, setTransportCost] = useState("40");
  const [marginPercent, setMarginPercent] = useState("30");
  const [aiMin, setAiMin] = useState("1550");
  const [aiMax, setAiMax] = useState("1950");
  const [aiPriceNote, setAiPriceNote] = useState("");
  const [finalPrice, setFinalPrice] = useState("1700");
  const [busy, setBusy] = useState(false);
  const [publishedId, setPublishedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const totalCost = Math.round(
    (Math.max(0, Number(materialCost) || 0)) +
      (Math.max(0, Number(labourHours) || 0) * Math.max(0, Number(hourlyWage) || 0)) +
      (Math.max(0, Number(packagingCost) || 0)) +
      (Math.max(0, Number(transportCost) || 0))
  );
  const profit = (Number(finalPrice) || 0) - totalCost;

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const resized = await resizeImageToDataUrl(file, 800, 0.78);
      setImagePreview(resized.dataUrl);
      const res = await fetch("/api/ai/recognize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl: resized.dataUrl, mimeType: resized.mimeType, fileName: file.name }),
      });
      if (!res.ok) return;
      const d = (await res.json()) as { category?: string; craft_name?: string };
      if (d.category) setCategory(d.category);
      void speak(isKn ? "ಫೋಟೋ ಸಿದ್ಧವಾಗಿದೆ. ಈಗ ನಿಮ್ಮ ಉತ್ಪನ್ನದ ಬಗ್ಗೆ ಮಾತನಾಡಿ." : "Photo ready! Now speak about your product.");
    } finally {
      setBusy(false);
    }
  };

  const generateAI = async () => {
    setError("");
    if (!transcript.trim()) {
      setError("Please speak or enter a short description of your product.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/ai/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript,
          categoryHint: category,
          materialCost: Number(materialCost) || 0,
          labourHours: Number(labourHours) || 0,
          hourlyWage: Number(hourlyWage) || 0,
          packagingCost: Number(packagingCost) || 0,
          transportCost: Number(transportCost) || 0,
          marginPercent: Number(marginPercent) || 30,
        }),
      });
      const d = (await res.json()) as {
        title_en?: string;
        title_kn?: string;
        description_en?: string;
        description_kn?: string;
        category?: string;
        tags?: string[];
        price_min?: number;
        price_max?: number;
        error?: string;
      };
      if (!res.ok) {
        setError(d.error || "Could not generate AI details.");
        return;
      }
      setTitleEn(d.title_en || "Handmade Craft");
      setTitleKn(d.title_kn || "ಕೈಚಳಕದ ವಸ್ತು");
      setDescEn(d.description_en || transcript);
      setDescKn(d.description_kn || transcript);
      if (d.category) setCategory(d.category);
      if (Array.isArray(d.tags)) setTagsText(d.tags.join(", "));
      if (d.price_min && d.price_max) {
        setAiMin(String(d.price_min));
        setAiMax(String(d.price_max));
        setFinalPrice(String(Math.round((d.price_min + d.price_max) / 2 / 10) * 10));
      }
      setStep(2);
    } finally {
      setBusy(false);
    }
  };

  const predictPrice = async () => {
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/ai/price-suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          material_cost: Number(materialCost) || 0,
          labour_hours: Number(labourHours) || 0,
          wage: Number(hourlyWage) || 0,
          packaging_cost: Number(packagingCost) || 0,
          transport_cost: Number(transportCost) || 0,
          margin_percent: Number(marginPercent) || 30,
          category,
          title: titleEn || undefined,
        }),
      });
      const d = (await res.json()) as {
        min?: number;
        max?: number;
        suggested_price?: number;
        explanation_en?: string;
        provider?: string;
        error?: string;
      };
      if (!res.ok || !d.min || !d.max) {
        setError(d.error || "Could not calculate AI price suggestion.");
        return;
      }
      setAiMin(String(d.min));
      setAiMax(String(d.max));
      setFinalPrice(String(d.suggested_price || Math.round((d.min + d.max) / 2)));
      setAiPriceNote(`${d.explanation_en || ""} (${d.provider || "smart-formula"})`);
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    setError("");
    const numPrice = Number(finalPrice);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setError("Final price must be a positive amount.");
      return;
    }
    setBusy(true);
    try {
      const pMin = Math.max(10, Number(aiMin) || Math.round(numPrice * 0.9));
      const pMax = Math.max(pMin, Number(aiMax) || Math.round(numPrice * 1.15));
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artisan_id: artisanSessionId,
          title_en: titleEn.trim() || "Handmade Indian Craft",
          title_kn: titleKn.trim() || titleEn.trim(),
          description_en: descEn.trim() || transcript,
          description_kn: descKn.trim() || descEn.trim(),
          category,
          price_min: pMin,
          price_max: pMax,
          artisan_final_price: Math.round(numPrice),
          ai_suggested_price_min: pMin,
          ai_suggested_price_max: pMax,
          material_cost: Number(materialCost) || 0,
          labour_hours: Number(labourHours) || 0,
          artisan_hourly_wage: Number(hourlyWage) || 0,
          artisan_cost_price: totalCost,
          images: [imagePreview],
          status: "published",
          price_breakdown: {
            material_cost: Number(materialCost) || 0,
            labour_hours: Number(labourHours) || 0,
            labour_cost: Math.round((Number(labourHours) || 0) * (Number(hourlyWage) || 0)),
            similar_avg: Math.round((pMin + pMax) / 2),
            margin_note: `Packaging ₹${packagingCost} + Transport ₹${transportCost} + Margin ${marginPercent}%`,
            explanation_en: aiPriceNote || "Set by artisan with editable Kalaa AI cost prediction.",
            explanation_kn: "ಕಲಾ AI ಸಹಾಯದಿಂದ ಕಲಾವಿದರು ನಿಗದಿಪಡಿಸಿದ ಬೆಲೆ.",
          },
        }),
      });
      const d = (await res.json()) as { product?: { id: string }; error?: string };
      if (!res.ok || !d.product) {
        setError(d.error || "Could not publish product.");
        return;
      }
      setPublishedId(d.product.id);
      setStep(5);
      void speak(isKn ? "ಅಭಿನಂದನೆಗಳು! ನಿಮ್ಮ ಉತ್ಪನ್ನ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಪ್ರಕಟವಾಗಿದೆ." : "Congratulations! Your product is now live.");
    } finally {
      setBusy(false);
    }
  };

  if (!authChecked) {
    return (
      <ArtisanPortalLayout title="Easy Mode · Add Product" subtitle="Checking access...">
        <div className="py-12 text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#1B3B28]" />
        </div>
      </ArtisanPortalLayout>
    );
  }

  if (!isAuthorizedArtisan) {
    return (
      <ArtisanPortalLayout
        title="Artisan login required"
        subtitle="Only artisans can add products or edit cost and pricing."
      >
        <div className="mx-auto max-w-lg space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-8 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5E7E0] text-[#B85A3A]">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 className="font-display text-2xl font-bold text-[#2B1D14]">
            {isKn ? "ಕಲಾವಿದರ ಲಾಗಿನ್ ಅಗತ್ಯವಿದೆ" : "Artisan login required"}
          </h2>
          <p className="text-sm text-[#685547]">
            {effectiveRole === "customer"
              ? "Cost prediction and final price editing are available only to logged-in artisans. Your current account is a customer account."
              : "Please log in as an artisan to access AI cost prediction and product pricing."}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/artisan/login"
              className="inline-flex min-h-12 items-center rounded-full bg-[#1B3B28] px-6 text-sm font-bold text-white"
            >
              Artisan Login
            </Link>
            <Link
              href="/join"
              className="inline-flex min-h-12 items-center rounded-full border border-[#E5DACA] bg-[#FAF6F0] px-6 text-sm font-bold text-[#2B1D14]"
            >
              Join as Artisan
            </Link>
          </div>
        </div>
      </ArtisanPortalLayout>
    );
  }

  return (
    <ArtisanPortalLayout
      title="Easy Mode · Add Product"
      subtitle="ಗ್ರಾಮೀಣ ಬಳಕೆದಾರರಿಗಾಗಿ — One simple task per screen. Every field is editable."
    >
      <div className="flex flex-wrap gap-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              idx === step
                ? "bg-[#B85A3A] text-white"
                : idx < step
                  ? "bg-[#2C5E3B]/15 text-[#2C5E3B]"
                  : "bg-[#EAE0D2] text-[#685547]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}

      <div className="space-y-5 rounded-[2rem] border border-[#E5DACA] bg-white p-6 shadow-sm">
        {step === 0 && (
          <div className="space-y-4 text-center">
            <h2 className="font-display text-2xl font-bold">Step 1: Take or Upload Photo</h2>
            <img src={imagePreview} alt="Preview" className="mx-auto h-56 w-48 rounded-2xl border border-[#E5DACA] object-cover" />
            <label className="inline-flex min-h-14 cursor-pointer items-center gap-2 rounded-full bg-[#1F3A5F] px-7 text-base font-bold text-white shadow">
              <Camera className="h-5 w-5" />
              <span>{busy ? "Analyzing..." : "Choose Photo"}</span>
              <input type="file" accept="image/*" capture="environment" onChange={handlePhoto} className="sr-only" />
            </label>
            <div className="pt-2">
              <button type="button" onClick={() => setStep(1)} className="inline-flex min-h-14 items-center gap-2 rounded-full bg-[#B85A3A] px-8 text-base font-bold text-white">
                Next: Speak <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold">Step 2: Speak About Your Product</h2>
            <p className="text-sm text-[#685547]">Say material, hours of work, and craft in Kannada, Hindi, Marathi, or English.</p>
            <div className="flex flex-wrap gap-3">
              <AudioRecorderButton onTranscript={(r) => setTranscript(r.text)} />
              <button
                type="button"
                onClick={() => void speak("Tell me about your handmade item, what material you used, and how many hours it took.")}
                className="inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-[#1F3A5F] px-5 text-sm font-bold text-[#1F3A5F]"
              >
                <Volume2 className="h-5 w-5" /> Repeat Instruction
              </button>
            </div>
            <textarea
              rows={3}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="e.g. Hand-thrown terracotta clay matka pot, ₹140 material, 5 hours work"
              className="w-full rounded-2xl border-2 border-[#E5DACA] bg-[#FAF6F0] p-4 text-base"
            />
            <div className="flex justify-between gap-2">
              <button type="button" onClick={() => setStep(0)} className="inline-flex min-h-12 items-center gap-1 rounded-full border border-[#E5DACA] px-5 font-bold">
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <button type="button" disabled={busy} onClick={() => void generateAI()} className="inline-flex min-h-14 items-center gap-2 rounded-full bg-[#B85A3A] px-7 font-bold text-white">
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                {busy ? "Generating..." : "Generate AI Details"}
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold">Step 3: Edit Product Details</h2>
            <label className="block space-y-1 text-sm font-bold">
              <span>Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-4">
                {CATEGORY_OPTIONS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </label>
            <label className="block space-y-1 text-sm font-bold">
              <span>Title (English)</span>
              <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-4" />
            </label>
            <label className="block space-y-1 text-sm font-bold">
              <span>Title (Kannada)</span>
              <input value={titleKn} onChange={(e) => setTitleKn(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-4" />
            </label>
            <label className="block space-y-1 text-sm font-bold">
              <span>Description (English)</span>
              <textarea rows={3} value={descEn} onChange={(e) => setDescEn(e.target.value)} className="w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] p-3" />
            </label>
            <label className="block space-y-1 text-sm font-bold">
              <span>Description (Kannada)</span>
              <textarea rows={2} value={descKn} onChange={(e) => setDescKn(e.target.value)} className="w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] p-3" />
            </label>
            <label className="block space-y-1 text-sm font-bold">
              <span>Tags (comma separated)</span>
              <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-4" />
            </label>
            <div className="flex justify-between">
              <button type="button" onClick={() => setStep(1)} className="min-h-12 rounded-full border border-[#E5DACA] px-5 font-bold">← Back</button>
              <button type="button" onClick={() => setStep(3)} className="min-h-14 rounded-full bg-[#B85A3A] px-8 font-bold text-white">Next: Price →</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold">Step 4: Edit Cost & AI Fair Price</h2>
              <span className="rounded-full bg-[#FAF6F0] px-3 py-1 text-xs font-bold text-[#1F3A5F] border border-[#E5DACA]">
                Total Cost: ₹{totalCost.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="space-y-1 text-sm font-bold">
                <span>Material Cost (₹)</span>
                <input type="number" min={0} value={materialCost} onChange={(e) => setMaterialCost(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
              </label>
              <label className="space-y-1 text-sm font-bold">
                <span>Labour Hours</span>
                <input type="number" min={0} step="0.5" value={labourHours} onChange={(e) => setLabourHours(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
              </label>
              <label className="space-y-1 text-sm font-bold">
                <span>Hourly Wage (₹)</span>
                <input type="number" min={0} value={hourlyWage} onChange={(e) => setHourlyWage(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
              </label>
              <label className="space-y-1 text-sm font-bold">
                <span>Packaging (₹)</span>
                <input type="number" min={0} value={packagingCost} onChange={(e) => setPackagingCost(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
              </label>
              <label className="space-y-1 text-sm font-bold">
                <span>Transport (₹)</span>
                <input type="number" min={0} value={transportCost} onChange={(e) => setTransportCost(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
              </label>
              <label className="space-y-1 text-sm font-bold">
                <span>Target Margin (%)</span>
                <input type="number" min={0} max={200} value={marginPercent} onChange={(e) => setMarginPercent(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3" />
              </label>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => void predictPrice()}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1F3A5F] px-6 font-bold text-white"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Predict Fair Price Range
            </button>

            {aiPriceNote && (
              <p className="rounded-xl border border-[#2C5E3B]/30 bg-[#EEF6F0] p-3 text-xs text-[#2B1D14]">
                {aiPriceNote}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="space-y-1 text-sm font-bold">
                <span>AI Min Price (₹)</span>
                <input type="number" min={10} value={aiMin} onChange={(e) => setAiMin(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-white px-3" />
              </label>
              <label className="space-y-1 text-sm font-bold">
                <span>AI Max Price (₹)</span>
                <input type="number" min={10} value={aiMax} onChange={(e) => setAiMax(e.target.value)} className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-white px-3" />
              </label>
              <label className="space-y-1 text-sm font-bold">
                <span>Final Selling Price (₹)</span>
                <input type="number" min={1} value={finalPrice} onChange={(e) => setFinalPrice(e.target.value)} className="min-h-12 w-full rounded-xl border-2 border-[#2C5E3B] bg-[#FAF6F0] px-4 text-lg font-extrabold" />
              </label>
            </div>
            <p className={`text-xs font-bold ${profit >= 0 ? "text-[#2C5E3B]" : "text-red-700"}`}>
              Estimated profit: ₹{profit.toLocaleString("en-IN")} per piece
            </p>
            <div className="flex justify-between">
              <button type="button" onClick={() => setStep(2)} className="min-h-12 rounded-full border border-[#E5DACA] px-5 font-bold">← Back</button>
              <button type="button" onClick={() => setStep(4)} className="min-h-14 rounded-full bg-[#B85A3A] px-8 font-bold text-white">Next: Confirm →</button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 text-center">
            <h2 className="font-display text-2xl font-bold">Step 5: Confirm Before Publishing</h2>
            <p className="text-lg font-bold text-[#1F3A5F]">{titleEn || "Untitled Product"}</p>
            <p className="text-2xl font-extrabold text-[#2C5E3B]">₹{Number(finalPrice).toLocaleString("en-IN")}</p>
            <p className="text-xs text-[#685547]">Cost: ₹{totalCost.toLocaleString("en-IN")} · Range: ₹{aiMin}–₹{aiMax}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => setStep(3)} className="min-h-12 rounded-full border border-[#E5DACA] px-6 font-bold">← Edit</button>
              <button type="button" disabled={busy} onClick={() => void publish()} className="min-h-14 rounded-full bg-[#2C5E3B] px-9 text-base font-bold text-white shadow">
                {busy ? "Publishing..." : "Yes, Publish Product"}
              </button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-16 w-16 text-[#2C5E3B]" />
            <h2 className="font-display text-3xl font-bold">Published Live!</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {publishedId && (
                <Link href={`/product/${publishedId}`} className="inline-flex min-h-12 items-center rounded-full bg-[#1F3A5F] px-6 font-bold text-white">
                  View Product
                </Link>
              )}
              <Link href="/artisan/products" className="inline-flex min-h-12 items-center rounded-full border border-[#E5DACA] px-6 font-bold">
                My Products
              </Link>
            </div>
          </div>
        )}
      </div>
    </ArtisanPortalLayout>
  );
}
