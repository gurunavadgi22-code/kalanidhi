"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Award, Clock, MapPin, MessageCircle, Share2, ShieldCheck, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CraftCard } from "@/components/CraftCard";
import { ReadAloudButton } from "@/components/ReadAloudButton";
import { buildWhatsAppLink } from "@/lib/utils/whatsapp";
import type { Artisan, Product } from "@/lib/types";

export default function ArtisanProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { lang, copy } = useApp();

  const [artisan, setArtisan] = useState<Artisan | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/artisans/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.artisan) {
          setArtisan(d.artisan);
          setProducts(d.products || []);
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-3xl bg-[#EAE0D2]" />;
  }

  if (!artisan) {
    return (
      <div className="rounded-3xl border border-[#E5DACA] bg-white p-10 text-center">
        <p className="text-lg font-bold text-[#2B1D14]">Artisan not found.</p>
        <Link href="/marketplace" className="mt-4 inline-block font-bold text-[#B85A3A] underline">
          {copy.product.backToMarket}
        </Link>
      </div>
    );
  }

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = `${artisan.name} — ${artisan.craft} (${artisan.place}) on Kalaasetu`;

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: artisan.name, text: shareText, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const bioSpeech =
    lang === "kn-IN"
      ? `${artisan.name}, ${artisan.place}. ಕಲೆ: ${artisan.craft}. ${artisan.experience} ವರ್ಷಗಳ ಅನುಭವ. ಕೌಶಲ್ಯಗಳು: ${artisan.skills}.`
      : `${artisan.name} from ${artisan.place}. Craft: ${artisan.craft} with ${artisan.experience} years of experience. Skills: ${artisan.skills}.`;

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-[#E5DACA] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <img
            src={artisan.profile_photo_url}
            alt={artisan.name}
            loading="lazy"
            className="h-28 w-28 shrink-0 rounded-full border-4 border-[#F1E9DD] object-cover shadow"
          />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
                {artisan.name}
              </h1>
              {artisan.verification_status === "approved" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#2C5E3B]/15 px-3 py-1 text-xs font-bold text-[#2C5E3B]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {lang === "kn-IN" ? "ಪರಿಶೀಲಿತ ಕಲಾವಿದ" : "Verified Artisan"}
                </span>
              ) : artisan.verification_status === "rejected" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                  {lang === "kn-IN" ? "ಪರಿಶೀಲನೆ ತಿರಸ್ಕೃತ" : "Verification rejected"}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  {lang === "kn-IN" ? "ಪರಿಶೀಲನೆ ಬಾಕಿ" : "Pending verification"}
                </span>
              )}
            </div>
            <p className="text-lg font-bold text-[#B85A3A]">{artisan.craft}</p>
            <div className="flex flex-wrap gap-3 text-sm text-[#685547]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#B85A3A]" aria-hidden="true" />
                {artisan.place}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4 shrink-0 text-[#2C5E3B]" aria-hidden="true" />
                {artisan.experience} {copy.artisan.experience}
              </span>
            </div>
            <p className="flex items-start gap-1.5 text-base leading-relaxed text-[#2B1D14]">
              <Sparkles className="mt-1 h-4 w-4 shrink-0 text-[#C98A1A]" aria-hidden="true" />
              <span className="min-w-0 break-words">
                <strong>{copy.artisan.skills}:</strong> {artisan.skills}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <ReadAloudButton label={copy.artisan.listenBio} text={bioSpeech} />
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[#1F3A5F] bg-white px-5 text-sm font-bold text-[#1F3A5F]"
          >
            <Share2 className="h-4 w-4" />
            {copied ? copy.artisan.copied : copy.artisan.shareProfile}
          </button>
          <a
            href={buildWhatsAppLink(artisan.phone, `Hello ${artisan.name}, I saw your craft profile on Kalaasetu.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-bold text-[#0F2A1A]"
          >
            <MessageCircle className="h-4 w-4" />
            {copy.artisan.whatsappShare}
          </a>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#2B1D14] sm:text-3xl">
          {copy.artisan.productsTitle}
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <CraftCard key={product.id} product={{ ...product, artisan }} />
          ))}
        </div>
      </section>
    </div>
  );
}
