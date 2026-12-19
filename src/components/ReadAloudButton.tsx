"use client";

import { Volume2 } from "lucide-react";
import { useApp } from "@/context/AppContext";

interface ReadAloudButtonProps {
  text: string;
  label?: string;
  className?: string;
}

export function ReadAloudButton({ text, label, className = "" }: ReadAloudButtonProps) {
  const { speak, voiceState, copy } = useApp();

  return (
    <button
      type="button"
      onClick={() => speak(text)}
      disabled={voiceState === "speaking"}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[#B85A3A] bg-white px-4 py-2 text-sm font-bold text-[#B85A3A] transition hover:bg-[#B85A3A] hover:text-white disabled:opacity-60 ${className}`}
      aria-label={label || copy.home.readPage}
    >
      <Volume2 className="h-5 w-5" aria-hidden="true" />
      <span>{label || copy.home.readPage}</span>
    </button>
  );
}
