"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Phone, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { AudioRecorderButton } from "@/components/AudioRecorderButton";
import { parseVoiceOnboarding } from "@/lib/voice/onboarding-parser";
import type { Artisan } from "@/lib/types";

const DEMO_OTP = "123456";

export default function OnboardingPage() {
  const { lang, copy, speak, setArtisanSessionId, setUserPhone } = useApp();

  const [step, setStep] = useState<"phone" | "otp" | "voice" | "done">("phone");
  const [phone, setPhone] = useState("9845099887");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  const [voiceBio, setVoiceBio] = useState("");
  const [hasParsed, setHasParsed] = useState(false);
  const [lowConfidence, setLowConfidence] = useState(false);
  const [name, setName] = useState("");
  const [place, setPlace] = useState("");
  const [craft, setCraft] = useState("");
  const [skills, setSkills] = useState("");
  const [experience, setExperience] = useState(1);
  const [saving, setSaving] = useState(false);
  const [createdArtisan, setCreatedArtisan] = useState<Artisan | null>(null);

  const handleSendOtp = () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError(lang === "kn-IN" ? "ದಯವಿಟ್ಟು 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ." : "Enter a valid 10-digit phone number.");
      return;
    }
    setError("");
    setUserPhone(digits.slice(-10));
    setStep("otp");
    speak(
      lang === "kn-IN"
        ? "ಡೆಮೊ ಒಟಿಪಿ 1 2 3 4 5 6 ನಮೂದಿಸಿ."
        : "Enter demo OTP 1 2 3 4 5 6."
    );
  };

  const handleVerifyOtp = () => {
    if (otp.trim() !== DEMO_OTP) {
      setError(lang === "kn-IN" ? "ತಪ್ಪಾದ OTP. ದಯವಿಟ್ಟು 123456 ಬಳಸಿ." : "Invalid OTP. Use demo code 123456.");
      return;
    }
    setError("");
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    setUserPhone(cleanPhone);

    // Fire-and-forget activity log (never send OTP/tokens)
    void (async () => {
      try {
        const res = await fetch("/api/artisans");
        const data = (await res.json()) as { artisans?: Artisan[] };
        const existing = (data.artisans || []).find(
          (a) => a.phone.replace(/\D/g, "").slice(-10) === cleanPhone
        );
        await fetch("/api/activity", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: cleanPhone,
            role: "artisan",
            eventType: existing ? "login" : "register",
          }),
        });
      } catch {
        // Ignore logging errors so onboarding flow never breaks
      }
    })();

    setStep("voice");
    speak(copy.onboarding.speakPrompt);
  };

  const parseVoiceIntoProfile = (spoken: string) => {
    setVoiceBio(spoken);
    const parsed = parseVoiceOnboarding(spoken, lang);
    setName(parsed.name);
    setPlace(parsed.place);
    setCraft(parsed.craft);
    setSkills(parsed.craft ? parsed.craft : "");
    if (parsed.experience) setExperience(parsed.experience);
    setHasParsed(true);
  };

  const useSampleVoice = () => {
    const sample =
      lang === "kn-IN"
        ? "ನನ್ನ ಹೆಸರು ಸಾವಿತ್ರಿ ನೇಕಾರ, ಊರು ಶಾಹಾಪುರ ಬೆಳಗಾವಿ, 14 ವರ್ಷಗಳಿಂದ ಕೈಮಗ್ಗ ಸೀರೆ ನೇಯುತ್ತಿದ್ದೇನೆ."
        : "My name is Savitri Weaver from Shahapur Belagavi, weaving handloom sarees for 14 years.";
    parseVoiceIntoProfile(sample);
    speak(sample);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/artisans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || "Belagavi Artisan",
          phone,
          place,
          craft,
          skills,
          experience,
          language_pref: lang,
          profile_photo_url: craft.toLowerCase().includes("pot")
            ? "/images/crafts/artisan-basappa.svg"
            : "/images/crafts/artisan-laxmi.svg",
        }),
      });
      const data = (await res.json()) as { artisan?: Artisan; error?: string };
      if (!res.ok || !data.artisan) {
        setError(data.error || "Could not save profile.");
        return;
      }
      setCreatedArtisan(data.artisan);
      setArtisanSessionId(data.artisan.id);
      setStep("done");
      speak(copy.onboarding.success);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm">
        <h1 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
          {copy.onboarding.title}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-[#685547]">{copy.onboarding.subtitle}</p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#2C5E3B]/10 px-3.5 py-1.5 text-xs font-bold text-[#2C5E3B]">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          {copy.onboarding.demoOtpNote}
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      {step === "phone" && (
        <div className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm">
          <label className="flex items-center gap-2 text-base font-bold text-[#2B1D14]">
            <Phone className="h-5 w-5 text-[#B85A3A]" aria-hidden="true" />
            {copy.onboarding.stepPhone}
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="9845011223"
            className="min-h-14 w-full rounded-2xl border-2 border-[#E5DACA] px-4 text-xl font-bold tracking-wider text-[#2B1D14]"
          />
          <button
            type="button"
            onClick={handleSendOtp}
            className="min-h-14 w-full rounded-full bg-[#B85A3A] text-base font-bold text-white shadow hover:bg-[#974327]"
          >
            {copy.onboarding.sendOtp}
          </button>
        </div>
      )}

      {step === "otp" && (
        <div className="space-y-4 rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm">
          <label className="block text-base font-bold text-[#2B1D14]">
            {copy.onboarding.enterOtp}
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="123456"
            className="min-h-14 w-full rounded-2xl border-2 border-[#E5DACA] px-4 text-center text-2xl font-bold tracking-[0.4em] text-[#2B1D14]"
          />
          <button
            type="button"
            onClick={handleVerifyOtp}
            className="min-h-14 w-full rounded-full bg-[#1F3A5F] text-base font-bold text-white shadow hover:opacity-95"
          >
            {copy.onboarding.verifyOtp}
          </button>
          <button
            type="button"
            onClick={() => setOtp(DEMO_OTP)}
            className="w-full text-sm font-bold text-[#B85A3A] underline"
          >
            Fill Demo OTP (123456)
          </button>
        </div>
      )}

      {step === "voice" && (
        <div className="space-y-5 rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#2B1D14]">{copy.onboarding.stepVoice}</h2>
            <p className="text-sm text-[#685547]">{copy.onboarding.speakPrompt}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <AudioRecorderButton
              onInterimTranscript={(text) => setVoiceBio(text)}
              onTranscript={(res) => {
                setLowConfidence(res.confidence < 0.55);
                if (res.text) parseVoiceIntoProfile(res.text);
              }}
            />
            <button
              type="button"
              onClick={useSampleVoice}
              className="inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-[#1F3A5F] bg-white px-5 text-sm font-bold text-[#1F3A5F]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {copy.onboarding.sampleVoice}
            </button>
          </div>

          {(voiceBio || hasParsed || lowConfidence) && (
            <div className="space-y-4 rounded-2xl border border-[#E5DACA] bg-[#FAF6F0] p-4">
              {lowConfidence && (
                <p className="text-xs font-bold text-[#C98A1A]">
                  {copy.voice.lowConfidenceWarn}
                </p>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="onboard-name" className="block text-sm font-bold text-[#2B1D14]">
                    {lang === "kn-IN" ? "ಹೆಸರು (Name)" : "Name"}
                  </label>
                  <input
                    id="onboard-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={lang === "kn-IN" ? "ನಿಮ್ಮ ಹೆಸರು" : "Enter your name"}
                    className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-white px-3.5 text-base text-[#2B1D14]"
                  />
                  {hasParsed && !name.trim() && (
                    <p className="text-xs font-medium text-[#B85A3A]">
                      {lang === "kn-IN"
                        ? "ಹೆಸರು ಪತ್ತೆಯಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ."
                        : "Could not detect name. Please say it again or type it."}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="onboard-place" className="block text-sm font-bold text-[#2B1D14]">
                    {lang === "kn-IN" ? "ಊರು (Place)" : "Place"}
                  </label>
                  <input
                    id="onboard-place"
                    type="text"
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    placeholder={lang === "kn-IN" ? "ನಿಮ್ಮ ಊರು" : "Enter your village or city"}
                    className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-white px-3.5 text-base text-[#2B1D14]"
                  />
                  {hasParsed && !place.trim() && (
                    <p className="text-xs font-medium text-[#B85A3A]">
                      {lang === "kn-IN"
                        ? "ಊರು ಪತ್ತೆಯಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ."
                        : "Could not detect place. Please say it again or type it."}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="onboard-craft" className="block text-sm font-bold text-[#2B1D14]">
                    {lang === "kn-IN" ? "ಕಲೆ (Craft)" : "Craft"}
                  </label>
                  <input
                    id="onboard-craft"
                    type="text"
                    value={craft}
                    onChange={(e) => setCraft(e.target.value)}
                    placeholder={
                      lang === "kn-IN" ? "ಉದಾ: ಕೈಮಗ್ಗ ಸೀರೆ, ಮಣ್ಣಿನ ಪಾತ್ರೆ" : "e.g. Handloom Sarees, Pottery"
                    }
                    className="min-h-12 w-full rounded-xl border border-[#E5DACA] bg-white px-3.5 text-base text-[#2B1D14]"
                  />
                  {hasParsed && !craft.trim() && (
                    <p className="text-xs font-medium text-[#B85A3A]">
                      {lang === "kn-IN"
                        ? "ಕಲೆ ಪತ್ತೆಯಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ."
                        : "Could not detect craft. Please say it again or type it."}
                    </p>
                  )}
                </div>
              </div>

              {voiceBio && (
                <div className="rounded-xl border border-[#E5DACA] bg-white px-3 py-2">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#685547]">
                    {lang === "kn-IN" ? "ಕೇಳಿಸಿದ ಧ್ವನಿ (Transcript)" : "Raw Transcript"}
                  </p>
                  <p className="mt-0.5 text-sm text-[#2B1D14]">{voiceBio}</p>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !name}
            className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#2C5E3B] text-base font-bold text-white shadow disabled:opacity-50"
          >
            <UserCheck className="h-5 w-5" aria-hidden="true" />
            {copy.onboarding.saveProfile}
          </button>
        </div>
      )}

      {step === "done" && createdArtisan && (
        <div className="space-y-4 rounded-3xl border-2 border-[#2C5E3B] bg-white p-6 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-14 w-14 text-[#2C5E3B]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-[#2B1D14]">
            {copy.onboarding.success}
          </h2>
          <p className="text-base font-semibold text-[#685547]">
            {createdArtisan.name} · {createdArtisan.place}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={`/artisan/${createdArtisan.id}`}
              className="inline-flex min-h-14 items-center rounded-full border-2 border-[#1F3A5F] px-6 font-bold text-[#1F3A5F]"
            >
              {copy.onboarding.openProfile}
            </Link>
            <Link
              href="/sell"
              className="inline-flex min-h-14 items-center rounded-full bg-[#B85A3A] px-6 font-bold text-white"
            >
              {copy.onboarding.goSell}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
