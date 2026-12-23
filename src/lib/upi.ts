import QRCode from "qrcode";
import { getServerEnv } from "@/lib/env";

export interface UpiQrPayload {
  configured: boolean;
  upiId?: string;
  payeeName?: string;
  amount: number;
  orderNumber: string;
  upiUri?: string;
  qrDataUrl?: string;
  error?: string;
}

/**
 * Generates a real, zero-fee Direct UPI QR code server-side.
 * Format: upi://pay?pa=<UPI_ID>&pn=<PAYEE_NAME>&am=<amount>&cu=INR&tn=Order%20<order_number>
 */
export async function generateUpiQr(params: {
  amount: number;
  orderNumber: string;
}): Promise<UpiQrPayload> {
  const { upiId, upiPayeeName } = getServerEnv();
  const safeAmount = Math.max(1, Number(params.amount) || 0).toFixed(2);

  if (!upiId) {
    return {
      configured: false,
      amount: Number(safeAmount),
      orderNumber: params.orderNumber,
      error: "UPI payment not configured yet on the server (set UPI_ID and UPI_PAYEE_NAME). Please use Cash on Delivery (COD).",
    };
  }

  const encodedName = encodeURIComponent(upiPayeeName || "Kalaasetu");
  const encodedNote = encodeURIComponent(`Order ${params.orderNumber}`);
  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodedName}&am=${safeAmount}&cu=INR&tn=${encodedNote}`;

  const qrDataUrl = await QRCode.toDataURL(upiUri, {
    width: 300,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#2B1D14",
      light: "#FFFFFF",
    },
  });

  return {
    configured: true,
    upiId,
    payeeName: upiPayeeName || "Kalaasetu",
    amount: Number(safeAmount),
    orderNumber: params.orderNumber,
    upiUri,
    qrDataUrl,
  };
}
