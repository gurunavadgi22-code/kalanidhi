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
          price_min: catalog.price_min,
          price_max: catalog.price_max,
          price_breakdown: catalog.price_breakdown,
          images: [imagePreview],
          status: "published",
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
        <h1 className="font-[var(--font-fraunces)] text-3xl font-bold text-[#2B1D14]">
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
        <h1 className="font-[var(--font-fraunces)] text-3xl font-bold text-[#2B1D14]">
          {copy.sell.title}
        </h1>
        <p className="text-base text-[#685547]">{copy.sell.subtitle}</p>
      </header>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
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
            priceMin={catalog.price_min}
            priceMax={catalog.price_max}
            breakdown={catalog.price_breakdown}
          />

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
