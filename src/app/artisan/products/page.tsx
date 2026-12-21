"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mic } from "lucide-react";
import { ArtisanPortalLayout } from "@/components/ArtisanPortalNav";
import type { Product } from "@/lib/types";

export default function ArtisanProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []));
  }, []);

  return (
    <ArtisanPortalLayout
      title="My Products"
      subtitle="Published listings from your artisan studio."
      actions={
        <Link href="/artisan/products/add" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#B85A3A] px-5 text-sm font-bold text-white">
          <Mic className="h-4 w-4" /> Add New Product
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {products.map((p) => (
          <Link
            key={p.id}
            href={`/product/${p.id}`}
            className="flex items-center gap-4 rounded-3xl border border-[#E5DACA] bg-white p-4 shadow-sm hover:border-[#2C5E3B]"
          >
            <img
              src={p.images?.[0] || "/images/products/indigo-saree.jpg"}
              alt={p.title_en}
              loading="lazy"
              className="h-20 w-20 shrink-0 rounded-2xl object-cover border border-[#E5DACA]"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-[#2B1D14]">{p.title_en}</p>
              <p className="truncate text-xs text-[#685547]">{p.title_kn}</p>
              <p className="mt-1 text-sm font-extrabold text-[#1F3A5F]">
                ₹{Number(p.artisan_final_price ?? p.price_min).toLocaleString("en-IN")}
              </p>
              <span className="mt-1 inline-block rounded-full bg-[#2C5E3B]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#2C5E3B]">
                {p.status}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </ArtisanPortalLayout>
  );
}
