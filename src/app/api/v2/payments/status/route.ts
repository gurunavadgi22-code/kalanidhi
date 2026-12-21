import { NextResponse } from "next/server";
import { getV2StorageStatus } from "@/lib/data/marketplace-store";

export async function GET() {
  const status = await getV2StorageStatus();
  return NextResponse.json({
    codEnabled: true,
    onlinePaymentConfigured: status.onlinePaymentConfigured,
    provider: status.onlinePaymentConfigured ? "razorpay" : "none",
    message: status.onlinePaymentConfigured
      ? "Online payments are configured."
      : "Online payment gateway is not configured in this environment. Cash on Delivery (COD) is active.",
  });
}
