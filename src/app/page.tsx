"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Camera, CheckCircle2, Mic, Store, Volume2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CraftCard } from "@/components/CraftCard";
import { ReadAloudButton } from "@/components/ReadAloudButton";
import type { Artisan, Category, ProductWithArtisan } from "@/lib/types";

export default function HomePage() {
  const { lang, copy, readCurrentPage } = useApp();
  const [products, setProducts] = useState<ProductWithArtisan[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [artisans, setArtisans] = useState<Artisan[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/artisans").then((r) => r.json()),
    ])
      .then(([pData, cData, aData]) => {
        setProducts((pData.products || []).slice(0, 4));
        setCategories(cData.categories || []);
        setArtisans(aData.artisans || []);
      })
      .catch(() => {
        // Keep page functional even during transient network issues
      });
  }, []);

  return (
    <div className="space-y-10">
      {/* Hero section */}
      <section className="bg-loom-pattern overflow-hidden rounded-[2rem] border border-[#E5DACA] p-6 shadow-sm sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
          <div className="space-y-5 md:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#B85A3A]/30 bg-white/80 px-4 py-1.5 text-xs font-bold text-[#B85A3A]">
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.hero.badge}
            </span>

            <h1 className="font-display text-3xl font-bold leading-tight text-[#2B1D14] sm:text-5xl">
              {copy.tagline}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#685547] sm:text-lg">
              {copy.subTagline}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/sell"
                className="inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full bg-[#B85A3A] px-7 py-3 text-base font-bold text-white shadow-md transition hover:bg-[#974327] sm:w-auto"
              >
                <Mic className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{copy.hero.speakCta}</span>
              </Link>

              <Link
                href="/marketplace"
                className="inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full border-2 border-[#1F3A5F] bg-white px-7 py-3 text-base font-bold text-[#1F3A5F] transition hover:bg-[#1F3A5F] hover:text-white sm:w-auto"
              >
                <Store className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{copy.hero.browseCta}</span>
              </Link>

              <ReadAloudButton
                text={`${copy.tagline} ${copy.subTagline} ${copy.hero.listenHint}`}
                label={copy.home.readPage}
                className="w-full sm:w-auto"
              />
            </div>

            <p className="flex items-center gap-2 text-sm font-medium text-[#685547]">
              <Volume2 className="h-4 w-4 text-[#C98A1A]" aria-hidden="true" />
              <span>{copy.hero.listenHint}</span>
            </p>
          </div>

          {/* Photo preview collage */}
          <div className="grid grid-cols-2 gap-3 md:col-span-5">
            <img
              src="/images/crafts/indigo-saree.svg"
              alt="Indigo Shahapur Handloom Saree"
              className="aspect-[4/5] w-full rounded-3xl border border-[#E5DACA] object-cover shadow-md"
            />
            <img
              src="/images/crafts/terracotta-matka.svg"
              alt="Khanapur Terracotta Cooling Matka"
              className="mt-6 aspect-[4/5] w-full rounded-3xl border border-[#E5DACA] object-cover shadow-md"
            />
          </div>
        </div>
      </section>

      {/* 3 Simple Steps */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#2B1D14] sm:text-3xl">
          {copy.steps.heading}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { icon: Camera, title: copy.steps.s1Title, desc: copy.steps.s1Desc, color: "bg-[#1F3A5F]" },
            { icon: Mic, title: copy.steps.s2Title, desc: copy.steps.s2Desc, color: "bg-[#B85A3A]" },
            { icon: CheckCircle2, title: copy.steps.s3Title, desc: copy.steps.s3Desc, color: "bg-[#2C5E3B]" },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="flex flex-col gap-3 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm"
              >
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white ${step.color}`}>
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-bold text-[#2B1D14]">{step.title}</h3>
                <p className="text-base leading-relaxed text-[#685547]">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Craft Category Chips */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-[#2B1D14] sm:text-3xl">
            {copy.home.categoriesTitle}
          </h2>
          <button
            type="button"
            onClick={readCurrentPage}
            className="inline-flex min-h-11 items-center text-sm font-bold text-[#B85A3A] underline-offset-4 hover:underline"
          >
            {copy.home.readPage}
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/marketplace?category=${encodeURIComponent(cat.id)}`}
              className="flex min-h-20 min-w-0 items-center justify-between gap-2 rounded-2xl border border-[#E5DACA] bg-white p-4 font-bold text-[#2B1D14] shadow-sm transition hover:border-[#B85A3A] hover:bg-[#F5ECE0]"
            >
              <span className="min-w-0 break-words text-base">
                {lang === "kn-IN" ? cat.name_kn : cat.name_en}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#B85A3A]" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Crafts */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-[#2B1D14] sm:text-3xl">
            {copy.home.featuredTitle}
          </h2>
          <Link
            href="/marketplace"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[#1F3A5F] hover:underline"
          >
            {copy.home.seeAll}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <CraftCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Featured Belagavi Artisans */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#2B1D14] sm:text-3xl">
          {copy.home.artisansTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {artisans.slice(0, 2).map((artisan) => (
            <Link
              key={artisan.id}
              href={`/artisan/${artisan.id}`}
              className="flex min-w-0 items-center gap-4 rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm transition hover:border-[#B85A3A]"
            >
              <img
                src={artisan.profile_photo_url}
                alt={artisan.name}
                loading="lazy"
                className="h-20 w-20 shrink-0 rounded-full border-2 border-[#E5DACA] object-cover"
              />
              <div className="min-w-0 flex-1">
                <h3 className="break-words text-lg font-bold text-[#2B1D14]">{artisan.name}</h3>
                <p className="truncate text-sm font-semibold text-[#B85A3A]">{artisan.craft}</p>
                <p className="text-sm text-[#685547]">
                  {artisan.place} · {artisan.experience} {copy.artisan.experience}
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#685547]" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
