"use client";

import { BookOpen, Camera, IndianRupee, Package, ShieldCheck, Truck, Users, Volume2 } from "lucide-react";
import { useApp } from "@/context/AppContext";

const LESSONS = [
  {
    icon: Users,
    title: "1. How to sell online",
    kn: "ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಮಾರಾಟ ಮಾಡುವುದು ಹೇಗೆ",
    body: "Create an artisan account, keep clear craft photos ready, and respond politely to buyer orders and bulk quote requests.",
  },
  {
    icon: Camera,
    title: "2. How to photograph products",
    kn: "ಉತ್ಪನ್ನದ ಫೋಟೋ ತೆಗೆಯುವುದು ಹೇಗೆ",
    body: "Use natural daylight near a window, place your craft on a plain neutral cloth, and take front, close-up, and size photos.",
  },
  {
    icon: BookOpen,
    title: "3. How to create product listings",
    kn: "ಉತ್ಪನ್ನ ಪಟ್ಟಿ ರಚಿಸುವುದು ಹೇಗೆ",
    body: "Use Easy Mode: upload a photo, speak in Kannada/Hindi/Marathi/English about the material and hours spent, then confirm AI suggestions.",
  },
  {
    icon: IndianRupee,
    title: "4. How to calculate fair prices",
    kn: "ನ್ಯಾಯ ಬೆಲೆ ಲೆಕ್ಕ ಹಾಕುವುದು ಹೇಗೆ",
    body: "Always add Raw Material + (Labour Hours × Fair Hourly Wage) + Packaging + Transport + Sustainable Margin.",
  },
  {
    icon: Package,
    title: "5. How to package fragile crafts",
    kn: "ಸುರಕ್ಷಿತ ಪ್ಯಾಕಿಂಗ್ ಮಾಡುವುದು ಹೇಗೆ",
    body: "Wrap terracotta/pottery in recycled paper and corrugated cardboard with double cushioning so items arrive safely.",
  },
  {
    icon: Truck,
    title: "6. How to manage orders & delivery",
    kn: "ಆರ್ಡರ್ ಮತ್ತು ಡೆಲಿವರಿ ನಿರ್ವಹಣೆ",
    body: "Accept orders promptly, update status (Preparing → Ready → Shipped → Delivered), and record real tracking numbers.",
  },
  {
    icon: ShieldCheck,
    title: "7. How payments & COD work",
    kn: "ಪಾವತಿ ಮತ್ತು COD ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
    body: "COD orders stay PENDING until cash is physically collected. Never share OTPs or bank PINs with anyone.",
  },
  {
    icon: Users,
    title: "8. Handling bulk orders & quotations",
    kn: "ಬಲ್ಕ್ ಆರ್ಡರ್ ಮತ್ತು ಕೋಟೇಷನ್",
    body: "Check your raw material stock before quoting bulk quantities (10+). Set honest production days and delivery charges.",
  },
  {
    icon: BookOpen,
    title: "9. Growing a small rural business",
    kn: "ಸಣ್ಣ ವ್ಯವಹಾರ ಬೆಳೆಸುವುದು",
    body: "Track monthly sales inside Artisan Earnings, keep a notebook of repeat buyers, and share your Kalaasetu QR profile.",
  },
];

export default function LearnCenterPage() {
  const { lang, speak } = useApp();
  const isKn = lang === "kn-IN";

  return (
    <div className="space-y-6">
      <header className="rounded-3xl border border-[#E5DACA] bg-[#2C5E3B] p-6 text-white shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase text-[#F6DFA2]">
          <BookOpen className="h-3.5 w-3.5" /> AI Business Education
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
          Kalaasetu Learning Center
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#E9F2EC] sm:text-base">
          Short, simple, voice-assisted lessons helping rural artisans price fairly, photograph well, pack safely, and grow online.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {LESSONS.map((lesson) => {
          const Icon = lesson.icon;
          return (
            <article
              key={lesson.title}
              className="flex flex-col gap-3 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FAF6F0] text-[#B85A3A] border border-[#E5DACA]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-lg font-bold text-[#2B1D14]">
                {isKn ? lesson.kn : lesson.title}
              </h2>
              <p className="flex-1 text-sm leading-relaxed text-[#685547]">{lesson.body}</p>
              <button
                type="button"
                onClick={() => void speak(isKn ? `${lesson.kn}. ${lesson.body}` : `${lesson.title}. ${lesson.body}`)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#B85A3A] bg-white px-4 text-xs font-bold text-[#B85A3A] hover:bg-[#B85A3A] hover:text-white"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                {isKn ? "ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ" : "Listen to Lesson"}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
