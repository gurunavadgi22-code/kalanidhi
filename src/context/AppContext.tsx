"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { LanguageCode } from "@/lib/types";
import { getCopy } from "@/lib/i18n/translations";
import { playSpeech } from "@/lib/voice/client-tts";

export type VoiceState = "idle" | "listening" | "processing" | "speaking";

interface AppContextValue {
  lang: LanguageCode;
  setLang: (next: LanguageCode) => void;
  toggleLang: () => void;
  copy: ReturnType<typeof getCopy>;
  voiceState: VoiceState;
  setVoiceState: React.Dispatch<React.SetStateAction<VoiceState>>;
  lastSpoken: string;
  speak: (text: string, overrideLang?: LanguageCode) => Promise<void>;
  readCurrentPage: () => Promise<void>;
  artisanSessionId: string;
  setArtisanSessionId: (id: string) => void;
  userPhone: string;
  setUserPhone: (phone: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const LANG_KEY = "kalanidhi_lang_v1";
const ARTISAN_KEY = "kalanidhi_artisan_id_v1";
const PHONE_KEY = "kalanidhi_user_phone_v1";

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Kannada-first default for Belagavi pilot
  const [lang, setLangState] = useState<LanguageCode>("kn-IN");
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [lastSpoken, setLastSpoken] = useState("");
  const [artisanSessionId, setArtisanSessionIdState] = useState("artisan-laxmi");
  const [userPhone, setUserPhoneState] = useState("");

  useEffect(() => {
    try {
      const savedLang = window.localStorage.getItem(LANG_KEY);
      if (savedLang === "en-IN" || savedLang === "kn-IN") {
        setLangState(savedLang);
      }
      const savedArtisan = window.localStorage.getItem(ARTISAN_KEY);
      if (savedArtisan) setArtisanSessionIdState(savedArtisan);
      const savedPhone = window.localStorage.getItem(PHONE_KEY);
      if (savedPhone) setUserPhoneState(savedPhone);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = useCallback((next: LanguageCode) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "kn-IN" ? "en-IN" : "kn-IN");
  }, [lang, setLang]);

  const setArtisanSessionId = useCallback((id: string) => {
    setArtisanSessionIdState(id);
    try {
      window.localStorage.setItem(ARTISAN_KEY, id);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setUserPhone = useCallback((phone: string) => {
    const clean = phone.replace(/\D/g, "").slice(-10);
    setUserPhoneState(clean);
    try {
      window.localStorage.setItem(PHONE_KEY, clean);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const speak = useCallback(
    async (text: string, overrideLang?: LanguageCode) => {
      const targetLang = overrideLang || lang;
      setLastSpoken(text);
      setVoiceState("speaking");
      try {
        await playSpeech(text, targetLang);
      } finally {
        setVoiceState("idle");
      }
    },
    [lang]
  );

  const readCurrentPage = useCallback(async () => {
    if (typeof document === "undefined") return;
    const main = document.querySelector("main");
    const raw = (main?.textContent || document.body.textContent || "").replace(/\s+/g, " ").trim();
    const snippet = raw.slice(0, 320);
    if (snippet) {
      await speak(snippet);
    }
  }, [speak]);

  const copy = getCopy(lang);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        copy,
        voiceState,
        setVoiceState,
        lastSpoken,
        speak,
        readCurrentPage,
        artisanSessionId,
        setArtisanSessionId,
        userPhone,
        setUserPhone,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
