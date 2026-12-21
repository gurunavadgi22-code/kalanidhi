import Link from "next/link";
import { HelpCircle, Mic, Package, ShieldCheck, Truck } from "lucide-react";

const FAQS = [
  {
    icon: Mic,
    q: "How do I use Easy Mode if I cannot read English?",
    a: "Tap the Easy Mode button in the top header. Buttons and fonts enlarge across the whole app, and Kalaa AI reads instructions aloud in Kannada, Hindi, Marathi, or English.",
  },
  {
    icon: Truck,
    q: "When is a Cash on Delivery (COD) order marked PAID?",
    a: "Never at placement! All COD orders start as PENDING and are only marked PAID after physical cash collection is recorded by an authorized artisan or admin.",
  },
  {
    icon: Package,
    q: "How do Bulk Orders work?",
    a: "Submit a request for 10+ pieces at /bulk-orders. The artisan checks real stock and sends an official quotation with unit price, delivery charges, and production days. You choose to accept, request revision, or reject.",
  },
  {
    icon: ShieldCheck,
    q: "Why does online payment say not configured?",
    a: "To prevent fake payment confirmations, online checkout stays disabled until real payment gateway credentials are configured on the server. COD works immediately.",
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F3A5F]/10 px-3 py-1 text-xs font-bold text-[#1F3A5F]">
          <HelpCircle className="h-3.5 w-3.5" /> Help Centre
        </span>
        <h1 className="font-display text-3xl font-bold text-[#2B1D14] sm:text-4xl">
          Frequently Asked Questions
        </h1>
      </header>

      <div className="space-y-3">
        {FAQS.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.q} className="rounded-3xl border border-[#E5DACA] bg-white p-5 shadow-sm space-y-2">
              <div className="flex items-center gap-2">
                <Icon className="h-5 w-5 text-[#B85A3A]" />
                <h2 className="text-lg font-bold text-[#2B1D14]">{f.q}</h2>
              </div>
              <p className="text-sm leading-relaxed text-[#685547]">{f.a}</p>
            </div>
          );
        })}
      </div>

      <div className="space-y-4 border-t border-[#E5DACA] pt-6">
        <section id="shipping" className="scroll-mt-24 rounded-3xl border border-[#E5DACA] bg-white p-5 space-y-1.5">
          <h2 className="font-display text-xl font-bold text-[#2B1D14]">Shipping Information</h2>
          <p className="text-sm text-[#685547]">
            Orders ship directly from artisan studios across Belagavi and partner villages. Dispatch times vary by craft (typically 3–7 business days for ready stock, or as quoted for bulk orders).
          </p>
        </section>
        <section id="returns" className="scroll-mt-24 rounded-3xl border border-[#E5DACA] bg-white p-5 space-y-1.5">
          <h2 className="font-display text-xl font-bold text-[#2B1D14]">Return Policy</h2>
          <p className="text-sm text-[#685547]">
            If an item arrives damaged or differs materially from the listing, customers may submit a return request from Order Tracking within 7 days of delivery.
          </p>
        </section>
        <section id="privacy" className="scroll-mt-24 rounded-3xl border border-[#E5DACA] bg-white p-5 space-y-1.5">
          <h2 className="font-display text-xl font-bold text-[#2B1D14]">Privacy Policy</h2>
          <p className="text-sm text-[#685547]">
            Kalaasetu never exposes precise artisan home addresses, passwords, or private customer contact details publicly. All private API routes enforce server-side session and ownership checks.
          </p>
        </section>
        <section id="terms" className="scroll-mt-24 rounded-3xl border border-[#E5DACA] bg-white p-5 space-y-1.5">
          <h2 className="font-display text-xl font-bold text-[#2B1D14]">Terms and Conditions</h2>
          <p className="text-sm text-[#685547]">
            Bulk quotations are issued directly by artisans based on real inventory and production schedules. Prices and delivery dates are confirmed upon quote acceptance.
          </p>
        </section>
      </div>

      <Link href="/learn" className="inline-flex min-h-12 items-center rounded-full bg-[#2C5E3B] px-6 text-sm font-bold text-white">
        Open Artisan Learning Center →
      </Link>
    </div>
  );
}
