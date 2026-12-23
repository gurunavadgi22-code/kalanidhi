"use client";

import { useState } from "react";
import { Check, Edit3, Loader2, RotateCcw, Save, Sparkles, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { LanguageCode, PriceBreakdown, Product } from "@/lib/types";

interface PriceBreakdownCardProps {
  priceMin: number;
  priceMax: number;
  breakdown: PriceBreakdown;
  artisanCostPrice?: number | null;
  artisanFinalPrice?: number | null;
  materialCost?: number | null;
  labourHours?: number | null;
  artisanHourlyWage?: number | null;
  /** Optional: only owning artisan or admin should see edit/save controls */
  canEdit?: boolean;
  /** Optional: when provided, enables "Save to Product" & AI prediction context on /product/[id] */
  productId?: string;
  category?: string;
  title?: string;
  onSaved?: (updated: Product) => void;
}

const LABELS: Record<
  LanguageCode,
  {
    editBtn: string;
    closeBtn: string;
    material: string;
    labourHrs: string;
    hourlyWage: string;
    packaging: string;
    transport: string;
    marginPct: string;
    finalPrice: string;
    predictAi: string;
    saveBtn: string;
    resetBtn: string;
    costMarginLabel: string;
    finalTag: string;
    previewNote: string;
    savedOk: string;
    profitLabel: string;
    loginToSave: string;
  }
> = {
  "en-IN": {
    editBtn: "Edit Cost & AI Price",
    closeBtn: "Done",
    material: "Material Cost (₹)",
    labourHrs: "Labour Hours",
    hourlyWage: "Hourly Wage (₹)",
    packaging: "Packaging (₹)",
    transport: "Transport (₹)",
    marginPct: "Target Margin (%)",
    finalPrice: "Final Price (₹)",
    predictAi: "Predict Fair Price with AI",
    saveBtn: "Save to Product",
    resetBtn: "Reset",
    costMarginLabel: "Artisan Cost & Margin",
    finalTag: "Final artisan price",
    previewNote: "Edit any value below to recalculate live or predict a fair price with AI.",
    savedOk: "Saved updated cost breakdown and price to database!",
    profitLabel: "Estimated Profit",
    loginToSave: "Live preview updated! Log in as the owning artisan or admin to save permanently.",
  },
  "kn-IN": {
    editBtn: "ವೆಚ್ಚ & AI ಬೆಲೆ ಬದಲಾಯಿಸಿ",
    closeBtn: "ಮುಚ್ಚಿ",
    material: "ಸಾಮಗ್ರಿ ವೆಚ್ಚ (₹)",
    labourHrs: "ಶ್ರಮ ಗಂಟೆಗಳು",
    hourlyWage: "ಗಂಟೆಯ ಕೂಲಿ (₹)",
    packaging: "ಪ್ಯಾಕಿಂಗ್ (₹)",
    transport: "ಸಾಗಾಟ (₹)",
    marginPct: "ಲಾಭ ಗುರಿ (%)",
    finalPrice: "ಅಂತಿಮ ಬೆಲೆ (₹)",
    predictAi: "AI ನಿಂದ ನ್ಯಾಯ ಬೆಲೆ ಲೆಕ್ಕಾಚಾರ",
    saveBtn: "ಉತ್ಪನ್ನದಲ್ಲಿ ಉಳಿಸಿ",
    resetBtn: "ಮರುಹೊಂದಿಸಿ",
    costMarginLabel: "ಕಲಾವಿದರ ವೆಚ್ಚ & ಲಾಭ",
    finalTag: "ಕಲಾವಿದರ ಅಂತಿಮ ಬೆಲೆ",
    previewNote: "ಬೆಲೆ ಬದಲಾಯಿಸಲು ಕೆಳಗಿನ ಯಾವುದೇ ಮೌಲ್ಯವನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿ ಅಥವಾ AI ಸಲಹೆ ಪಡೆಯಿರಿ.",
    savedOk: "ವೆಚ್ಚ ಮತ್ತು ಅಂತಿಮ ಬೆಲೆಯನ್ನು ಉಳಿಸಲಾಗಿದೆ!",
    profitLabel: "ಅಂದಾಜು ಲಾಭ",
    loginToSave: "ಲೈವ್ ಪೂರ್ವವೀಕ್ಷಣೆ ಅಪ್‌ಡೇಟ್ ಆಗಿದೆ! ಶಾಶ್ವತವಾಗಿ ಉಳಿಸಲು ಕಲಾವಿದ/ಅಡ್ಮಿನ್ ಆಗಿ ಲಾಗಿನ್ ಮಾಡಿ.",
  },
  "hi-IN": {
    editBtn: "लागत और AI कीमत बदलें",
    closeBtn: "बंद करें",
    material: "सामग्री लागत (₹)",
    labourHrs: "श्रम घंटे",
    hourlyWage: "प्रति घंटा मजदूरी (₹)",
    packaging: "पैकेजिंग (₹)",
    transport: "परिवहन (₹)",
    marginPct: "लक्ष्य मार्जिन (%)",
    finalPrice: "अंतिम कीमत (₹)",
    predictAi: "AI से उचित कीमत जानें",
    saveBtn: "उत्पाद में सेव करें",
    resetBtn: "रीसेट",
    costMarginLabel: "कारीगर लागत और मार्जिन",
    finalTag: "अंतिम कारीगर कीमत",
    previewNote: "किसी भी राशि को बदलें या AI से उचित मूल्य सुझाव पाएं।",
    savedOk: "लागत विवरण और कीमत सेव हो गई!",
    profitLabel: "अनुमानित लाभ",
    loginToSave: "लाइव प्रीव्यू अपडेट हुआ! स्थायी रूप से सेव करने के लिए कारीगर/एडमिन लॉगिन करें।",
  },
  "mr-IN": {
    editBtn: "खर्च व AI किंमत बदला",
    closeBtn: "बंद करा",
    material: "साहित्य खर्च (₹)",
    labourHrs: "श्रमाचे तास",
    hourlyWage: "प्रति तास मजुरी (₹)",
    packaging: "पॅकेजिंग (₹)",
    transport: "वाहतूक (₹)",
    marginPct: "लक्ष्य नफा (%)",
    finalPrice: "अंतिम किंमत (₹)",
    predictAi: "AI कडून योग्य किंमत काढा",
    saveBtn: "उत्पादनात जतन करा",
    resetBtn: "रीसेट",
    costMarginLabel: "कारागीर खर्च व नफा",
    finalTag: "अंतिम कारागीर किंमत",
    previewNote: "कोणतीही रक्कम बदला किंवा AI कडून योग्य किंमत अंदाज घ्या.",
    savedOk: "खर्च व अंतिम किंमत जतन झाली!",
    profitLabel: "अंदाजित नफा",
    loginToSave: "लाईव्ह प्रीव्ह्यू अपडेट झाला! कायमचे जतन करण्यासाठी कारागीर/अॅडमिन लॉगिन करा.",
  },
};

export function PriceBreakdownCard({
  priceMin,
  priceMax,
  breakdown,
  artisanCostPrice,
  artisanFinalPrice,
  materialCost,
  labourHours,
  artisanHourlyWage,
  canEdit = false,
  productId,
  category,
  title,
  onSaved,
}: PriceBreakdownCardProps) {
  const { lang, copy, speak } = useApp();
  const isKn = lang === "kn-IN";
  const ui = LABELS[lang] || LABELS["en-IN"];

  const initialMat =
    materialCost !== null && materialCost !== undefined
      ? Number(materialCost)
      : breakdown.material_cost;
  const initialHrs =
    labourHours !== null && labourHours !== undefined
      ? Number(labourHours)
      : breakdown.labour_hours;
  const initialWage =
    artisanHourlyWage !== null && artisanHourlyWage !== undefined
      ? Number(artisanHourlyWage)
      : initialHrs > 0
        ? Math.round(breakdown.labour_cost / initialHrs)
        : 60;
  const initialExtra = Math.max(
    0,
    Math.round(
      (artisanCostPrice !== null && artisanCostPrice !== undefined
        ? Number(artisanCostPrice)
        : initialMat + Math.round(initialHrs * initialWage)) -
        (initialMat + Math.round(initialHrs * initialWage))
    )
  );
  const initialFinal =
    artisanFinalPrice !== null && artisanFinalPrice !== undefined
      ? Number(artisanFinalPrice)
      : null;

  const [editing, setEditing] = useState(false);
  const [matInput, setMatInput] = useState(String(initialMat));
  const [hrsInput, setHrsInput] = useState(String(initialHrs));
  const [wageInput, setWageInput] = useState(String(initialWage));
  const [packInput, setPackInput] = useState(String(initialExtra));
  const [transInput, setTransInput] = useState("0");
  const [marginInput, setMarginInput] = useState("25");
  const [finalInput, setFinalInput] = useState(String(initialFinal ?? priceMin));
  const [minState, setMinState] = useState(priceMin);
  const [maxState, setMaxState] = useState(priceMax);
  const [aiExplainEn, setAiExplainEn] = useState("");
  const [aiExplainKn, setAiExplainKn] = useState("");
  const [aiProvider, setAiProvider] = useState("");
  const [busyAi, setBusyAi] = useState(false);
  const [busySave, setBusySave] = useState(false);
  const [notice, setNotice] = useState<{ type: "ok" | "info" | "err"; text: string } | null>(null);

  const hasEdited =
    matInput !== String(initialMat) ||
    hrsInput !== String(initialHrs) ||
    wageInput !== String(initialWage) ||
    packInput !== String(initialExtra) ||
    transInput !== "0" ||
    (initialFinal !== null && finalInput !== String(initialFinal)) ||
    aiProvider !== "";

  const matCost = Math.max(0, Number(matInput) || 0);
  const hrs = Math.max(0, Number(hrsInput) || 0);
  const wage = Math.max(0, Number(wageInput) || 0);
  const packCost = Math.max(0, Number(packInput) || 0);
  const transCost = Math.max(0, Number(transInput) || 0);
  const labCost = Math.round(hrs * wage);
  const computedCost = Math.round(matCost + labCost + packCost + transCost);

  const displayFinal = hasEdited
    ? Math.max(10, Math.round(Number(finalInput) || computedCost || priceMin))
    : initialFinal;

  const margin =
    displayFinal !== null ? Math.round(displayFinal - computedCost) : null;

  const totalBar = Math.max(1, matCost + labCost + packCost + transCost);
  const materialPct = Math.round((matCost / totalBar) * 100);
  const labourPct = Math.round((labCost / totalBar) * 100);
  const extraPct = Math.max(0, 100 - materialPct - labourPct);

  const handleReset = () => {
    setMatInput(String(initialMat));
    setHrsInput(String(initialHrs));
    setWageInput(String(initialWage));
    setPackInput(String(initialExtra));
    setTransInput("0");
    setMarginInput("25");
    setFinalInput(String(initialFinal ?? priceMin));
    setMinState(priceMin);
    setMaxState(priceMax);
    setAiExplainEn("");
    setAiExplainKn("");
    setAiProvider("");
    setNotice(null);
  };

  const handlePredictWithAI = async () => {
    setNotice(null);
    setBusyAi(true);
    try {
      const res = await fetch("/api/ai/price-suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          material_cost: matCost,
          labour_hours: hrs,
          wage,
          packaging_cost: packCost,
          transport_cost: transCost,
          margin_percent: Math.max(0, Number(marginInput) || 25),
          category: category || "handloom-saree",
          title,
        }),
      });
      const data = (await res.json()) as {
        min?: number;
        max?: number;
        suggested_price?: number;
        explanation_en?: string;
        explanation_kn?: string;
        provider?: string;
        error?: string;
      };
      if (!res.ok || !data.min || !data.max) {
        setNotice({ type: "err", text: data.error || "Could not predict fair price." });
        return;
      }
      const suggested = data.suggested_price || Math.round((data.min + data.max) / 2 / 10) * 10;
      setMinState(data.min);
      setMaxState(data.max);
      setFinalInput(String(suggested));
      setAiExplainEn(data.explanation_en || "");
      setAiExplainKn(data.explanation_kn || "");
      setAiProvider(data.provider || "smart-formula");
      setNotice({
        type: "ok",
        text: `AI predicted ₹${data.min.toLocaleString("en-IN")}–₹${data.max.toLocaleString("en-IN")} (${data.provider || "smart-formula"}). Suggested final: ₹${suggested.toLocaleString("en-IN")}.`,
      });
      void speak(
        isKn
          ? `ಸಲಹೆ ಬೆಲೆ ${data.min} ರಿಂದ ${data.max} ರೂಪಾಯಿ.`
          : `Suggested price is ${suggested} rupees.`
      );
    } catch {
      setNotice({ type: "err", text: "Network error while predicting price." });
    } finally {
      setBusyAi(false);
    }
  };

  const handleSave = async () => {
    if (!productId) return;
    setNotice(null);
    setBusySave(true);
    try {
      const nextFinal = Math.max(10, Math.round(Number(finalInput) || computedCost || priceMin));
      const nextBreakdown: PriceBreakdown = {
        material_cost: matCost,
        labour_hours: hrs,
        labour_cost: labCost,
        similar_avg: Math.round((minState + maxState) / 2),
        margin_note: `Includes packaging (₹${packCost}) + transport (₹${transCost})`,
        explanation_en:
          aiExplainEn ||
          `Material ₹${matCost} + ${hrs} hrs × ₹${wage} labour (₹${labCost}) + packing/transport (₹${packCost + transCost}) = cost ₹${computedCost}.`,
        explanation_kn:
          aiExplainKn ||
          `ಸಾಮಗ್ರಿ ₹${matCost} + ${hrs} ಗಂಟೆ ಶ್ರಮ (₹${labCost}) + ಪ್ಯಾಕಿಂಗ್/ಸಾಗಾಟ (₹${packCost + transCost}) = ವೆಚ್ಚ ₹${computedCost}.`,
      };

      const res = await fetch(`/api/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          material_cost: matCost,
          labour_hours: hrs,
          artisan_hourly_wage: wage,
          artisan_cost_price: computedCost,
          artisan_final_price: nextFinal,
          ai_suggested_price_min: minState,
          ai_suggested_price_max: maxState,
          price_min: minState,
          price_max: maxState,
          price_breakdown: nextBreakdown,
        }),
      });

      if (res.status === 401 || res.status === 403) {
        setNotice({ type: "info", text: ui.loginToSave });
        return;
      }

      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        setNotice({ type: "err", text: data.error || "Could not save changes." });
        return;
      }
      onSaved?.(data.product);
      setNotice({ type: "ok", text: ui.savedOk });
      setEditing(false);
    } catch {
      setNotice({ type: "err", text: "Network error while saving." });
    } finally {
      setBusySave(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[#E5DACA] bg-[#FBF8F3] p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-[#2C5E3B]">{copy.product.breakdownTitle}</span>

        <div className="flex flex-wrap items-center gap-2">
          {displayFinal !== null ? (
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="text-2xl font-bold text-[#2B1D14]">
                ₹{displayFinal.toLocaleString("en-IN")}
              </span>
              <span className="text-xs font-semibold text-[#685547]">
                ({canEdit ? ui.finalTag : "Artisan's price"})
              </span>
            </div>
          ) : (
            <span className="text-2xl font-bold text-[#2B1D14]">
              ₹{minState.toLocaleString("en-IN")} – ₹{maxState.toLocaleString("en-IN")}
            </span>
          )}

          {canEdit && (
            <button
              type="button"
              onClick={() => {
                setEditing((v) => !v);
                setNotice(null);
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#B85A3A]/50 bg-white px-3.5 text-xs font-bold text-[#B85A3A] shadow-sm transition hover:bg-[#B85A3A] hover:text-white"
            >
              {editing ? <X className="h-3.5 w-3.5" /> : <Edit3 className="h-3.5 w-3.5" />}
              <span>{editing ? ui.closeBtn : ui.editBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Visual stacked bar */}
      <div className="flex h-4 w-full overflow-hidden rounded-full bg-[#E5DACA]" aria-hidden="true">
        <div
          className="h-full bg-[#1F3A5F] transition-all"
          style={{ width: `${materialPct}%` }}
          title={copy.product.material}
        />
        <div
          className="h-full bg-[#B85A3A] transition-all"
          style={{ width: `${labourPct}%` }}
          title={copy.product.labour}
        />
        {extraPct > 0 && (
          <div
            className="h-full bg-[#C98A1A] transition-all"
            style={{ width: `${extraPct}%` }}
            title="Packaging & Transport"
          />
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="min-w-0 rounded-2xl border border-[#E5DACA] bg-white p-3.5">
          <span className="flex items-center gap-2 text-xs font-semibold text-[#685547]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#1F3A5F]" />
            {copy.product.material}
          </span>
          <p className="mt-1 text-lg font-bold text-[#2B1D14]">
            ₹{matCost.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-[#E5DACA] bg-white p-3.5">
          <span className="flex items-center gap-2 text-xs font-semibold text-[#685547]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#B85A3A]" />
            {copy.product.labour} ({hrs} {copy.product.hours})
          </span>
          <p className="mt-1 text-lg font-bold text-[#2B1D14]">
            ₹{labCost.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-[#E5DACA] bg-white p-3.5">
          <span className="flex items-center gap-2 text-xs font-semibold text-[#685547]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#2C5E3B]" />
            {displayFinal !== null ? ui.costMarginLabel : copy.product.similarAvg}
          </span>
          {displayFinal !== null ? (
            <p className={`mt-1 text-base font-bold ${(margin ?? 0) >= 0 ? "text-[#2C5E3B]" : "text-red-700"}`}>
              ₹{computedCost.toLocaleString("en-IN")} {(margin ?? 0) >= 0 ? "+" : "−"} ₹
              {Math.abs(margin ?? 0).toLocaleString("en-IN")}
            </p>
          ) : (
            <p className="mt-1 text-lg font-bold text-[#2C5E3B]">
              ₹{breakdown.similar_avg.toLocaleString("en-IN")}
            </p>
          )}
        </div>
      </div>

      {/* INLINE EDITABLE COST & AI PREDICTION PANEL (artisan/admin only) */}
      {canEdit && editing && (
        <div className="space-y-4 rounded-2xl border-2 border-[#B85A3A]/35 bg-white p-4">
          <p className="text-xs font-medium text-[#685547]">{ui.previewNote}</p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs font-bold text-[#2B1D14]">
              <span>{ui.material}</span>
              <input
                type="number"
                min={0}
                value={matInput}
                onChange={(e) => setMatInput(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-sm font-bold text-[#2B1D14]"
              />
            </label>

            <label className="space-y-1 text-xs font-bold text-[#2B1D14]">
              <span>{ui.labourHrs}</span>
              <input
                type="number"
                min={0}
                step="0.5"
                value={hrsInput}
                onChange={(e) => setHrsInput(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-sm font-bold text-[#2B1D14]"
              />
            </label>

            <label className="space-y-1 text-xs font-bold text-[#2B1D14]">
              <span>{ui.hourlyWage}</span>
              <input
                type="number"
                min={0}
                value={wageInput}
                onChange={(e) => setWageInput(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-sm font-bold text-[#2B1D14]"
              />
            </label>

            <label className="space-y-1 text-xs font-bold text-[#2B1D14]">
              <span>{ui.packaging}</span>
              <input
                type="number"
                min={0}
                value={packInput}
                onChange={(e) => setPackInput(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-sm font-bold text-[#2B1D14]"
              />
            </label>

            <label className="space-y-1 text-xs font-bold text-[#2B1D14]">
              <span>{ui.transport}</span>
              <input
                type="number"
                min={0}
                value={transInput}
                onChange={(e) => setTransInput(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-sm font-bold text-[#2B1D14]"
              />
            </label>

            <label className="space-y-1 text-xs font-bold text-[#2B1D14]">
              <span>{ui.marginPct}</span>
              <input
                type="number"
                min={0}
                max={200}
                value={marginInput}
                onChange={(e) => setMarginInput(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#E5DACA] bg-[#FAF6F0] px-3 text-sm font-bold text-[#2B1D14]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <label className="min-w-[140px] flex-1 space-y-1 text-xs font-bold text-[#2B1D14]">
              <span>{ui.finalPrice}</span>
              <input
                type="number"
                min={10}
                value={finalInput}
                onChange={(e) => setFinalInput(e.target.value)}
                className="min-h-11 w-full rounded-xl border-2 border-[#B85A3A] bg-white px-3 text-base font-extrabold text-[#2B1D14]"
              />
            </label>

            <button
              type="button"
              disabled={busyAi}
              onClick={() => void handlePredictWithAI()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#1F3A5F] px-5 text-xs font-bold text-white shadow transition hover:opacity-95 disabled:opacity-60"
            >
              {busyAi ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span>{ui.predictAi}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1E9DD] pt-3">
            <span className={`text-xs font-bold ${(margin ?? 0) >= 0 ? "text-[#2C5E3B]" : "text-red-700"}`}>
              {ui.profitLabel}: ₹{(margin ?? 0).toLocaleString("en-IN")}
            </span>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-[#E5DACA] bg-[#FAF6F0] px-4 text-xs font-bold text-[#2B1D14]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {ui.resetBtn}
              </button>
              {productId && (
                <button
                  type="button"
                  disabled={busySave}
                  onClick={() => void handleSave()}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#2C5E3B] px-5 text-xs font-bold text-white shadow disabled:opacity-60"
                >
                  {busySave ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  {ui.saveBtn}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className={`flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold ${
            notice.type === "ok"
              ? "border-[#2C5E3B]/30 bg-[#EEF6F0] text-[#1B3B28]"
              : notice.type === "info"
                ? "border-[#1F3A5F]/25 bg-[#EFF4FA] text-[#1F3A5F]"
                : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {notice.type === "ok" && <Check className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      <p className="text-sm leading-relaxed text-[#685547]">
        {aiExplainEn || aiExplainKn
          ? isKn
            ? aiExplainKn || aiExplainEn
            : aiExplainEn
          : isKn
            ? breakdown.explanation_kn
            : breakdown.explanation_en}
      </p>
    </div>
  );
}
