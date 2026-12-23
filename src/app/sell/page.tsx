"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  Edit3,
  Loader2,
  Lock,
  RotateCcw,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { AudioRecorderButton } from "@/components/AudioRecorderButton";
import { PriceBreakdownCard } from "@/components/PriceBreakdownCard";
import { resizeImageToDataUrl } from "@/lib/utils/image";
import { parseVoiceIntent } from "@/lib/voice/intent-parser";
import type { CatalogGenerationResult, CraftRecognitionResult, Product } from "@/lib/types";

const CATEGORY_OPTIONS = [
  { id: "handloom-saree", label: "Handloom Sarees / ಕೈಮಗ್ಗ ಸೀರೆಗಳು" },
  { id: "terracotta", label: "Terracotta & Pottery / ಮಣ್ಣಿನ ಪಾತ್ರೆಗಳು" },
  { id: "bamboo-craft", label: "Bamboo Craft / ಬಿದಿರಿನ ಕರಕುಶಲ" },
  { id: "embroidery", label: "Embroidery & Textile / ಕಸೂತಿ ಕಲೆ" },
  { id: "wooden-craft", label: "Wooden Crafts / ಮರದ ಕಲಾಕೃತಿಗಳು" },
  { id: "traditional-painting", label: "Traditional Paintings / ಸಾಂಪ್ರದಾಯಿಕ ಚಿತ್ರಕಲೆ" },
  { id: "handmade-jewellery", label: "Handmade Jewellery / ಕೈಯಿಂದ ಮಾಡಿದ ಆಭರಣಗಳು" },
  { id: "home-decor", label: "Home Decor / ಮನೆಯ ಅಲಂಕಾರ" },
];

export default function SellPage() {
  const { lang, copy, speak, artisanSessionId, sessionUser } = useApp();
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

  const [imagePreview, setImagePreview] = useState("/images/products/indigo-saree.jpg");
  const [recognizing, setRecognizing] = useState(false);
  const [recognition, setRecognition] = useState<(CraftRecognitionResult & { note?: string }) | null>(null);
  const [category, setCategory] = useState("handloom-saree");

  const [transcript, setTranscript] = useState("");
  const [sttProvider, setSttProvider] = useState("");
  const [lowConfidence, setLowConfidence] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [catalogProvider, setCatalogProvider] = useState("");
  const [catalogNote, setCatalogNote] = useState("");
  const [hasCatalog, setHasCatalog] = useState(false);

  // Fully editable product details (populated by AI or edited manually by artisan)
  const [titleEn, setTitleEn] = useState("");
  const [titleKn, setTitleKn] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [descriptionKn, setDescriptionKn] = useState("");
  const [tagsText, setTagsText] = useState("");

  // Fully editable Cost & AI Price Prediction state
  const [materialCost, setMaterialCost] = useState("900");
  const [labourHours, setLabourHours] = useState("15");
  const [hourlyWage, setHourlyWage] = useState("60");
  const [packagingCost, setPackagingCost] = useState("60");
  const [transportCost, setTransportCost] = useState("50");
  const [marginPercent, setMarginPercent] = useState("30");
  const [suggestingPrice, setSuggestingPrice] = useState(false);
  const [aiPriceMin, setAiPriceMin] = useState("2200");
  const [aiPriceMax, setAiPriceMax] = useState("2850");
  const [aiPriceExplanationEn, setAiPriceExplanationEn] = useState("");
  const [aiPriceExplanationKn, setAiPriceExplanationKn] = useState("");
  const [aiPriceProvider, setAiPriceProvider] = useState("");
  const [aiPriceNote, setAiPriceNote] = useState("");
  const [finalPrice, setFinalPrice] = useState("2450");

  const [publishing, setPublishing] = useState(false);
  const [publishedProduct, setPublishedProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");

  const matNum = Math.max(0, Number(materialCost) || 0);
  const hrsNum = Math.max(0, Number(labourHours) || 0);
  const wageNum = Math.max(0, Number(hourlyWage) || 0);
  const packNum = Math.max(0, Number(packagingCost) || 0);
  const transNum = Math.max(0, Number(transportCost) || 0);
  const marginNum = Math.max(0, Number(marginPercent) || 0);
  const labourCostNum = Math.round(hrsNum * wageNum);
  const computedCostPrice = Math.round(matNum + labourCostNum + packNum + transNum);
  const effectiveMin = Math.max(10, Math.round(Number(aiPriceMin) || computedCostPrice || 100));
  const effectiveMax = Math.max(effectiveMin, Math.round(Number(aiPriceMax) || effectiveMin + 100));
  const effectiveFinalNum = Math.max(0, Math.round(Number(finalPrice) || 0));
  const expectedProfit = effectiveFinalNum > 0 ? effectiveFinalNum - computedCostPrice : 0;

  const liveBreakdown = {
    material_cost: matNum,
    labour_hours: hrsNum,
    labour_cost: labourCostNum,
    similar_avg: Math.round((effectiveMin + effectiveMax) / 2),
    margin_note: `Packaging ₹${packNum} + Transport ₹${transNum} + Target margin ${marginNum}%`,
    explanation_en:
      aiPriceExplanationEn ||
      `Material ₹${matNum} + ${hrsNum} hrs × ₹${wageNum} labour (₹${labourCostNum}) + packaging/transport (₹${packNum + transNum}) = total cost ₹${computedCostPrice}.`,
    explanation_kn:
      aiPriceExplanationKn ||
      `ಸಾಮಗ್ರಿ ₹${matNum} + ${hrsNum} ಗಂಟೆ ಶ್ರಮ (₹${labourCostNum}) + ಪ್ಯಾಕಿಂಗ್/ಸಾಗಾಟ (₹${packNum + transNum}) = ಒಟ್ಟು ವೆಚ್ಚ ₹${computedCostPrice}.`,
  };

  const handleGetAiPriceSuggestion = async (overrideCategory?: string) => {
    if (computedCostPrice <= 0) {
      setError(
        isKn
          ? "ದಯವಿಟ್ಟು ಸಾಮಗ್ರಿ ವೆಚ್ಚ, ಶ್ರಮ ಗಂಟೆಗಳು ಅಥವಾ ಕೂಲಿ ನಮೂದಿಸಿ."
          : "Please enter material cost, labour hours, or hourly wage."
      );
      return;
    }
    setError("");
    setSuggestingPrice(true);
    try {
      const res = await fetch("/api/ai/price-suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          material_cost: matNum,
          labour_hours: hrsNum,
          wage: wageNum,
          packaging_cost: packNum,
          transport_cost: transNum,
          margin_percent: marginNum,
          category: overrideCategory || category,
          title: titleEn || undefined,
        }),
      });
      const data = (await res.json()) as {
        min?: number;
        max?: number;
        suggested_price?: number;
        explanation_en?: string;
        explanation_kn?: string;
        provider?: string;
        note?: string;
        error?: string;
      };
      if (!res.ok || !data.min || !data.max) {
        setError(data.error || "Could not get AI price suggestion.");
        return;
      }
      setAiPriceMin(String(data.min));
      setAiPriceMax(String(data.max));
      setAiPriceExplanationEn(data.explanation_en || "");
      setAiPriceExplanationKn(data.explanation_kn || "");
      setAiPriceProvider(data.provider || "smart-formula");
      setAiPriceNote(data.note || "");
      const suggested = data.suggested_price || Math.round((data.min + data.max) / 2 / 10) * 10;
      setFinalPrice(String(suggested));
      void speak(
        isKn
          ? `ಸಲಹೆ ಬೆಲೆ ${data.min} ರಿಂದ ${data.max} ರೂಪಾಯಿ. ನೀವು ಬೇಕಾದರೆ ಬದಲಾಯಿಸಬಹುದು.`
          : `Suggested fair price range is ${data.min} to ${data.max} rupees. You can edit any value.`
      );
    } catch {
      setError("Network error while predicting price. Please try again.");
    } finally {
      setSuggestingPrice(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setRecognizing(true);
    try {
      const resized = await resizeImageToDataUrl(file, 800, 0.78);
      setImagePreview(resized.dataUrl);

      const res = await fetch("/api/ai/recognize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl: resized.dataUrl,
          mimeType: resized.mimeType,
          fileName: file.name,
        }),
      });
      const data = (await res.json()) as CraftRecognitionResult & { note?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not analyze image. You can still pick a category manually.");
        return;
      }
      setRecognition(data);
      if (data.category) setCategory(data.category);
      void speak(
        isKn
          ? `ಗುರುತಿಸಿದ ಕಲೆ: ${data.craft_name}. ಈಗ ನಿಮ್ಮ ಉತ್ಪನ್ನದ ಬಗ್ಗೆ ಮಾತನಾಡಿ.`
          : `Detected ${data.craft_name}. Now speak about your product.`
      );
    } catch {
      setError("Could not process image. Please try another photo.");
    } finally {
      setRecognizing(false);
    }
  };

  const handleGenerateListing = async () => {
    if (!transcript.trim()) {
      setError(
        isKn
          ? "ದಯವಿಟ್ಟು ಮೊದಲು ಮಾತನಾಡಿ ಅಥವಾ ಉದಾಹರಣೆ ಧ್ವನಿ ಒತ್ತಿ."
          : "Please record a voice note or type a short description first."
      );
      return;
    }

    setError("");
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript,
          craftHint: recognition?.craft_name,
          categoryHint: category,
          materialCost: matNum,
          labourHours: hrsNum,
          hourlyWage: wageNum,
          packagingCost: packNum,
          transportCost: transNum,
          marginPercent: marginNum,
        }),
      });
      const data = (await res.json()) as CatalogGenerationResult & { error?: string };
      if (!res.ok || !data.title_en) {
        setError(data.error || "AI cataloguing failed. Please check your input and retry.");
        return;
      }

      setTitleEn(data.title_en || "");
      setTitleKn(data.title_kn || "");
      setDescriptionEn(data.description_en || "");
      setDescriptionKn(data.description_kn || "");
      setCategory(data.category || category);
      setTagsText((data.tags || []).join(", "));
      setAiPriceMin(String(data.price_min));
      setAiPriceMax(String(data.price_max));
      setFinalPrice(String(Math.round((data.price_min + data.price_max) / 2 / 10) * 10));
      setAiPriceExplanationEn(data.price_breakdown?.explanation_en || "");
      setAiPriceExplanationKn(data.price_breakdown?.explanation_kn || "");
      setCatalogProvider(data.provider || "fallback");
      setCatalogNote(data.rate_limit_note || "");
      setHasCatalog(true);

      const readback = isKn
        ? `${data.title_kn}. ನ್ಯಾಯ ಬೆಲೆ ${data.price_min} ರಿಂದ ${data.price_max} ರೂಪಾಯಿ. ನೀವು ಬೇಕಾದರೆ ಬದಲಾಯಿಸಿ ಪ್ರಕಟಿಸಬಹುದು.`
        : `${data.title_en}. Fair price ${data.price_min} to ${data.price_max} rupees. You can edit any detail before publishing.`;
      await speak(readback);
    } catch {
      setError("AI cataloguing failed. Please retry.");
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async () => {
    if (!titleEn.trim()) {
      setError("Please add or generate a product title before publishing.");
      return;
    }
    setPublishing(true);
    setError("");
    try {
      const effectiveFinal =
        effectiveFinalNum > 0 ? effectiveFinalNum : Math.round((effectiveMin + effectiveMax) / 2);

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artisan_id: artisanSessionId,
          title_kn: titleKn.trim() || titleEn.trim(),
          title_en: titleEn.trim(),
          description_kn: descriptionKn.trim() || descriptionEn.trim(),
          description_en: descriptionEn.trim(),
          category,
          price_min: effectiveMin,
          price_max: effectiveMax,
          price_breakdown: liveBreakdown,
          images: [imagePreview],
          status: "published",
          material_cost: matNum > 0 ? matNum : null,
          labour_hours: hrsNum > 0 ? hrsNum : null,
          artisan_hourly_wage: wageNum > 0 ? wageNum : null,
          artisan_cost_price: computedCostPrice > 0 ? computedCostPrice : null,
          artisan_final_price: effectiveFinal,
          ai_suggested_price_min: effectiveMin,
          ai_suggested_price_max: effectiveMax,
        }),
      });
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        setError(data.error || "Could not publish product. Make sure you are logged in as an artisan.");
        return;
      }
      setPublishedProduct(data.product);
      await speak(copy.sell.publishedTitle);
    } finally {
      setPublishing(false);
    }
  };

  const handleVoiceConfirmation = (spoken: string) => {
    const parsed = parseVoiceIntent(spoken);
    if (parsed.intent === "CONFIRM_YES") {
      void handlePublish();
    } else if (parsed.intent === "CONFIRM_NO") {
      setHasCatalog(false);
      void speak(isKn ? "ಸರಿ, ಮತ್ತೆ ಮಾತನಾಡಿ." : "Okay, please speak again.");
    } else if (spoken.trim()) {
      void speak(
        isKn
          ? "ದಯವಿಟ್ಟು ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ."
          : "Please say Yes (Haan) or No (Na) to confirm."
      );
    }
  };

  const loadDemoSample = (sampleType: "saree" | "pottery") => {
    const sample =
      sampleType === "pottery"
        ? "Handmade terracotta cooling clay matka pot with carved rim. Material 140 rupees and 5 hours wheel work."
        : "ಇದು ಶಾಹಾಪುರ ನೀಲಿ ಕೈಮಗ್ಗ ಸೀರೆ. ಸಾಮಗ್ರಿ 950 ರೂಪಾಯಿ ಮತ್ತು 18 ಗಂಟೆ ನೇಯ್ಗೆ ಕೆಲಸ.";
    setTranscript(sample);
    if (sampleType === "pottery") {
      setCategory("terracotta");
      setMaterialCost("140");
      setLabourHours("5");
      setHourlyWage("50");
      setImagePreview("/images/products/terracotta-matka.jpg");
    } else {
      setCategory("handloom-saree");
      setMaterialCost("950");
      setLabourHours("18");
      setHourlyWage("60");
      setImagePreview("/images/products/indigo-saree.jpg");
    }
    setLowConfidence(false);
    setSttProvider(`demo-${sampleType}-sample`);
    void speak(sample, sampleType === "pottery" ? "en-IN" : "kn-IN");
  };

  if (publishedProduct) {
    return (
      <div className="mx-auto max-w-xl space-y-5 rounded-3xl border-2 border-[#2C5E3B] bg-white p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-16 w-16 text-[#2C5E3B]" aria-hidden="true" />
        <h1 className="font-display text-3xl font-bold text-[#2B1D14]">
          {copy.sell.publishedTitle}
        </h1>
        <p className="text-lg font-bold text-[#1F3A5F]">
          {isKn ? publishedProduct.title_kn : publishedProduct.title_en}
        </p>
        <p className="text-base font-semibold text-[#685547]">
          ₹{Number(publishedProduct.artisan_final_price ?? publishedProduct.price_min).toLocaleString("en-IN")} (range ₹
          {publishedProduct.price_min.toLocaleString("en-IN")}–₹
          {publishedProduct.price_max.toLocaleString("en-IN")})
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href={`/product/${publishedProduct.id}`}
            className="inline-flex min-h-14 items-center rounded-full bg-[#B85A3A] px-7 font-bold text-white"
          >
            {copy.sell.viewLive}
          </Link>
          <button
            type="button"
            onClick={() => {
              setPublishedProduct(null);
              setHasCatalog(false);
              setTitleEn("");
              setTitleKn("");
              setDescriptionEn("");
              setDescriptionKn("");
              setTagsText("");
              setTranscript("");
              setRecognition(null);
            }}
            className="inline-flex min-h-14 items-center rounded-full border-2 border-[#1F3A5F] px-7 font-bold text-[#1F3A5F]"
          >
            {copy.sell.addAnother}
          </button>
        </div>
      </div>
    );
  }

  if (!authChecked) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#B85A3A]" />
      </div>
    );
  }

  if (!isAuthorizedArtisan) {
    return (
      <div className="mx-auto max-w-xl py-10">
        <div className="space-y-4 rounded-[2rem] border border-[#E5DACA] bg-white p-8 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5E7E0] text-[#B85A3A]">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl font-bold text-[#2B1D14]">
            {isKn ? "ಕಲಾವಿದರ ಲಾಗಿನ್ ಅಗತ್ಯವಿದೆ" : "Artisan login required"}
          </h1>
          <p className="text-sm leading-relaxed text-[#685547]">
            {effectiveRole === "customer"
              ? isKn
                ? "ವೆಚ್ಚ ಮತ್ತು AI ಬೆಲೆ ಸಂಪಾದನೆ ಕಲಾವಿದರಿಗೆ ಮಾತ್ರ ಲಭ್ಯ. ಗ್ರಾಹಕ ಖಾತೆಯಿಂದ ಈ ಪುಟವನ್ನು ಸಂಪಾದಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ."
                : "Cost prediction and final price editing are available only to logged-in artisans. Your current account is a customer account."
              : isKn
                ? "ಉತ್ಪನ್ನಗಳನ್ನು ಸೇರಿಸಲು ಮತ್ತು ಬೆಲೆಯನ್ನು ಸಂಪಾದಿಸಲು ದಯವಿಟ್ಟು ಕಲಾವಿದರಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ."
                : "Please log in as an artisan to access AI Studio, cost prediction, and product pricing."}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/artisan/login"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#1B3B28] px-6 text-sm font-bold text-white shadow"
            >
              {isKn ? "ಕಲಾವಿದ ಲಾಗಿನ್" : "Artisan Login"}
            </Link>
            <Link
              href="/join"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#E5DACA] bg-[#FAF6F0] px-6 text-sm font-bold text-[#2B1D14]"
            >
              {isKn ? "ಕಲಾವಿದರಾಗಿ ಸೇರಿ" : "Join as Artisan"}
            </Link>
            <Link
              href="/marketplace"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#E5DACA] bg-white px-5 text-sm font-bold text-[#685547]"
            >
              {isKn ? "ಮಾರುಕಟ್ಟೆ ನೋಡಿ" : "Browse Marketplace"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
          {copy.sell.title}
        </h1>
        <p className="text-base leading-relaxed text-[#685547]">{copy.sell.subtitle}</p>
      </header>

      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      {/* Step 1: Photo Capture + Editable Category */}
      <section className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-[#2B1D14]">{copy.sell.step1}</h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <img
            src={imagePreview}
            alt="Product preview"
            className="h-44 w-36 shrink-0 rounded-2xl border border-[#E5DACA] object-cover"
          />
          <div className="flex-1 space-y-3">
            <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-[#1F3A5F] px-6 text-sm font-bold text-white shadow hover:opacity-95">
              <Camera className="h-5 w-5" aria-hidden="true" />
              <span>{copy.sell.uploadPhoto}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>

            {recognizing && (
              <p className="flex items-center gap-2 text-sm font-semibold text-[#B85A3A]">
                <Loader2 className="h-4 w-4 animate-spin" />
                {copy.sell.recognizing}
              </p>
            )}

            {recognition && (
              <div className="space-y-1 rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-3 text-sm">
                <div>
                  <span className="font-bold text-[#2C5E3B]">{copy.sell.detectedCraft}: </span>
                  <span className="font-semibold text-[#2B1D14]">{recognition.craft_name}</span>
                  <span className="ml-2 rounded-full border border-[#E5DACA] bg-white px-2 py-0.5 text-xs text-[#685547]">
                    {recognition.provider}
                  </span>
                </div>
                {recognition.note && (
                  <p className="text-xs text-[#685547]">{recognition.note}</p>
                )}
              </div>
            )}

            <label className="block space-y-1 text-sm font-bold text-[#2B1D14]">
              <span>Craft Category (editable)</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-sm font-semibold text-[#2B1D14]"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </section>

      {/* Step 2: Voice Capture */}
      <section className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-[#2B1D14]">{copy.sell.step2}</h2>
        <p className="text-sm text-[#685547]">{copy.sell.recordHint}</p>

        <div className="flex flex-wrap gap-2.5">
          <AudioRecorderButton
            onInterimTranscript={(text) => setTranscript(text)}
            onTranscript={(res) => {
              setTranscript(res.text);
              setSttProvider(res.provider);
              setLowConfidence(res.confidence < 0.55 || !res.text);
            }}
          />
          <button
            type="button"
            onClick={() => loadDemoSample("saree")}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[#B85A3A] bg-white px-4 text-xs font-bold text-[#B85A3A] sm:text-sm"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Sample: Saree
          </button>
          <button
            type="button"
            onClick={() => loadDemoSample("pottery")}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[#2C5E3B] bg-white px-4 text-xs font-bold text-[#2C5E3B] sm:text-sm"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Sample: Pottery
          </button>
        </div>

        <div className="space-y-2">
          {lowConfidence && (
            <p className="text-xs font-bold text-[#C98A1A]">{copy.sell.lowConfidenceTitle}</p>
          )}
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={3}
            placeholder={
              isKn
                ? "ನಿಮ್ಮ ಉತ್ಪನ್ನದ ಬಗ್ಗೆ ಮಾತನಾಡಿ ಅಥವಾ ಇಲ್ಲಿ ಬರೆಯಿರಿ..."
                : "Speak or type about your product (e.g. Handmade clay matka, ₹140 material, 5 hours work)..."
            }
            aria-label={copy.voice.transcriptLabel}
            className={`w-full rounded-2xl border bg-[#FAF6F0] p-3 text-base text-[#2B1D14] ${
              lowConfidence ? "border-[#C98A1A] ring-2 ring-[#C98A1A]/30" : "border-[#E5DACA]"
            }`}
          />
          {sttProvider && <p className="text-xs text-[#685547]">STT provider: {sttProvider}</p>}
        </div>

        <button
          type="button"
          onClick={() => void handleGenerateListing()}
          disabled={generating || !transcript.trim()}
          className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#B85A3A] px-6 text-base font-bold text-white shadow disabled:opacity-50"
        >
          {generating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
          <span>{generating ? copy.sell.generating : copy.sell.generateBtn}</span>
        </button>
      </section>

      {/* Step 3: ALWAYS-AVAILABLE Editable Cost & AI Price Prediction */}
      <section className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#2B1D14]">
            <Edit3 className="h-5 w-5 text-[#B85A3A]" aria-hidden="true" />
            {isKn ? "ನಿಮ್ಮ ವೆಚ್ಚ & AI ಬೆಲೆ ಮುನ್ಸೂಚನೆ (ಬದಲಾಯಿಸಬಹುದು)" : "Cost & AI Price Prediction (Fully Editable)"}
          </h2>
          <span className="rounded-full border border-[#E5DACA] bg-[#FAF6F0] px-3 py-1 text-xs font-bold text-[#1F3A5F]">
            Total Cost: ₹{computedCostPrice.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>{isKn ? "ಸಾಮಗ್ರಿ ವೆಚ್ಚ (₹)" : "Material Cost (₹)"}</span>
            <input
              type="number"
              min={0}
              value={materialCost}
              onChange={(e) => setMaterialCost(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-base font-bold text-[#2B1D14]"
            />
          </label>

          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>{isKn ? "ಶ್ರಮ ಗಂಟೆಗಳು" : "Labour Hours"}</span>
            <input
              type="number"
              min={0}
              step="0.5"
              value={labourHours}
              onChange={(e) => setLabourHours(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-base font-bold text-[#2B1D14]"
            />
          </label>

          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>{isKn ? "ಗಂಟೆಯ ಕೂಲಿ (₹)" : "Hourly Wage (₹)"}</span>
            <input
              type="number"
              min={0}
              value={hourlyWage}
              onChange={(e) => setHourlyWage(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-base font-bold text-[#2B1D14]"
            />
          </label>

          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>{isKn ? "ಪ್ಯಾಕಿಂಗ್ ವೆಚ್ಚ (₹)" : "Packaging Cost (₹)"}</span>
            <input
              type="number"
              min={0}
              value={packagingCost}
              onChange={(e) => setPackagingCost(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-base font-bold text-[#2B1D14]"
            />
          </label>

          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>{isKn ? "ಸಾಗಾಟ ವೆಚ್ಚ (₹)" : "Transport Cost (₹)"}</span>
            <input
              type="number"
              min={0}
              value={transportCost}
              onChange={(e) => setTransportCost(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-base font-bold text-[#2B1D14]"
            />
          </label>

          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>{isKn ? "ಲಾಭ ಗುರಿ (%)" : "Target Margin (%)"}</span>
            <input
              type="number"
              min={0}
              max={200}
              value={marginPercent}
              onChange={(e) => setMarginPercent(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-base font-bold text-[#2B1D14]"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => void handleGetAiPriceSuggestion()}
          disabled={suggestingPrice}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1F3A5F] px-5 text-base font-bold text-white shadow disabled:opacity-60"
        >
          {suggestingPrice ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          <span>{isKn ? "AI ಬೆಲೆ ಸಲಹೆ ಪಡೆಯಿರಿ / ಮರುಲೆಕ್ಕಾಚಾರ" : "Predict Fair Price (AI / Smart Formula)"}</span>
        </button>

        {(aiPriceProvider || aiPriceNote) && (
          <div className="space-y-1 rounded-2xl border border-[#2C5E3B]/30 bg-[#EEF6F0] p-3.5 text-sm">
            <p className="font-bold text-[#2C5E3B]">
              Predicted Range: ₹{effectiveMin.toLocaleString("en-IN")} – ₹{effectiveMax.toLocaleString("en-IN")}{" "}
              <span className="text-xs font-medium opacity-80">({aiPriceProvider})</span>
            </p>
            <p className="text-xs text-[#2B1D14]">
              {isKn ? aiPriceExplanationKn || aiPriceExplanationEn : aiPriceExplanationEn}
            </p>
            {aiPriceNote && <p className="text-xs text-[#685547]">{aiPriceNote}</p>}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Suggested Min (₹)</span>
            <input
              type="number"
              min={10}
              value={aiPriceMin}
              onChange={(e) => setAiPriceMin(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-white px-3 text-base font-bold text-[#2B1D14]"
            />
          </label>
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Suggested Max (₹)</span>
            <input
              type="number"
              min={10}
              value={aiPriceMax}
              onChange={(e) => setAiPriceMax(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-white px-3 text-base font-bold text-[#2B1D14]"
            />
          </label>
          <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Final Selling Price (₹)</span>
            <input
              type="number"
              min={1}
              value={finalPrice}
              onChange={(e) => setFinalPrice(e.target.value)}
              className="min-h-12 w-full rounded-xl border-2 border-[#B85A3A] bg-white px-3 text-lg font-extrabold text-[#2B1D14]"
            />
          </label>
        </div>

        <p className={`text-xs font-bold ${expectedProfit >= 0 ? "text-[#2C5E3B]" : "text-red-700"}`}>
          Estimated Artisan Profit: ₹{expectedProfit.toLocaleString("en-IN")} per piece
          {effectiveFinalNum > 0 && computedCostPrice > 0
            ? ` (${Math.round((expectedProfit / computedCostPrice) * 100)}% markup on cost)`
            : ""}
        </p>

        <PriceBreakdownCard
          canEdit
          priceMin={effectiveMin}
          priceMax={effectiveMax}
          breakdown={liveBreakdown}
          artisanCostPrice={computedCostPrice}
          artisanFinalPrice={effectiveFinalNum > 0 ? effectiveFinalNum : null}
          materialCost={matNum}
          labourHours={hrsNum}
          artisanHourlyWage={wageNum}
        />
      </section>

      {/* Step 4: Editable Listing Details + Publish */}
      {(hasCatalog || titleEn.trim()) && (
        <section className="space-y-5 rounded-3xl border-2 border-[#C98A1A] bg-white p-5 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#2B1D14]">
              {isKn ? "ಉತ್ಪನ್ನದ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ / ಬದಲಾಯಿಸಿ" : "Review & Edit Product Details"}
            </h2>
            {catalogProvider && (
              <span className="rounded-full border border-[#E5DACA] bg-[#FAF6F0] px-3 py-1 text-xs font-bold text-[#685547]">
                {catalogProvider}
              </span>
            )}
          </div>

          {catalogNote && (
            <p className="rounded-xl border border-[#C98A1A]/40 bg-[#FFF8EB] px-3 py-2 text-xs text-[#685547]">
              {catalogNote}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
              <span>Product Title (English)</span>
              <input
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-base font-semibold text-[#2B1D14]"
              />
            </label>
            <label className="space-y-1 text-sm font-bold text-[#2B1D14]">
              <span>Product Title (Kannada)</span>
              <input
                value={titleKn}
                onChange={(e) => setTitleKn(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-base font-semibold text-[#2B1D14]"
              />
            </label>
          </div>

          <label className="block space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Description (English)</span>
            <textarea
              rows={3}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className="w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] p-3 text-sm text-[#2B1D14]"
            />
          </label>

          <label className="block space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Description (Kannada)</span>
            <textarea
              rows={3}
              value={descriptionKn}
              onChange={(e) => setDescriptionKn(e.target.value)}
              className="w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] p-3 text-sm text-[#2B1D14]"
            />
          </label>

          <label className="block space-y-1 text-sm font-bold text-[#2B1D14]">
            <span>Search Tags (comma separated)</span>
            <input
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="handmade, pottery, belagavi"
              className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-sm text-[#2B1D14]"
            />
          </label>

          <div className="space-y-3 rounded-2xl border border-[#C98A1A]/40 bg-[#FFF8EB] p-4">
            <p className="text-sm font-bold text-[#2B1D14]">{copy.sell.confirmQuestion}</p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  void speak(
                    isKn
                      ? `${titleKn || titleEn}. ಬೆಲೆ ${effectiveFinalNum || effectiveMin} ರೂಪಾಯಿ. ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.`
                      : `${titleEn}. Price ${effectiveFinalNum || effectiveMin} rupees. Say Haan or Na.`
                  )
                }
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#B85A3A] bg-white px-4 text-sm font-bold text-[#B85A3A]"
              >
                <Volume2 className="h-4 w-4" />
                {copy.sell.listenConfirm}
              </button>

              <AudioRecorderButton
                labelIdle="Say Haan / Na"
                onTranscript={(res) => handleVoiceConfirmation(res.text)}
                className="!min-h-12 !px-5 !text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => void handlePublish()}
              disabled={publishing}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#2C5E3B] px-6 text-base font-bold text-white shadow disabled:opacity-60"
            >
              <CheckCircle2 className="h-5 w-5" />
              {publishing ? "Publishing..." : copy.sell.yesPublish}
            </button>
            <button
              type="button"
              onClick={() => setHasCatalog(false)}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border-2 border-[#685547] bg-white px-6 text-base font-bold text-[#2B1D14]"
            >
              <RotateCcw className="h-5 w-5" />
              {copy.sell.noRetry}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
