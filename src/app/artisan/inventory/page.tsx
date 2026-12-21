"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { ArtisanPortalLayout } from "@/components/ArtisanPortalNav";
import type { InventoryRecord } from "@/lib/types-v2";
import type { Product } from "@/lib/types";

export default function ArtisanInventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [invMap, setInvMap] = useState<Record<string, InventoryRecord>>({});
  const [msg, setMsg] = useState("");

  const load = async () => {
    const [pRes, iRes] = await Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/v2/inventory").then((r) => r.json()),
    ]);
    setProducts(pRes.products || []);
    const map: Record<string, InventoryRecord> = {};
    for (const row of (iRes.inventory || []) as InventoryRecord[]) map[row.product_id] = row;
    setInvMap(map);
  };

  useEffect(() => {
    void load();
  }, []);

  const updateStock = async (productId: string, stock: number) => {
    setMsg("");
    const safe = Math.max(0, Math.round(stock));
    const res = await fetch("/api/v2/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId, available_stock: safe }),
    });
    if (!res.ok) {
      setMsg("Artisan or admin login required to update stock.");
      return;
    }
    const d = (await res.json()) as { inventory: InventoryRecord };
    setInvMap((prev) => ({ ...prev, [productId]: d.inventory }));
    setMsg("Stock updated.");
  };

  return (
    <ArtisanPortalLayout title="Inventory Management" subtitle="Available stock can never go below zero.">
      {msg && <p className="rounded-xl bg-[#EEF6F0] p-3 text-sm font-semibold text-[#2C5E3B]">{msg}</p>}
      <div className="overflow-x-auto rounded-3xl border border-[#E5DACA] bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-[#E5DACA] bg-[#FAF6F0] text-xs font-bold uppercase text-[#685547]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Available</th>
              <th className="px-4 py-3">Reserved</th>
              <th className="px-4 py-3">Sold</th>
              <th className="px-4 py-3">Update Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE5D8]">
            {products.map((p) => {
              const inv = invMap[p.id];
              const avail = inv?.available_stock ?? 20;
              const low = avail <= (inv?.low_stock_threshold ?? 5);
              return (
                <tr key={p.id} className="even:bg-[#FAF6F0]/40">
                  <td className="px-4 py-3 font-semibold text-[#2B1D14]">
                    {p.title_en}
                    {low && (
                      <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                        <AlertTriangle className="h-3 w-3" /> Low
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-bold">{avail}</td>
                  <td className="px-4 py-3">{inv?.reserved_stock ?? 0}</td>
                  <td className="px-4 py-3">{inv?.sold_quantity ?? 0}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => void updateStock(p.id, avail - 1)} className="h-9 w-9 rounded-lg border border-[#E5DACA] bg-[#FAF6F0] font-bold">-</button>
                      <button type="button" onClick={() => void updateStock(p.id, avail + 5)} className="h-9 rounded-lg bg-[#2C5E3B] px-3 text-xs font-bold text-white">+5</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </ArtisanPortalLayout>
  );
}
