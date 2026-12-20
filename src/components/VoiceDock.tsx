"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, Mic, Send, Sparkles, Square, Volume2, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { parseVoiceIntent } from "@/lib/voice/intent-parser";
import {
  getBrowserSpeechRecognition,
  getSpeechErrorMessage,
  getSupportedAudioMimeType,
  isScriptMismatch,
  normalizeSpeechConfidence,
  type SpeechRecognitionLike,
} from "@/lib/voice/browser-speech";
import { getLanguageLabel } from "@/lib/i18n/translations";
import type { LanguageCode, ProductWithArtisan } from "@/lib/types";

const ASSISTANT_REPLIES: Record<
  LanguageCode,
  {
    switchDone: string;
    readingPage: string;
    openMarket: string;
    openSell: string;
    openBulkOrders: string;
    bulkSheet: (qty: number) => string;
    bulkProduct: (title: string, qty: number) => string;
    bulkChooseMarket: string;
    openTrack: string;
    searching: (q: string) => string;
    startEnquiry: (title: string) => string;
    unknown: string;
    mismatchHint: string;
  }
> = {
  "kn-IN": {
    switchDone: "ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.",
    readingPage: "ಈ ಪುಟವನ್ನು ಓದುತ್ತಿದ್ದೇನೆ...",
    openMarket: "ಮಾರುಕಟ್ಟೆ ತೆರೆಯುತ್ತಿದ್ದೇನೆ.",
    openSell: "ಉತ್ಪನ್ನ ಸೇರಿಸುವ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ.",
    openBulkOrders: "ನಿಮ್ಮ ಬಲ್ಕ್ ಆರ್ಡರ್‌ಗಳನ್ನು ತೋರಿಸುತ್ತಿದ್ದೇನೆ.",
    bulkSheet: (qty) => `ಬಲ್ಕ್ ಆರ್ಡರ್ ಫಾರ್ಮ್ ತೆರೆಯುತ್ತಿದ್ದೇನೆ (ಪ್ರಮಾಣ ${qty}).`,
    bulkProduct: (title, qty) => `${title} ಗಾಗಿ ${qty} ಪ್ರಮಾಣದ ಬಲ್ಕ್ ಆರ್ಡರ್ ತೆರೆಯುತ್ತಿದ್ದೇನೆ.`,
    bulkChooseMarket: "ಬಲ್ಕ್ ಆರ್ಡರ್ ಮಾಡಲು ಮಾರುಕಟ್ಟೆಯಿಂದ ಉತ್ಪನ್ನ ಆಯ್ಕೆ ಮಾಡಿ.",
    openTrack: "ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳನ್ನು ತೋರಿಸುತ್ತಿದ್ದೇನೆ.",
    searching: (q) => `${q || "ಕರಕುಶಲ"} ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕುತ್ತಿದ್ದೇನೆ.`,
    startEnquiry: (title) => `${title} ವಿಚಾರಣೆ ಫಾರ್ಮ್ ತೆರೆಯುತ್ತಿದ್ದೇನೆ.`,
    unknown: "ಕ್ಷಮಿಸಿ, ಅರ್ಥವಾಗಲಿಲ್ಲ. 'ಮಾರುಕಟ್ಟೆ ತೆರೆಯಿರಿ' ಅಥವಾ 'ನೀಲಿ ಸೀರೆ ಹುಡುಕಿ' ಎಂದು ಹೇಳಿ.",
    mismatchHint: "ಬೇರೆ ಭಾಷೆ ಕೇಳಿಸಿತು — ದಯವಿಟ್ಟು ಮೇಲಿನಿಂದ ಸರಿಯಾದ ಭಾಷೆ ಆಯ್ಕೆ ಮಾಡಿ.",
  },
  "hi-IN": {
    switchDone: "हिंदी भाषा चुनी गई है।",
    readingPage: "यह पेज पढ़कर सुना रहा हूँ...",
    openMarket: "बाज़ार खोल रहा हूँ।",
    openSell: "उत्पाद जोड़ने का पेज खोल रहा हूँ।",
    openBulkOrders: "आपके थोक ऑर्डर दिखा रहा हूँ।",
    bulkSheet: (qty) => `थोक ऑर्डर फ़ॉर्म खोल रहा हूँ (मात्रा ${qty})।`,
    bulkProduct: (title, qty) => `${title} के लिए ${qty} मात्रा का थोक ऑर्डर खोल रहा हूँ।`,
    bulkChooseMarket: "थोक ऑर्डर के लिए बाज़ार से उत्पाद चुनें।",
    openTrack: "आपके ऑर्डर और पूछताछ दिखा रहा हूँ।",
    searching: (q) => `${q || "शिल्प"} उत्पाद खोज रहा हूँ।`,
    startEnquiry: (title) => `${title} के लिए पूछताछ फ़ॉर्म खोल रहा हूँ।`,
    unknown: "क्षमा करें, समझ नहीं आया। 'बाज़ार खोलें' या 'नीली साड़ी खोजें' बोलें।",
    mismatchHint: "अलग भाषा सुनाई दी — कृपया ऊपर से सही भाषा चुनें।",
  },
  "mr-IN": {
    switchDone: "मराठी भाषा निवडली आहे.",
    readingPage: "हे पान वाचून दाखवत आहे...",
    openMarket: "बाजारपेठ उघडत आहे.",
    openSell: "वस्तू जोडण्याचे पान उघडत आहे.",
    openBulkOrders: "तुमचे बल्क ऑर्डर दाखवत आहे.",
    bulkSheet: (qty) => `बल्क ऑर्डर फॉर्म उघडत आहे (संख्या ${qty}).`,
    bulkProduct: (title, qty) => `${title} साठी ${qty} संख्येचा बल्क ऑर्डर उघडत आहे.`,
    bulkChooseMarket: "बल्क ऑर्डरसाठी बाजारपेठेतून वस्तू निवडा.",
    openTrack: "तुमचे ऑर्डर आणि चौकशी दाखवत आहे.",
    searching: (q) => `${q || "हस्तकला"} वस्तू शोधत आहे.`,
    startEnquiry: (title) => `${title} साठी चौकशी फॉर्म उघडत आहे.`,
    unknown: "माफ करा, समजले नाही. 'बाजारपेठ उघडा' किंवा 'निळी साडी शोधा' बोला.",
    mismatchHint: "वेगळी भाषा ऐकू आली — कृपया वरून योग्य भाषा निवडा.",
  },
  "en-IN": {
    switchDone: "Switched to English.",
    readingPage: "Reading this page aloud...",
    openMarket: "Opening marketplace.",
    openSell: "Opening sell screen.",
    openBulkOrders: "Opening your bulk order enquiries.",
    bulkSheet: (qty) => `Opening bulk order sheet for quantity ${qty}.`,
    bulkProduct: (title, qty) => `Opening bulk order for ${qty} of ${title}.`,
    bulkChooseMarket: "Choose a craft in the marketplace to start a bulk order.",
    openTrack: "Opening your enquiries and orders.",
    searching: (q) => `Searching for ${q || "crafts"}.`,
    startEnquiry: (title) => `Starting enquiry for ${title}.`,
    unknown: "Sorry, try saying 'Open marketplace', 'Find indigo saree', or 'Read this page'.",
    mismatchHint: "Detected a different language script — switch language from the top selector if needed.",
  },
};

/**
 * Always-visible bottom floating Voice Dock.
 * Supports live voice typing (interimResults), tap-to-stop toggle, and automatic fallback
 * from Web Speech API -> MediaRecorder /api/speech/stt when blocked (e.g., Brave or offline).
 */
export function VoiceDock() {
  const router = useRouter();
  const pathname = usePathname();
  const { lang, setLang, copy, voiceState, setVoiceState, speak, readCurrentPage } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [lowConfidence, setLowConfidence] = useState(false);
  const [feedback, setFeedback] = useState("");

  const speechRef = useRef<SpeechRecognitionLike | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const finalPartsRef = useRef<string[]>([]);
  const interimTextRef = useRef("");
  const confidenceRef = useRef(0.82);
  const manuallyStoppedRef = useRef(false);
  const fallbackStartedRef = useRef(false);

  const releaseStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const stopActiveCapture = () => {
    manuallyStoppedRef.current = true;
    if (speechRef.current) {
      try {
        speechRef.current.stop();
      } catch {
        // Ignore stop race
      }
      speechRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        // Ignore stop race
      }
    }
  };

  useEffect(() => {
    return () => {
      manuallyStoppedRef.current = true;
      if (speechRef.current) {
        try {
          speechRef.current.abort?.();
        } catch {
          // Ignore unmount race
        }
      }
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore unmount race
        }
      }
      releaseStream();
    };
  }, []);

  const findBestMatchingProduct = async (
    query?: string,
    preferBulk = false
  ): Promise<ProductWithArtisan | null> => {
    try {
      const params = query ? `?q=${encodeURIComponent(query)}` : "";
      const res = await fetch(`/api/products${params}`);
      const data = (await res.json()) as { products?: ProductWithArtisan[] };
      const list = data.products || [];
      if (preferBulk) {
        const bulkMatch = list.find(
          (p) => p.id.includes("bulk") || p.title_en.toLowerCase().includes("bulk")
        );
        if (bulkMatch) return bulkMatch;
      }
      return list[0] || null;
    } catch {
      return null;
    }
  };

  const executeCommand = async (rawText: string) => {
    const parsed = parseVoiceIntent(rawText);
    const replies = ASSISTANT_REPLIES[lang];
    setTranscript(rawText);
    setLowConfidence(false);
    setVoiceState("processing");

    try {
      if (parsed.intent === "SWITCH_LANGUAGE" && parsed.targetLanguage) {
        setLang(parsed.targetLanguage);
        const msg = ASSISTANT_REPLIES[parsed.targetLanguage].switchDone;
        setFeedback(msg);
        await speak(msg, parsed.targetLanguage);
        return;
      }

      if (parsed.intent === "READ_PAGE") {
        setFeedback(replies.readingPage);
        setDrawerOpen(false);
        await readCurrentPage();
        return;
      }

      if (parsed.intent === "BROWSE_MARKETPLACE") {
        const msg = replies.openMarket;
        setFeedback(msg);
        router.push("/marketplace");
        setDrawerOpen(false);
        await speak(msg);
        return;
      }

      if (parsed.intent === "OPEN_SELL") {
        const msg = replies.openSell;
        setFeedback(msg);
        router.push("/sell");
        setDrawerOpen(false);
        await speak(msg);
        return;
      }

      if (parsed.intent === "MY_BULK_ORDERS") {
        const msg = replies.openBulkOrders;
        setFeedback(msg);
        router.push(
          parsed.phone
            ? `/enquiries?tab=bulk&phone=${parsed.phone}`
            : "/enquiries?tab=bulk"
        );
        setDrawerOpen(false);
        await speak(msg);
        return;
      }

      if (parsed.intent === "BULK_ORDER") {
        const qty = parsed.quantity && parsed.quantity >= 10 ? parsed.quantity : 10;
        const onProductPage = pathname.startsWith("/product/");
        if (onProductPage && !parsed.query) {
          const msg = replies.bulkSheet(qty);
          setFeedback(msg);
          router.push(`${pathname}?bulk=1&qty=${qty}`);
          setDrawerOpen(false);
          await speak(msg);
          return;
        }

        if (parsed.query) {
          const match = await findBestMatchingProduct(parsed.query, true);
          if (match) {
            const title = lang === "kn-IN" ? match.title_kn : match.title_en;
            const msg = replies.bulkProduct(title, qty);
            setFeedback(msg);
            router.push(`/product/${match.id}?bulk=1&qty=${qty}`);
            setDrawerOpen(false);
            await speak(msg);
            return;
          }
        }

        const msg = replies.bulkChooseMarket;
        setFeedback(msg);
        router.push("/marketplace");
        setDrawerOpen(false);
        await speak(msg);
        return;
      }

      if (parsed.intent === "TRACK_ORDER") {
        const msg = replies.openTrack;
        setFeedback(msg);
        router.push(parsed.phone ? `/enquiries?phone=${parsed.phone}` : "/enquiries");
        setDrawerOpen(false);
        await speak(msg);
        return;
      }

      if (parsed.intent === "SEARCH_PRODUCT") {
        const q = parsed.query || "";
        const msg = replies.searching(q);
        setFeedback(msg);
        router.push(q ? `/marketplace?q=${encodeURIComponent(q)}` : "/marketplace");
        setDrawerOpen(false);
        await speak(msg);
        return;
      }

      if (parsed.intent === "SHOW_PRODUCT_DETAILS" || parsed.intent === "ORDER_PRODUCT") {
        const match = await findBestMatchingProduct(parsed.query);
        if (match) {
          const title = lang === "kn-IN" ? match.title_kn : match.title_en;
          const desc = lang === "kn-IN" ? match.description_kn : match.description_en;
          const targetUrl =
            parsed.intent === "ORDER_PRODUCT"
              ? `/product/${match.id}?enquire=1`
              : `/product/${match.id}`;
          const msg =
            parsed.intent === "ORDER_PRODUCT"
              ? replies.startEnquiry(title)
              : `${title}. ${desc}`;
          setFeedback(msg);
          router.push(targetUrl);
          setDrawerOpen(false);
          await speak(msg);
          return;
        }
      }

      const mismatchNote = isScriptMismatch(rawText, lang)
        ? ` ${replies.mismatchHint}`
        : "";
      const fallbackMsg = `${replies.unknown}${mismatchNote}`;
      setLowConfidence(true);
      setFeedback(fallbackMsg);
      await speak(replies.unknown);
    } finally {
      setVoiceState("idle");
    }
  };

  const startServerFallback = async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setVoiceState("idle");
      setFeedback(getSpeechErrorMessage("unsupported", lang));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = getSupportedAudioMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const actualMime = recorder.mimeType || mimeType || "audio/webm";
        releaseStream();
        recorderRef.current = null;

        if (chunksRef.current.length === 0) {
          setVoiceState("idle");
          setFeedback(getSpeechErrorMessage("no-speech", lang));
          return;
        }

        setVoiceState("processing");
        try {
          const blob = new Blob(chunksRef.current, { type: actualMime });
          const ext = actualMime.includes("mp4") ? "mp4" : actualMime.includes("ogg") ? "ogg" : "webm";
          const formData = new FormData();
          formData.append("audio", blob, `cmd.${ext}`);
          formData.append("languageCode", lang);

          const res = await fetch("/api/speech/stt", { method: "POST", body: formData });
          const data = (await res.json()) as { text?: string };
          const text = (data.text || "").trim();
          if (text) {
            setTranscript(text);
            await executeCommand(text);
          } else {
            setVoiceState("idle");
            setLowConfidence(true);
            setFeedback(getSpeechErrorMessage("server-stt-empty", lang));
          }
        } catch {
          setVoiceState("idle");
          setFeedback(getSpeechErrorMessage("server-stt-empty", lang));
        }
      };

      recorder.start(250);
      setVoiceState("listening");
    } catch (err) {
      releaseStream();
      setVoiceState("idle");
      const name = err instanceof Error ? err.name : "";
      setFeedback(
        getSpeechErrorMessage(
          name === "NotAllowedError" || name === "PermissionDeniedError" ? "not-allowed" : "audio-capture",
          lang
        )
      );
    }
  };

  const handleMicTap = () => {
    // Toggle off cleanly if already listening
    if (voiceState === "listening") {
      stopActiveCapture();
      return;
    }

    setDrawerOpen(true);
    setLowConfidence(false);
    setFeedback("");
    setTranscript("");

    if (typeof window !== "undefined" && !window.isSecureContext) {
      setFeedback(getSpeechErrorMessage("insecure-origin", lang));
      return;
    }

    finalPartsRef.current = [];
    interimTextRef.current = "";
    confidenceRef.current = 0.82;
    manuallyStoppedRef.current = false;
    fallbackStartedRef.current = false;

    const SpeechCtor = getBrowserSpeechRecognition();
    if (!SpeechCtor) {
      startServerFallback();
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = lang;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;
      speechRef.current = recognition;
      setVoiceState("listening");

      recognition.onresult = (event) => {
        const finals: string[] = [];
        let interim = "";
        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i];
          const alt = result?.[0];
          if (!alt?.transcript) continue;
          if (result.isFinal) {
            finals.push(alt.transcript.trim());
            confidenceRef.current = normalizeSpeechConfidence(alt.confidence);
          } else {
            interim += `${alt.transcript} `;
          }
        }
        finalPartsRef.current = finals;
        interimTextRef.current = interim.trim();
        const combined = [...finals, interimTextRef.current].join(" ").replace(/\s+/g, " ").trim();
        if (combined) setTranscript(combined);
      };

      recognition.onerror = (ev) => {
        const code = ev?.error || "unknown";
        if (code === "aborted" && manuallyStoppedRef.current) return;

        if ((code === "network" || code === "service-not-allowed") && !fallbackStartedRef.current) {
          fallbackStartedRef.current = true;
          speechRef.current = null;
          startServerFallback();
          return;
        }

        speechRef.current = null;
        setVoiceState("idle");
        setFeedback(getSpeechErrorMessage(code, lang));
      };

      recognition.onend = () => {
        if (fallbackStartedRef.current) return;
        speechRef.current = null;
        const combined = [...finalPartsRef.current, interimTextRef.current]
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();

        if (!combined) {
          setVoiceState((prev) => (prev === "listening" ? "idle" : prev));
          return;
        }
        if (confidenceRef.current < 0.5) {
          setLowConfidence(true);
          setTranscript(combined);
          setVoiceState("idle");
          return;
        }
        executeCommand(combined);
      };

      recognition.start();
    } catch {
      speechRef.current = null;
      startServerFallback();
    }
  };

  const handleCloseDrawer = () => {
    stopActiveCapture();
    setVoiceState("idle");
    setDrawerOpen(false);
  };

  return (
    <>
      {/* Expandable voice drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-x-3 bottom-24 z-50 mx-auto max-h-[70vh] max-w-lg overflow-y-auto rounded-3xl border border-[#E5DACA] bg-[#FAF6F0] p-4 shadow-2xl sm:p-5"
          role="dialog"
          aria-label={copy.voice.assistantTitle}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Sparkles className="h-5 w-5 shrink-0 text-[#B85A3A]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#2B1D14]">{copy.voice.assistantTitle}</h2>
              <span className="rounded-full bg-[#1F3A5F]/10 px-2.5 py-0.5 text-xs font-bold text-[#1F3A5F]">
                {getLanguageLabel(lang)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCloseDrawer}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E5DACA] bg-white text-[#2B1D14]"
              aria-label={copy.voice.close}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Live state line */}
          <p className="mt-2 text-sm font-semibold text-[#B85A3A]">
            {voiceState === "listening"
              ? `${copy.voice.listening} (${getLanguageLabel(lang)})`
              : voiceState === "processing"
                ? copy.voice.thinking
                : voiceState === "speaking"
                  ? `${copy.voice.speaking} (${getLanguageLabel(lang)})`
                  : copy.voice.tapToSpeak}
          </p>

          {/* Transcript input — shows live voice typing & allows low-confidence correction */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (transcript.trim()) executeCommand(transcript);
            }}
            className="mt-3 flex items-center gap-2"
          >
            <input
              type="text"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={
                lowConfidence ? copy.voice.lowConfidenceWarn : copy.voice.transcriptLabel
              }
              aria-label={copy.voice.transcriptLabel}
              className={`min-h-12 flex-1 rounded-2xl border bg-white px-4 text-sm text-[#2B1D14] ${
                lowConfidence ? "border-[#C98A1A] ring-2 ring-[#C98A1A]/30" : "border-[#E5DACA]"
              }`}
            />
            <button
              type="submit"
              className="flex min-h-12 min-w-12 items-center justify-center rounded-2xl bg-[#1F3A5F] text-white"
              aria-label={copy.voice.runCommand}
            >
              <Send className="h-5 w-5" />
            </button>
          </form>

          {feedback && (
            <p className="mt-2.5 rounded-2xl bg-white p-3 text-sm text-[#2B1D14] border border-[#E5DACA]">
              {feedback}
            </p>
          )}

          {/* One-tap quick voice command chips */}
          <div className="mt-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#685547]">
              {copy.voice.quickCommands}
            </p>
            <div className="flex flex-wrap gap-2">
              {copy.voice.cmds.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => executeCommand(cmd)}
                  className="min-h-11 rounded-full border border-[#E5DACA] bg-white px-3.5 py-2 text-xs font-semibold text-[#2B1D14] transition hover:border-[#B85A3A] hover:bg-[#F3E7D8] sm:text-sm"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Persistent floating mic dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex items-center justify-center px-3 sm:bottom-4 sm:px-4">
        <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-full border border-[#E5DACA] bg-white/95 px-2.5 py-2 shadow-xl backdrop-blur sm:gap-3 sm:px-3">
          <button
            type="button"
            onClick={readCurrentPage}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E5DACA] bg-[#FAF6F0] text-[#1F3A5F] transition hover:bg-[#1F3A5F] hover:text-white"
            aria-label={copy.home.readPage}
            title={copy.home.readPage}
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleMicTap}
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white shadow-lg transition active:scale-95 sm:h-16 sm:w-16 ${
              voiceState === "listening"
                ? "voice-pulse bg-[#C98A1A] text-[#2B1D14]"
                : voiceState === "speaking"
                  ? "bg-[#2C5E3B]"
                  : "bg-[#B85A3A] hover:bg-[#974327]"
            }`}
            aria-label={voiceState === "listening" ? copy.voice.listening : copy.voice.tapToSpeak}
          >
            {voiceState === "processing" ? (
              <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
            ) : voiceState === "listening" ? (
              <Square className="h-6 w-6 fill-current" aria-hidden="true" />
            ) : (
              <Mic className="h-7 w-7" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className="flex min-h-12 min-w-12 max-w-[170px] items-center justify-center gap-1.5 rounded-full border border-[#E5DACA] bg-[#FAF6F0] px-3 text-xs font-bold text-[#2B1D14] transition hover:border-[#B85A3A] sm:max-w-none sm:text-sm"
            aria-label={copy.voice.assistantTitle}
          >
            <span className="shrink-0 rounded-full bg-[#1F3A5F]/10 px-2 py-0.5 text-[11px] font-bold text-[#1F3A5F]">
              {getLanguageLabel(lang)}
            </span>
            <span className="truncate">
              {voiceState === "listening"
                ? copy.voice.listening
                : voiceState === "processing"
                  ? copy.voice.thinking
                  : voiceState === "speaking"
                    ? copy.voice.speaking
                    : copy.voice.quickCommands}
            </span>
          </button>
        </div>
      </div>
    </>
  );
}
