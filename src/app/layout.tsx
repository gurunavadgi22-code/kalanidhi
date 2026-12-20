import type { Metadata, Viewport } from "next";
import { Fraunces, Noto_Sans_Kannada, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { VoiceDock } from "@/components/VoiceDock";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const notoKannada = Noto_Sans_Kannada({
  subsets: ["kannada"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-kannada",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kalaasetu — Voice-First Artisan Marketplace (Belagavi)",
  description:
    "100% voice-first, AI-powered marketplace helping Belagavi artisans sell directly in Kannada, English, Hindi, and Marathi.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#B85A3A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="kn-IN"
      className={`${fraunces.variable} ${plusJakarta.variable} ${notoKannada.variable}`}
    >
      <body className="flex min-h-screen flex-col overflow-x-hidden bg-[#FAF6F0] text-[#2B1D14]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-[#1F3A5F] focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white"
        >
          Skip to main content
        </a>
        <AppProvider>
          <Header />
          <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-8 pt-6">
            {children}
          </main>
          <Footer />
          <VoiceDock />
        </AppProvider>
      </body>
    </html>
  );
}
