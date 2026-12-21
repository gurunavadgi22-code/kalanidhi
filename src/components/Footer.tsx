"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { APP_NAME } from "@/lib/i18n/translations";

export function Footer() {
  const { copy } = useApp();

  return (
    <footer className="border-t border-[#E5DACA] bg-[#241812] pb-24 pt-12 text-[#F5EDE2]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 md:grid-cols-12">
        <div className="space-y-3 md:col-span-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B85A3A] text-lg font-bold text-white">
              ಕ
            </span>
            <span className="font-display text-2xl font-bold text-white">{copy.appName}</span>
          </Link>
          <p className="text-sm leading-relaxed text-[#D8CBB8]">
            Where Indian craftsmanship meets the world. Connecting rural artisans directly with conscious homes and wholesale buyers.
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6DFA2]">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{APP_NAME} · ಕನ್ನಡ · English · हिंदी · मराठी</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-sm md:col-span-8 md:grid-cols-4">
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F6DFA2]">Explore</h3>
            <ul className="space-y-2 text-[#E5DACA]">
              <li><Link href="/about" className="hover:text-white">About Kalaasetu</Link></li>
              <li><Link href="/marketplace" className="hover:text-white">Marketplace</Link></li>
              <li><Link href="/artisans" className="hover:text-white">Meet Artisans</Link></li>
              <li><Link href="/bulk-orders" className="hover:text-white">Bulk Orders</Link></li>
              <li><Link href="/learn" className="hover:text-white">Learning Center</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F6DFA2]">Support</h3>
            <ul className="space-y-2 text-[#E5DACA]">
              <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
              <li><Link href="/help" className="hover:text-white">Help Centre</Link></li>
              <li><Link href="/help#shipping" className="hover:text-white">Shipping Information</Link></li>
              <li><Link href="/help#returns" className="hover:text-white">Return Policy</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F6DFA2]">Legal</h3>
            <ul className="space-y-2 text-[#E5DACA]">
              <li><Link href="/help#privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/help#terms" className="hover:text-white">Terms and Conditions</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F6DFA2]">Portals & Social</h3>
            <ul className="space-y-2 text-[#E5DACA]">
              <li><Link href="/customer/dashboard" className="hover:text-white">Customer Dashboard</Link></li>
              <li><Link href="/artisan/dashboard" className="hover:text-white">Artisan Studio</Link></li>
              <li><Link href="/admin/dashboard" className="hover:text-white">Admin Console</Link></li>
              <li><Link href="/coordinator/dashboard" className="hover:text-white">Coordinator Desk</Link></li>
              <li className="flex flex-wrap gap-3 pt-1 text-xs font-semibold text-[#F6DFA2]">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:underline">Instagram</a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="hover:underline">YouTube</a>
                <a href="https://whatsapp.com" target="_blank" rel="noopener noreferrer" className="hover:underline">WhatsApp</a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 px-4 pt-6 text-center text-xs text-[#C7B7A3] sm:px-6">
        © {new Date().getFullYear()} Kalaasetu. Crafted for Indian village artisans.
      </div>
    </footer>
  );
}
