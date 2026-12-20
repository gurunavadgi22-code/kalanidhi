import Link from "next/link";
import { getOrderById } from "@/lib/data/store";
import { OrderTrackingClient } from "@/components/OrderTrackingClient";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-[#E5DACA] bg-white p-10 text-center shadow-sm">
        <h1 className="font-display text-2xl font-bold text-[#2B1D14]">
          Order not found
        </h1>
        <p className="mt-2 text-sm text-[#685547]">
          We could not find an order matching this ID.
        </p>
        <Link
          href="/orders"
          className="mt-5 inline-flex min-h-12 items-center rounded-full bg-[#1F3A5F] px-6 text-sm font-bold text-white"
        >
          Go to My Orders
        </Link>
      </div>
    );
  }

  return <OrderTrackingClient order={order} />;
}
