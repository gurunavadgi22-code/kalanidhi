"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { LanguageCode, UserRole } from "@/lib/types";
import { getCopy, isSupportedLanguage } from "@/lib/i18n/translations";
import { playSpeech } from "@/lib/voice/client-tts";

export type VoiceState = "idle" | "listening" | "processing" | "speaking";

export interface ClientSessionUser {
  phone: string;
  role: UserRole;
  full_name: string;
}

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
  sessionUser: ClientSessionUser | null;
  setSessionUser: (user: ClientSessionUser | null) => void;
  refreshSession: () => Promise<void>;
  logoutUser: () => Promise<void>;
  easyMode: boolean;
  setEasyMode: (enabled: boolean) => void;
  slowSpeech: boolean;
  setSlowSpeech: (enabled: boolean) => void;
  cartCount: number;
  refreshCartCount: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const LANG_KEY = "kalanidhi_lang_v1";
const ARTISAN_KEY = "kalanidhi_artisan_id_v1";
const PHONE_KEY = "kalanidhi_user_phone_v1";
const EASY_MODE_KEY = "kalaasetu_easy_mode_v1";
const SLOW_SPEECH_KEY = "kalaasetu_slow_speech_v1";

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Kannada-first default for Belagavi pilot
  const [lang, setLangState] = useState<LanguageCode>("kn-IN");
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [lastSpoken, setLastSpoken] = useState("");
  const [artisanSessionId, setArtisanSessionIdState] = useState("artisan-laxmi");
  const [userPhone, setUserPhoneState] = useState("");
  const [sessionUser, setSessionUserState] = useState<ClientSessionUser | null>(null);
  const [easyMode, setEasyModeState] = useState(false);
  const [slowSpeech, setSlowSpeechState] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const setEasyMode = useCallback((enabled: boolean) => {
    setEasyModeState(enabled);
    try {
      window.localStorage.setItem(EASY_MODE_KEY, enabled ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
    if (typeof document !== "undefined") {
      document.documentElement.dataset.easyMode = enabled ? "true" : "false";
    }
  }, []);

  const setSlowSpeech = useCallback((enabled: boolean) => {
    setSlowSpeechState(enabled);
    try {
      window.localStorage.setItem(SLOW_SPEECH_KEY, enabled ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const refreshCartCount = useCallback(async () => {
    try {
      const res = await fetch("/api/v2/cart", { cache: "no-store" });
      if (!res.ok) {
        setCartCount(0);
        return;
      }
      const data = (await res.json()) as { items?: Array<{ quantity: number }> };
      const sum = (data.items || []).reduce((acc, i) => acc + (Number(i.quantity) || 0), 0);
      setCartCount(sum);
    } catch {
      // Ignore offline error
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

  const setSessionUser = useCallback(
    (user: ClientSessionUser | null) => {
      setSessionUserState(user);
      if (user?.phone) setUserPhone(user.phone);
    },
    [setUserPhone]
  );

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { user?: ClientSessionUser | null };
      const u = data.user || null;
      setSessionUserState(u);
      if (u?.phone) setUserPhone(u.phone);
    } catch {
      // Ignore offline errors
    }
  }, [setUserPhone]);

  const logoutUser = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors
    }
    setSessionUserState(null);
  }, []);

  useEffect(() => {
    try {
      const savedLang = window.localStorage.getItem(LANG_KEY);
      if (isSupportedLanguage(savedLang)) {
        setLangState(savedLang);
      }
      const savedArtisan = window.localStorage.getItem(ARTISAN_KEY);
      if (savedArtisan) setArtisanSessionIdState(savedArtisan);
      const savedPhone = window.localStorage.getItem(PHONE_KEY);
      if (savedPhone) setUserPhoneState(savedPhone);
      const savedEasy = window.localStorage.getItem(EASY_MODE_KEY);
      if (savedEasy === "1") {
        setEasyModeState(true);
        document.documentElement.dataset.easyMode = "true";
      }
      const savedSlow = window.localStorage.getItem(SLOW_SPEECH_KEY);
      if (savedSlow === "1") setSlowSpeechState(true);
    } catch {
      // Ignore storage restrictions
    }
    void refreshSession();
    void refreshCartCount();
  }, [refreshSession, refreshCartCount]);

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
    const order: LanguageCode[] = ["kn-IN", "en-IN", "hi-IN", "mr-IN"];
    const nextIdx = (order.indexOf(lang) + 1) % order.length;
    setLang(order[nextIdx]);
  }, [lang, setLang]);

  const setArtisanSessionId = useCallback((id: string) => {
    setArtisanSessionIdState(id);
    try {
      window.localStorage.setItem(ARTISAN_KEY, id);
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
        sessionUser,
        setSessionUser,
        refreshSession,
        logoutUser,
        easyMode,
        setEasyMode,
        slowSpeech,
        setSlowSpeech,
        cartCount,
        refreshCartCount,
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
