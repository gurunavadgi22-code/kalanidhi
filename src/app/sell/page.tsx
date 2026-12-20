"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  Loader2,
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

export default function SellPage() {
  const { lang, copy, speak, artisanSessionId } = useApp();

  const [imagePreview, setImagePreview] = useState("/images/crafts/indigo-saree.svg");
  const [recognizing, setRecognizing] = useState(false);
  const [recognition, setRecognition] = useState<CraftRecognitionResult | null>(null);

  const [transcript, setTranscript] = useState("");
  const [sttProvider, setSttProvider] = useState("");
  const [lowConfidence, setLowConfidence] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [catalog, setCatalog] = useState<CatalogGenerationResult | null>(null);

  const [publishing, setPublishing] = useState(false);
  const [publishedProduct, setPublishedProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");

  // Artisan Cost Price + AI Price Suggestion state
  const [materialCost, setMaterialCost] = useState("900");
  const [labourHours, setLabourHours] = useState("15");
  const [hourlyWage, setHourlyWage] = useState("60");
  const [suggestingPrice, setSuggestingPrice] = useState(false);
  const [aiPriceSuggestion, setAiPriceSuggestion] = useState<{
    min: number;
    max: number;
    explanation_en: string;
    explanation_kn: string;
    provider: string;
  } | null>(null);
  const [finalPrice, setFinalPrice] = useState("");

  const computedCostPrice = Math.round(
    (Math.max(0, Number(materialCost) || 0)) +
      (Math.max(0, Number(labourHours) || 0) * Math.max(0, Number(hourlyWage) || 0))
  );

  const handleGetAiPriceSuggestion = async () => {
    if (computedCostPrice <= 0) {
      setError(
        lang === "kn-IN"
          ? "ದಯವಿಟ್ಟು ಸಾಮಗ್ರಿ ವೆಚ್ಚ ಅಥವಾ ಶ್ರಮ ಗಂಟೆಗಳನ್ನು ನಮೂದಿಸಿ."
          : "Please enter material cost or labour hours and wage."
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
          material_cost: Number(materialCost) || 0,
          labour_hours: Number(labourHours) || 0,
          wage: Number(hourlyWage) || 0,
          category: catalog?.category || recognition?.category || "handloom-saree",
        }),
      });
      const data = (await res.json()) as {
        min?: number;
        max?: number;
        explanation_en?: string;
        explanation_kn?: string;
        provider?: string;
        error?: string;
      };
      if (!res.ok || !data.min || !data.max) {
        setError(data.error || "Could not get AI price suggestion.");
        return;
      }
      setAiPriceSuggestion({
        min: data.min,
        max: data.max,
        explanation_en: data.explanation_en || "",
        explanation_kn: data.explanation_kn || "",
        provider: data.provider || "fallback",
      });
      const midpoint = Math.round((data.min + data.max) / 2 / 10) * 10;
      setFinalPrice(String(midpoint));
      void speak(
        lang === "kn-IN"
          ? `ಸಲಹೆ ಬೆಲೆ ${data.min} ರಿಂದ ${data.max} ರೂಪಾಯಿ.`
          : `Suggested fair price range is ${data.min} to ${data.max} rupees.`
      );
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
      // Client-side resize ONLY (zero server background removal in v1)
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
      const data = (await res.json()) as CraftRecognitionResult;
      setRecognition(data);
      speak(
        lang === "kn-IN"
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
        lang === "kn-IN"
          ? "ದಯವಿಟ್ಟು ಮೊದಲು ಮಾತನಾಡಿ ಅಥವಾ ಉದಾಹರಣೆ ಧ್ವನಿ ಒತ್ತಿ."
          : "Please record a voice note or tap the sample note first."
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
          categoryHint: recognition?.category,
        }),
      });
      const data = (await res.json()) as CatalogGenerationResult;
      setCatalog(data);

      // Core UX rule: TTS reads back title and fair price and asks "haan / na" before publishing
      const readback =
        lang === "kn-IN"
          ? `${data.title_kn}. ನ್ಯಾಯ ಬೆಲೆ ${data.price_min} ರಿಂದ ${data.price_max} ರೂಪಾಯಿ. ಇದನ್ನು ಪ್ರಕಟಿಸಬೇಕೆ? ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.`
          : `${data.title_en}. Fair price ${data.price_min} to ${data.price_max} rupees. Should I publish this? Say Haan (Yes) or Na (No).`;
      await speak(readback);
    } catch {
      setError("AI cataloguing failed. Please retry.");
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async () => {
    if (!catalog) return;
    setPublishing(true);
    setError("");
    try {
      const parsedFinal = Number(finalPrice);
      const effectiveFinal = Number.isFinite(parsedFinal) && parsedFinal > 0 ? Math.round(parsedFinal) : null;
      const matNum = Math.max(0, Number(materialCost) || 0);
      const hrsNum = Math.max(0, Number(labourHours) || 0);
      const wageNum = Math.max(0, Number(hourlyWage) || 0);

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artisan_id: artisanSessionId,
          title_kn: catalog.title_kn,
          title_en: catalog.title_en,
          description_kn: catalog.description_kn,
          description_en: catalog.description_en,
          category: catalog.category,
          price_min: aiPriceSuggestion ? aiPriceSuggestion.min : catalog.price_min,
          price_max: aiPriceSuggestion ? aiPriceSuggestion.max : catalog.price_max,
          price_breakdown: catalog.price_breakdown,
          images: [imagePreview],
          status: "published",
          material_cost: matNum > 0 ? matNum : null,
          labour_hours: hrsNum > 0 ? hrsNum : null,
          artisan_hourly_wage: wageNum > 0 ? wageNum : null,
          artisan_cost_price: computedCostPrice > 0 ? computedCostPrice : null,
          artisan_final_price: effectiveFinal,
          ai_suggested_price_min: aiPriceSuggestion?.min ?? null,
          ai_suggested_price_max: aiPriceSuggestion?.max ?? null,
        }),
      });
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        setError(data.error || "Could not publish product.");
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
      handlePublish();
    } else if (parsed.intent === "CONFIRM_NO") {
      setCatalog(null);
      speak(
        lang === "kn-IN"
          ? "ಸರಿ, ಮತ್ತೆ ಮಾತನಾಡಿ."
          : "Okay, please speak again."
      );
    } else if (spoken.trim()) {
      speak(
        lang === "kn-IN"
          ? "ದಯವಿಟ್ಟು ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ."
          : "Please say Yes (Haan) or No (Na) to confirm."
      );
    }
  };

  const useDemoKannadaVoice = () => {
    const sample =
      "ಇದು ಶಾಹಾಪುರ ನೀಲಿ ಕೈಮಗ್ಗ ಸೀರೆ. ಸಾಮಗ್ರಿ 950 ರೂಪಾಯಿ ಮತ್ತು 18 ಗಂಟೆ ನೇಯ್ಗೆ ಕೆಲಸ.";
    setTranscript(sample);
    setLowConfidence(false);
    setSttProvider("demo-kannada-sample");
    speak(sample, "kn-IN");
  };

  if (publishedProduct) {
    return (
      <div className="mx-auto max-w-xl space-y-5 rounded-3xl border-2 border-[#2C5E3B] bg-white p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-16 w-16 text-[#2C5E3B]" aria-hidden="true" />
        <h1 className="font-display text-3xl font-bold text-[#2B1D14]">
          {copy.sell.publishedTitle}
        </h1>
        <p className="text-lg font-bold text-[#1F3A5F]">
          {lang === "kn-IN" ? publishedProduct.title_kn : publishedProduct.title_en}
        </p>
        <p className="text-base font-semibold text-[#685547]">
          ₹{publishedProduct.price_min.toLocaleString("en-IN")} – ₹
          {publishedProduct.price_max.toLocaleString("en-IN")}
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
              setCatalog(null);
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

  return (
    <div className="mx-auto max-w-2xl space-y-6">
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

      {/* Step 1: Photo Capture */}
      <section className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-[#2B1D14]">{copy.sell.step1}</h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src={imagePreview}
            alt="Product preview"
            className="h-44 w-36 rounded-2xl border border-[#E5DACA] object-cover"
          />
          <div className="flex-1 space-y-3">
            <label className="inline-flex min-h-14 cursor-pointer items-center gap-2 rounded-full bg-[#1F3A5F] px-6 text-sm font-bold text-white shadow hover:opacity-95">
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
              <div className="rounded-2xl bg-[#FAF6F0] p-3 text-sm border border-[#E5DACA]">
                <span className="font-bold text-[#2C5E3B]">{copy.sell.detectedCraft}: </span>
                <span className="font-semibold text-[#2B1D14]">{recognition.craft_name}</span>
                <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs text-[#685547] border border-[#E5DACA]">
                  {recognition.category} · {recognition.provider}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Step 2: Voice Capture */}
      <section className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-[#2B1D14]">{copy.sell.step2}</h2>
        <p className="text-sm text-[#685547]">{copy.sell.recordHint}</p>

        <div className="flex flex-wrap gap-3">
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
            onClick={useDemoKannadaVoice}
            className="inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-[#B85A3A] bg-white px-5 text-sm font-bold text-[#B85A3A]"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {copy.sell.useDemoVoice}
          </button>
        </div>

        {(transcript || lowConfidence) && (
          <div className="space-y-2">
            {lowConfidence && (
              <p className="text-xs font-bold text-[#C98A1A]">
                {copy.sell.lowConfidenceTitle}
              </p>
            )}
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={3}
              aria-label={copy.voice.transcriptLabel}
              className={`w-full rounded-2xl border bg-[#FAF6F0] p-3 text-base text-[#2B1D14] ${
                lowConfidence ? "border-[#C98A1A] ring-2 ring-[#C98A1A]/30" : "border-[#E5DACA]"
              }`}
            />
            {sttProvider && (
              <p className="text-xs text-[#685547]">STT provider: {sttProvider}</p>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleGenerateListing}
          disabled={generating || !transcript.trim()}
          className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#B85A3A] px-6 text-base font-bold text-white shadow disabled:opacity-50"
        >
          {generating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
          <span>{generating ? copy.sell.generating : copy.sell.generateBtn}</span>
        </button>
      </section>

      {/* Step 3: Generated Preview + TTS Haan/Na Confirmation */}
      {catalog && (
        <section className="space-y-5 rounded-3xl border-2 border-[#C98A1A] bg-white p-5 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#2B1D14]">{copy.sell.step3}</h2>
            <span className="rounded-full bg-[#FAF6F0] px-3 py-1 text-xs font-bold text-[#685547] border border-[#E5DACA]">
              {catalog.provider}
            </span>
          </div>

          <div className="space-y-2 rounded-2xl bg-[#FAF6F0] p-4">
            <h3 className="text-xl font-bold text-[#2B1D14]">{catalog.title_kn}</h3>
            <p className="text-base font-semibold text-[#1F3A5F]">{catalog.title_en}</p>
            <p className="text-sm text-[#685547]">{catalog.description_kn}</p>
            <p className="text-sm text-[#685547]">{catalog.description_en}</p>
            <div className="flex flex-wrap gap-2 pt-2">
              {catalog.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#685547] border border-[#E5DACA]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <PriceBreakdownCard
            priceMin={aiPriceSuggestion ? aiPriceSuggestion.min : catalog.price_min}
            priceMax={aiPriceSuggestion ? aiPriceSuggestion.max : catalog.price_max}
            breakdown={catalog.price_breakdown}
            artisanCostPrice={computedCostPrice > 0 ? computedCostPrice : null}
            artisanFinalPrice={Number(finalPrice) > 0 ? Math.round(Number(finalPrice)) : null}
            materialCost={Number(materialCost) > 0 ? Number(materialCost) : null}
            labourHours={Number(labourHours) > 0 ? Number(labourHours) : null}
            artisanHourlyWage={Number(hourlyWage) > 0 ? Number(hourlyWage) : null}
          />

          {/* Artisan Cost Price + AI Price Suggestion */}
          <div className="space-y-4 rounded-3xl border border-[#E5DACA] bg-[#FAF6F0] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#2B1D14]">
                {lang === "kn-IN" ? "ನಿಮ್ಮ ವೆಚ್ಚ & ಬೆಲೆ" : "Your cost & price"}
              </h3>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#1F3A5F] border border-[#E5DACA]">
                {lang === "kn-IN" ? "ನಿಮ್ಮ ವೆಚ್ಚದ ಬೆಲೆ" : "Your cost price"}: ₹
                {computedCostPrice.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="space-y-1.5 text-sm font-bold text-[#2B1D14]">
                <span>{lang === "kn-IN" ? "ಸಾಮಗ್ರಿ ವೆಚ್ಚ (₹)" : "Material cost (₹)"}</span>
                <input
                  type="number"
                  min={0}
                  value={materialCost}
                  onChange={(e) => setMaterialCost(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-white px-3 text-base font-bold text-[#2B1D14]"
                />
              </label>

              <label className="space-y-1.5 text-sm font-bold text-[#2B1D14]">
                <span>{lang === "kn-IN" ? "ಶ್ರಮ ಗಂಟೆಗಳು" : "Labour hours"}</span>
                <input
                  type="number"
                  min={0}
                  value={labourHours}
                  onChange={(e) => setLabourHours(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-white px-3 text-base font-bold text-[#2B1D14]"
                />
              </label>

              <label className="space-y-1.5 text-sm font-bold text-[#2B1D14]">
                <span>{lang === "kn-IN" ? "ನಿಮ್ಮ ಗಂಟೆಯ ಕೂಲಿ (₹)" : "Your hourly wage (₹)"}</span>
                <input
                  type="number"
                  min={0}
                  value={hourlyWage}
                  onChange={(e) => setHourlyWage(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-white px-3 text-base font-bold text-[#2B1D14]"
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
              <span>
                {lang === "kn-IN" ? "AI ಬೆಲೆ ಸಲಹೆ ಪಡೆಯಿರಿ" : "Get AI price suggestion"}
              </span>
            </button>

            {aiPriceSuggestion && (
              <div className="space-y-2 rounded-2xl border border-[#2C5E3B]/30 bg-[#EEF6F0] p-3.5 text-sm">
                <p className="font-bold text-[#2C5E3B]">
                  {lang === "kn-IN" ? "AI ಸಲಹೆ ಬೆಲೆ ಶ್ರೇಣಿ" : "AI suggested fair range"}: ₹
                  {aiPriceSuggestion.min.toLocaleString("en-IN")} – ₹
                  {aiPriceSuggestion.max.toLocaleString("en-IN")}{" "}
                  <span className="text-xs font-medium opacity-75">({aiPriceSuggestion.provider})</span>
                </p>
                <p className="text-xs text-[#2B1D14]">
                  {lang === "kn-IN"
                    ? aiPriceSuggestion.explanation_kn
                    : aiPriceSuggestion.explanation_en}
                </p>
              </div>
            )}

            <label className="block space-y-1.5 text-sm font-bold text-[#2B1D14]">
              <span>
                {lang === "kn-IN"
                  ? "ಅಂತಿಮ ಬೆಲೆ (₹) — ಬೇಕಾದರೆ ಬದಲಾಯಿಸಿ"
                  : "Final price (₹) — override if you prefer"}
              </span>
              <input
                type="number"
                min={0}
                value={finalPrice}
                onChange={(e) => setFinalPrice(e.target.value)}
                placeholder={
                  aiPriceSuggestion
                    ? String(Math.round((aiPriceSuggestion.min + aiPriceSuggestion.max) / 2))
                    : String(catalog.price_min)
                }
                className="min-h-12 w-full rounded-xl border-2 border-[#B85A3A]/50 bg-white px-4 text-lg font-extrabold text-[#2B1D14]"
              />
            </label>
          </div>

          <div className="rounded-2xl border border-[#C98A1A]/40 bg-[#FFF8EB] p-4 space-y-3">
            <p className="text-sm font-bold text-[#2B1D14]">{copy.sell.confirmQuestion}</p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  speak(
                    lang === "kn-IN"
                      ? `${catalog.title_kn}. ನ್ಯಾಯ ಬೆಲೆ ${catalog.price_min} ರಿಂದ ${catalog.price_max} ರೂಪಾಯಿ. ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.`
                      : `${catalog.title_en}. Fair price ${catalog.price_min} to ${catalog.price_max} rupees. Say Haan or Na.`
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
              onClick={handlePublish}
              disabled={publishing}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#2C5E3B] px-6 text-base font-bold text-white shadow disabled:opacity-60"
            >
              <CheckCircle2 className="h-5 w-5" />
              {copy.sell.yesPublish}
            </button>
            <button
              type="button"
              onClick={() => setCatalog(null)}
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
