import type { Metadata, Viewport } from "next";
import { Fraunces, Noto_Sans_Kannada, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Header } from "@/components/Header";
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
  title: "Kalanidhi — Voice-First Artisan Marketplace (Belagavi)",
  description:
    "100% voice-first, AI-powered marketplace helping Belagavi artisans sell directly in Kannada and English.",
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
      <body className="min-h-screen overflow-x-hidden bg-[#FAF6F0] text-[#2B1D14]">
        <AppProvider>
          <Header />
          <main className="mx-auto max-w-6xl px-4 pb-32 pt-6">{children}</main>
          <VoiceDock />
        </AppProvider>
      </body>
    </html>
  );
}
