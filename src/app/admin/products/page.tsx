"use client";

import { useEffect, useState } from "react";
import { AdminPortalLayout } from "@/components/AdminPortalNav";
import type { Product } from "@/lib/types";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => {
    fetch("/api/products").then((r) => r.json()).then((d) => setProducts(d.products || []));
  }, []);

  return (
    <AdminPortalLayout title="Product Moderation" subtitle="All published crafts across Kalaasetu.">
      <div className="overflow-x-auto rounded-3xl border border-[#E5DACA] bg-white shadow-sm">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE5D8]">
            {products.map((p) => (
              <tr key={p.id} className="even:bg-[#FAF6F0]/40">
                <td className="px-4 py-3 font-semibold">{p.title_en}</td>
                <td className="px-4 py-3 text-xs">{p.category}</td>
                <td className="px-4 py-3 font-bold">₹{Number(p.artisan_final_price ?? p.price_min).toLocaleString("en-IN")}</td>
                <td className="px-4 py-3 capitalize font-bold text-[#2C5E3B]">{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminPortalLayout>
  );
}
