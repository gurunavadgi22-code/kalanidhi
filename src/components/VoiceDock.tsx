"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bot, Loader2, Mic, Send, Sparkles, Volume2, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getLanguageLabel } from "@/lib/i18n/translations";
import { getBrowserSpeechRecognition } from "@/lib/voice/browser-speech";
import { OPEN_KALAA_AI_EVENT } from "@/lib/utils/ai-events";
import type { AIConversationMsg } from "@/lib/types-v2";

const SAMPLE_PROMPTS = {
  "kn-IN": [
    "₹500 ಒಳಗಿನ ಉತ್ಪನ್ನ ತೋರಿಸಿ",
    "ನನ್ನ ಆರ್ಡರ್ ತೋರಿಸು",
    "ನಾನು ಕೈಯಿಂದ ಮಾಡಿದ ಬುಟ್ಟಿಯನ್ನು ಮಾರಾಟ ಮಾಡಬೇಕು",
    "ಬಲ್ಕ್ ಆರ್ಡರ್ ಹೇಗೆ ಮಾಡುವುದು?",
  ],
  "en-IN": [
    "Show handmade products under ₹500",
    "Show my orders",
    "How do I sell a handmade basket?",
    "How do bulk orders work?",
  ],
  "hi-IN": [
    "₹500 से कम के उत्पाद दिखाओ",
    "मेरे ऑर्डर दिखाओ",
    "मैं अपनी हस्तकला कैसे बेचूं?",
    "थोक ऑर्डर कैसे करें?",
  ],
  "mr-IN": [
    "₹500 आतील वस्तू दाखवा",
    "माझे ऑर्डर दाखवा",
    "मला माझी हस्तकला विकायची आहे",
    "बल्क ऑर्डर कशी करावी?",
  ],
};

export function VoiceDock() {
  const router = useRouter();
  const { lang, voiceState, setVoiceState, speak, readCurrentPage } = useApp();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<AIConversationMsg[]>([]);

  useEffect(() => {
    const handler = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom.detail?.prompt) {
        setInput(custom.detail.prompt);
      }
    };
    window.addEventListener(OPEN_KALAA_AI_EVENT, handler);
    return () => window.removeEventListener(OPEN_KALAA_AI_EVENT, handler);
  }, []);

  const askKalaa = async (text: string) => {
    const clean = text.trim();
    if (!clean || busy) return;
    setOpen(true);
    setInput("");
    setBusy(true);
    setVoiceState("processing");

    const userMsg: AIConversationMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch("/api/v2/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean, language: lang }),
      });
      const data = (await res.json()) as {
        reply?: string;
        intent?: string;
        links?: Array<{ label: string; href: string }>;
      };
      const reply = data.reply || "Sorry, I could not process that right now.";
      const botMsg: AIConversationMsg = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: reply,
        intent: data.intent,
        links: data.links,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
      void speak(reply, lang);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: "Network issue connecting to Kalaa AI. Please try again or use navigation links.",
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setBusy(false);
      setVoiceState("idle");
    }
  };

  const handleMic = () => {
    setOpen(true);
    const SpeechCtor = getBrowserSpeechRecognition();
    if (!SpeechCtor) {
      setMessages((prev) => [
        ...prev,
        {
          id: `no-mic-${Date.now()}`,
          role: "assistant",
          content:
            "Browser speech recognition is unavailable here. You can type your question or tap any quick prompt below.",
          created_at: new Date().toISOString(),
        },
      ]);
      return;
    }

    try {
      const rec = new SpeechCtor();
      rec.lang = lang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setVoiceState("listening");
      rec.onresult = (ev) => {
        const text = ev.results?.[0]?.[0]?.transcript || "";
        if (text) void askKalaa(text);
        else setVoiceState("idle");
      };
      rec.onerror = () => setVoiceState("idle");
      rec.onend = () => setVoiceState((prev) => (prev === "listening" ? "idle" : prev));
      rec.start();
    } catch {
      setVoiceState("idle");
    }
  };

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Kalaa AI Assistant"
          className="fixed inset-x-3 bottom-24 z-50 mx-auto flex max-h-[72vh] w-auto max-w-lg flex-col overflow-hidden rounded-3xl border border-[#E5DACA] bg-[#FAF6F0] shadow-2xl"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#E5DACA] bg-[#2B1D14] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-[#F6DFA2]" aria-hidden="true" />
              <span className="font-display text-base font-bold">Kalaa AI</span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold">
                {getLanguageLabel(lang)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Kalaa AI"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-[#685547]">
                  Ask Kalaa AI in Kannada, English, Hindi, or Marathi. Connected to real marketplace & order data.
                </p>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_PROMPTS[lang].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void askKalaa(prompt)}
                      className="min-h-10 rounded-full border border-[#E5DACA] bg-white px-3.5 py-1.5 text-left text-xs font-semibold text-[#2B1D14] transition hover:border-[#B85A3A]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-2xl p-3 text-sm ${
                    m.role === "user"
                      ? "ml-8 bg-[#1F3A5F] text-white"
                      : "mr-4 border border-[#E5DACA] bg-white text-[#2B1D14]"
                  }`}
                >
                  <p className="leading-relaxed">{m.content}</p>
                  {m.links && m.links.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {m.links.map((lk) => (
                        <Link
                          key={`${m.id}-${lk.href}`}
                          href={lk.href}
                          onClick={() => {
                            setOpen(false);
                            router.push(lk.href);
                          }}
                          className="rounded-full bg-[#FAF6F0] px-3 py-1 text-xs font-bold text-[#B85A3A] border border-[#E5DACA] hover:bg-[#B85A3A] hover:text-white"
                        >
                          {lk.label} →
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
            {busy && (
              <p className="flex items-center gap-2 text-xs font-semibold text-[#B85A3A]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching real database...
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askKalaa(input);
            }}
            className="flex items-center gap-2 border-t border-[#E5DACA] bg-white p-3"
          >
            <button
              type="button"
              onClick={handleMic}
              aria-label="Speak to Kalaa AI"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                voiceState === "listening"
                  ? "voice-pulse bg-[#C98A1A] text-[#2B1D14]"
                  : "bg-[#B85A3A] text-white"
              }`}
            >
              <Mic className="h-5 w-5" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask Kalaa AI (${getLanguageLabel(lang)})...`}
              aria-label="Ask Kalaa AI"
              className="min-h-11 flex-1 rounded-full border border-[#E5DACA] bg-[#FAF6F0] px-4 text-sm text-[#2B1D14]"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1F3A5F] text-white disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Persistent Floating Kalaa AI Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 sm:justify-end sm:px-5">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#E5DACA] bg-white/95 p-1.5 shadow-xl backdrop-blur">
          <button
            type="button"
            onClick={() => void readCurrentPage()}
            title="Read page aloud"
            aria-label="Read page aloud"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FAF6F0] text-[#1F3A5F] border border-[#E5DACA] hover:bg-[#1F3A5F] hover:text-white"
          >
            <Volume2 className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={handleMic}
            aria-label="Talk to Kalaa AI"
            className={`flex h-12 w-12 items-center justify-center rounded-full text-white shadow ${
              voiceState === "listening"
                ? "voice-pulse bg-[#C98A1A] text-[#2B1D14]"
                : "bg-[#B85A3A] hover:bg-[#974327]"
            }`}
          >
            <Mic className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#2B1D14] px-4 text-xs font-bold text-[#F6DFA2] sm:text-sm"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Kalaa AI</span>
          </button>
        </div>
      </div>
    </>
  );
}
