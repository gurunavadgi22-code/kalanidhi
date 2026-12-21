import Link from "next/link";
import { ShieldCheck, Sparkles, Store, Users } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="rounded-[2rem] border border-[#E5DACA] bg-[#FAF6F0] p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B85A3A]/10 px-3 py-1 text-xs font-bold text-[#B85A3A]">
          <Sparkles className="h-3.5 w-3.5" /> About Kalaasetu
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-[#2B1D14] sm:text-5xl">
          From Every Village to Every Home.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#685547] sm:text-lg">
          Kalaasetu — &ldquo;AI-Driven Market Linkage and Smart Cataloguing for Marginalized Artisans&rdquo; — helps village weavers, potters, bamboo craftspeople, and embroiderers sell directly online using their own language and voice.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { icon: Users, title: "Voice-First Access", desc: "Built for artisans who speak Kannada, Hindi, Marathi, or English with zero typing barriers." },
          { icon: ShieldCheck, title: "Fair, Transparent Pricing", desc: "Material, labour hours, and margins are shown honestly so artisans earn what they deserve." },
          { icon: Store, title: "Real Market Linkage", desc: "Direct retail orders, official bulk quotations, COD tracking, and shareable artisan profiles." },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-3xl border border-[#E5DACA] bg-white p-6 shadow-sm space-y-2">
              <Icon className="h-7 w-7 text-[#2C5E3B]" />
              <h2 className="text-lg font-bold text-[#2B1D14]">{item.title}</h2>
              <p className="text-sm text-[#685547]">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/marketplace" className="inline-flex min-h-12 items-center rounded-full bg-[#B85A3A] px-6 text-sm font-bold text-white">
          Explore Marketplace
        </Link>
        <Link href="/artisan/register" className="inline-flex min-h-12 items-center rounded-full border-2 border-[#2C5E3B] px-6 text-sm font-bold text-[#2C5E3B]">
          Become an Artisan
        </Link>
      </div>
    </div>
  );
}
