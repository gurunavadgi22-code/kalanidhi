"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Minus, Plus, QrCode, ShoppingBag, Truck, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { Order, ProductWithArtisan } from "@/lib/types";

interface OrderNowSheetProps {
  open: boolean;
  onClose: () => void;
  product: ProductWithArtisan;
}

export function OrderNowSheet({ open, onClose, product }: OrderNowSheetProps) {
  const router = useRouter();
  const { lang, sessionUser, userPhone, setUserPhone, speak } = useApp();
  const isKn = lang === "kn-IN";

  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState(sessionUser?.full_name || "");
  const [customerPhone, setCustomerPhone] = useState(sessionUser?.phone || userPhone || "");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "upi_qr">("cod");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setError("");
      if (sessionUser?.full_name && !customerName) setCustomerName(sessionUser.full_name);
      if ((sessionUser?.phone || userPhone) && !customerPhone) {
        setCustomerPhone(sessionUser?.phone || userPhone);
      }
    }
  }, [open, sessionUser, userPhone, customerName, customerPhone]);

  if (!open) return null;

  const title = isKn ? product.title_kn : product.title_en;
  const unitPrice = Number(product.artisan_final_price ?? product.price_min) || 0;
  const totalAmount = unitPrice * quantity;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = customerPhone.replace(/\D/g, "").slice(-10);
    if (cleanPhone.length < 10) {
      setError(
        isKn ? "10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ." : "Enter a valid 10-digit mobile number."
      );
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          customer_name: customerName.trim() || "Customer",
          customer_phone: cleanPhone,
          quantity,
          payment_method: paymentMethod,
          delivery_address: deliveryAddress.trim() || null,
          delivery_lat: deliveryAddress.trim() ? 15.8497 : null,
          delivery_lng: deliveryAddress.trim() ? 74.4977 : null,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || "Could not place order.");
        return;
      }
      setUserPhone(cleanPhone);
      void speak(
        isKn
          ? `ನಿಮ್ಮ ಆರ್ಡರ್ ${data.order.order_number} ದಾಖಲಾಗಿದೆ.`
          : `Your order ${data.order.order_number} has been placed.`
      );
      onClose();
      router.push(`/orders/${data.order.id}`);
    } catch {
      setError("Network error while placing order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2B1D14]/55 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isKn ? "ಈಗ ಆರ್ಡರ್ ಮಾಡಿ" : "Order Now"}
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] border border-[#E5DACA] bg-[#FAF6F0] p-5 shadow-2xl sm:rounded-[2rem] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#2B1D14]">
              {isKn ? "ಈಗ ಆರ್ಡರ್ ಮಾಡಿ" : "Order Now"}
            </h2>
            <p className="text-sm font-semibold text-[#685547]">{title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isKn ? "ಮುಚ್ಚಿ" : "Close"}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E5DACA] bg-white text-[#2B1D14]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}

          {/* Quantity stepper */}
          <div className="rounded-2xl border border-[#E5DACA] bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#2B1D14]">
                {isKn ? "ಪ್ರಮಾಣ" : "Quantity"}
              </span>
              <span className="text-xs font-semibold text-[#685547]">
                ₹{unitPrice.toLocaleString("en-IN")} / {isKn ? "ನಗ" : "item"}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-center gap-6">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1F3A5F] text-white"
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="min-w-12 text-center text-3xl font-extrabold text-[#2B1D14]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1F3A5F] text-white"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex items-baseline justify-between rounded-2xl border border-[#2C5E3B]/30 bg-[#EEF6F0] px-4 py-3">
            <span className="text-sm font-bold text-[#2C5E3B]">
              {isKn ? "ಒಟ್ಟು ಮೊತ್ತ" : "Total amount"}
            </span>
            <span className="text-2xl font-extrabold text-[#2B1D14]">
              ₹{totalAmount.toLocaleString("en-IN")}
            </span>
          </div>

          {/* Payment Method: COD or Direct UPI QR */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-bold text-[#2B1D14]">
              {isKn ? "ಪಾವತಿ ವಿಧಾನ" : "Payment method"}
            </legend>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-3.5 transition ${
                paymentMethod === "cod"
                  ? "border-[#2C5E3B] bg-[#EEF6F0]"
                  : "border-[#E5DACA] bg-white"
              }`}
            >
              <input
                type="radio"
                name="order-payment-method"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
                className="mt-1"
              />
              <div>
                <p className="flex items-center gap-1.5 text-sm font-bold text-[#2B1D14]">
                  <Truck className="h-4 w-4 text-[#2C5E3B]" />
                  {isKn ? "ಕ್ಯಾಶ್ ಆನ್ ಡೆಲಿವರಿ (COD)" : "Cash on Delivery (COD)"}
                </p>
                <p className="text-xs text-[#685547]">
                  {isKn
                    ? "ಉತ್ಪನ್ನ ಕೈಸೇರಿದಾಗ ಹಣ ಪಾವತಿಸಿ."
                    : "Pay cash upon delivery. Verified by artisan/admin."}
                </p>
              </div>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-3.5 transition ${
                paymentMethod === "upi_qr"
                  ? "border-[#1F3A5F] bg-[#EFF4FA]"
                  : "border-[#E5DACA] bg-white"
              }`}
            >
              <input
                type="radio"
                name="order-payment-method"
                checked={paymentMethod === "upi_qr"}
                onChange={() => setPaymentMethod("upi_qr")}
                className="mt-1"
              />
              <div>
                <p className="flex items-center gap-1.5 text-sm font-bold text-[#2B1D14]">
                  <QrCode className="h-4 w-4 text-[#1F3A5F]" />
                  {isKn ? "ನೇರ UPI QR ಪಾವತಿ (ಶೂನ್ಯ ಶುಲ್ಕ)" : "Pay via UPI QR (Zero Fees)"}
                </p>
                <p className="text-xs text-[#685547]">
                  {isKn
                    ? "ಮುಂದಿನ ಪುಟದಲ್ಲಿ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ UTR ಸಂಖ್ಯೆ ನಮೂದಿಸಿ."
                    : "Scan QR on the next screen with GPay/PhonePe/Paytm and submit your UTR."}
                </p>
              </div>
            </label>
          </fieldset>

          <div className="space-y-1">
            <label className="block text-sm font-bold text-[#2B1D14]">
              {isKn ? "ನಿಮ್ಮ ಹೆಸರು" : "Your name"}
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={isKn ? "ಉದಾ: ಪ್ರೀತಂ" : "e.g. Preetam"}
              className="min-h-12 w-full rounded-2xl border border-[#E5DACA] bg-white px-4 text-base text-[#2B1D14]"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-bold text-[#2B1D14]">
              {isKn ? "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ" : "Mobile number"}
            </label>
            <input
              type="tel"
              inputMode="numeric"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="9880012345"
              className="min-h-12 w-full rounded-2xl border border-[#E5DACA] bg-white px-4 text-base font-semibold tracking-wide text-[#2B1D14]"
            />
          </div>

          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-sm font-bold text-[#2B1D14]">
              <MapPin className="h-4 w-4 text-[#B85A3A]" aria-hidden="true" />
              {isKn ? "ತಲುಪಿಸುವ ವಿಳಾಸ / ಪ್ರದೇಶ (ಐಚ್ಛಿಕ)" : "Delivery address / area (optional)"}
            </label>
            <textarea
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              rows={2}
              placeholder={isKn ? "ಉದಾ: ಟಿಳಕವಾಡಿ, ಬೆಳಗಾವಿ" : "e.g. Tilakwadi, Belagavi"}
              className="w-full rounded-2xl border border-[#E5DACA] bg-white p-3 text-sm text-[#2B1D14]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#2C5E3B] px-6 text-base font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {submitting
              ? isKn
                ? "ಆರ್ಡರ್ ಮಾಡಲಾಗುತ್ತಿದೆ..."
                : "Placing order..."
              : paymentMethod === "upi_qr"
                ? isKn
                  ? "ಆರ್ಡರ್ ಮಾಡಿ & UPI QR ಪಡೆಯಿರಿ"
                  : "Place Order & Pay via UPI QR"
                : isKn
                  ? "ಆರ್ಡರ್ ದೃಢಪಡಿಸಿ (COD)"
                  : "Place Order (COD)"}
          </button>
        </form>
      </div>
    </div>
  );
}
