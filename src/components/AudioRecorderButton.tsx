"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, Mic, Square } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  getBrowserSpeechRecognition,
  getSpeechErrorMessage,
  getSupportedAudioMimeType,
  isScriptMismatch,
  normalizeSpeechConfidence,
  type SpeechRecognitionLike,
} from "@/lib/voice/browser-speech";
import { getLanguageLabel } from "@/lib/i18n/translations";
import type { LanguageCode } from "@/lib/types";

const SPEAK_NOW_HINT: Record<LanguageCode, string> = {
  "kn-IN": "ಮಾತನಾಡಿ... ನಿಲ್ಲಿಸಲು ಬಟನ್ ಒತ್ತಿ.",
  "hi-IN": "बोलें... रोकने के लिए फिर से दबाएं।",
  "mr-IN": "बोला... थांबण्यासाठी पुन्हा दाबा.",
  "en-IN": "Speak now... tap again to stop.",
};

const MISMATCH_HINT: Record<LanguageCode, string> = {
  "kn-IN": "ಬೇರೆ ಭಾಷೆ ಕೇಳಿಸಿತು — ಮೇಲಿನಿಂದ ಸರಿಯಾದ ಭಾಷೆ ಆಯ್ಕೆ ಮಾಡಿ.",
  "hi-IN": "अलग भाषा सुनाई दी — कृपया ऊपर से सही भाषा चुनें।",
  "mr-IN": "वेगळी भाषा ऐकू आली — कृपया वरून योग्य भाषा निवडा.",
  "en-IN": "Spoken language seems different — switch language from the header if needed.",
};

interface AudioRecorderButtonProps {
  onTranscript: (result: {
    text: string;
    confidence: number;
    provider: string;
    fallbackTriggered?: boolean;
  }) => void;
  onInterimTranscript?: (text: string) => void;
  labelIdle?: string;
  labelListening?: string;
  className?: string;
}

/**
 * Unified voice typing button.
 * Strategy (avoids dual microphone contention on Windows/Android):
 * 1) Uses browser Web Speech API (`continuous: true`, `interimResults: true`) with live preview.
 * 2) Automatically switches to MediaRecorder -> /api/speech/stt (Sarvam Saarika -> Whisper-Kannada)
 *    ONLY if Web Speech is unavailable or fails with `network` / `service-not-allowed`.
 */
export function AudioRecorderButton({
  onTranscript,
  onInterimTranscript,
  labelIdle,
  labelListening,
  className = "",
}: AudioRecorderButtonProps) {
  const { lang, copy, setVoiceState } = useApp();
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [liveText, setLiveText] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const modeRef = useRef<"speech" | "recorder" | null>(null);
  const speechRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const finalPartsRef = useRef<string[]>([]);
  const interimTextRef = useRef("");
  const confidenceRef = useRef(0.82);
  const manuallyStoppedRef = useRef(false);
  const committedRef = useRef(false);
  const fallbackStartedRef = useRef(false);

  const releaseStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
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
        speechRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore unmount race
        }
      }
      releaseStream();
    };
  }, []);

  const commitSpeechTranscript = () => {
    if (committedRef.current) return;
    committedRef.current = true;
    const combined = [...finalPartsRef.current, interimTextRef.current]
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    setRecording(false);
    setProcessing(false);
    setVoiceState("idle");
    modeRef.current = null;

    if (combined) {
      setLiveText(combined);
      setErrorMsg(isScriptMismatch(combined, lang) ? MISMATCH_HINT[lang] : "");
      onTranscript({
        text: combined,
        confidence: confidenceRef.current,
        provider: "browser-speech",
      });
    } else {
      setErrorMsg(getSpeechErrorMessage("no-speech", lang));
      onTranscript({
        text: "",
        confidence: 0,
        provider: "browser-speech",
        fallbackTriggered: true,
      });
    }
  };

  const startServerRecorder = async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setRecording(false);
      setProcessing(false);
      setVoiceState("idle");
      setErrorMsg(getSpeechErrorMessage("unsupported", lang));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      modeRef.current = "recorder";

      const mimeType = getSupportedAudioMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const actualMime = recorder.mimeType || mimeType || "audio/webm";
        releaseStream();
        mediaRecorderRef.current = null;
        modeRef.current = null;
        setRecording(false);

        if (chunksRef.current.length === 0) {
          setProcessing(false);
          setVoiceState("idle");
          setErrorMsg(getSpeechErrorMessage("no-speech", lang));
          return;
        }

        setProcessing(true);
        setVoiceState("processing");

        try {
          const blob = new Blob(chunksRef.current, { type: actualMime });
          const ext = actualMime.includes("mp4") ? "mp4" : actualMime.includes("ogg") ? "ogg" : "webm";
          const formData = new FormData();
          formData.append("audio", blob, `voice.${ext}`);
          formData.append("languageCode", lang);

          const res = await fetch("/api/speech/stt", { method: "POST", body: formData });
          const data = (await res.json()) as {
            text?: string;
            confidence?: number;
            provider?: string;
            fallbackTriggered?: boolean;
            reason?: string;
          };

          const text = (data.text || "").trim();
          if (text) {
            setLiveText(text);
            setErrorMsg(isScriptMismatch(text, lang) ? MISMATCH_HINT[lang] : "");
            onTranscript({
              text,
              confidence: data.confidence ?? 0.85,
              provider: data.provider || "sarvam",
              fallbackTriggered: data.fallbackTriggered,
            });
          } else {
            setErrorMsg(getSpeechErrorMessage("server-stt-empty", lang));
            onTranscript({
              text: "",
              confidence: 0,
              provider: data.provider || "demo-fallback",
              fallbackTriggered: true,
            });
          }
        } catch {
          setErrorMsg(getSpeechErrorMessage("server-stt-empty", lang));
          onTranscript({
            text: "",
            confidence: 0,
            provider: "stt-error",
            fallbackTriggered: true,
          });
        } finally {
          setProcessing(false);
          setVoiceState("idle");
        }
      };

      recorder.start(250);
      setRecording(true);
      setVoiceState("listening");
    } catch (err) {
      releaseStream();
      setRecording(false);
      setProcessing(false);
      setVoiceState("idle");
      const name = err instanceof Error ? err.name : "";
      setErrorMsg(
        getSpeechErrorMessage(
          name === "NotAllowedError" || name === "PermissionDeniedError" ? "not-allowed" : "audio-capture",
          lang
        )
      );
    }
  };

  const stopRecording = () => {
    manuallyStoppedRef.current = true;

    if (modeRef.current === "speech" && speechRef.current) {
      try {
        speechRef.current.stop();
      } catch {
        commitSpeechTranscript();
      }
      // Safety flush in case browser skips firing onend after stop()
      window.setTimeout(() => {
        if (!committedRef.current) commitSpeechTranscript();
      }, 650);
      return;
    }

    if (modeRef.current === "recorder" && mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      return;
    }

    setRecording(false);
    setProcessing(false);
    setVoiceState("idle");
  };

  const startRecording = async () => {
    setErrorMsg("");
    setLiveText("");

    if (typeof window !== "undefined" && !window.isSecureContext) {
      setErrorMsg(getSpeechErrorMessage("insecure-origin", lang));
      return;
    }

    finalPartsRef.current = [];
    interimTextRef.current = "";
    confidenceRef.current = 0.82;
    manuallyStoppedRef.current = false;
    committedRef.current = false;
    fallbackStartedRef.current = false;

    const SpeechCtor = getBrowserSpeechRecognition();
    if (!SpeechCtor) {
      await startServerRecorder();
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = lang;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = true;
      speechRef.current = recognition;
      modeRef.current = "speech";
      setRecording(true);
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
        setLiveText(combined);
        if (onInterimTranscript && combined) {
          onInterimTranscript(combined);
        }
      };

      recognition.onerror = (ev) => {
        const code = ev?.error || "unknown";
        if (code === "aborted" && manuallyStoppedRef.current) return;

        // If browser blocks Google Web Speech (common in Brave), switch cleanly to server MediaRecorder STT
        if ((code === "network" || code === "service-not-allowed") && !fallbackStartedRef.current) {
          const hasText = finalPartsRef.current.length > 0 || interimTextRef.current.length > 0;
          if (!hasText) {
            fallbackStartedRef.current = true;
            committedRef.current = true;
            speechRef.current = null;
            modeRef.current = null;
            startServerRecorder();
            return;
          }
        }

        setErrorMsg(getSpeechErrorMessage(code, lang));
        if (code === "not-allowed" || code === "audio-capture") {
          committedRef.current = true;
          speechRef.current = null;
          modeRef.current = null;
          setRecording(false);
          setProcessing(false);
          setVoiceState("idle");
        }
      };

      recognition.onend = () => {
        if (fallbackStartedRef.current) return;
        speechRef.current = null;
        if (!committedRef.current) {
          commitSpeechTranscript();
        }
      };

      recognition.start();
    } catch {
      speechRef.current = null;
      modeRef.current = null;
      await startServerRecorder();
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={recording ? stopRecording : startRecording}
        disabled={processing}
        className={`inline-flex min-h-14 items-center justify-center gap-3 rounded-full px-6 py-3 text-base font-bold shadow-md transition ${
          recording
            ? "voice-pulse bg-[#C98A1A] text-[#2B1D14]"
            : "bg-[#B85A3A] text-white hover:bg-[#974327]"
        } disabled:opacity-60 ${className}`}
        aria-label={recording ? labelListening || copy.voice.listening : labelIdle || copy.voice.tapToSpeak}
      >
        {processing ? (
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        ) : recording ? (
          <Square className="h-5 w-5 fill-current" aria-hidden="true" />
        ) : (
          <Mic className="h-6 w-6" aria-hidden="true" />
        )}
        <span>
          {processing
            ? copy.voice.thinking
            : recording
              ? labelListening || copy.voice.listening
              : labelIdle || copy.voice.tapToSpeak}
        </span>
      </button>

      {recording && (
        <p className="max-w-sm rounded-xl border border-[#C98A1A]/40 bg-[#FFF8EB] px-3 py-1.5 text-xs font-medium text-[#2B1D14]">
          {liveText || `${SPEAK_NOW_HINT[lang]} (${getLanguageLabel(lang)})`}
        </p>
      )}

      {errorMsg && !recording && (
        <p className="flex max-w-sm items-start gap-1.5 rounded-xl border border-[#B85A3A]/30 bg-[#FFF5F0] px-3 py-1.5 text-xs font-semibold text-[#974327]">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </p>
      )}
    </div>
  );
}
