import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  findArtisanByPhoneOrName,
  listBulkEnquiries,
  listEnquiries,
  listOrders,
  listProductsByArtisan,
} from "@/lib/data/store";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/join");
  }

  if (user.role === "customer") {
    const [orders, enquiries, bulkEnquiries] = await Promise.all([
      listOrders({ customer_phone: user.phone }),
      listEnquiries({ buyer_phone: user.phone }),
      listBulkEnquiries({ phone: user.phone }),
    ]);

    return (
      <DashboardClient
        user={user}
        artisan={null}
        products={[]}
        orders={orders}
        enquiries={enquiries}
        bulkEnquiries={bulkEnquiries}
      />
    );
  }

  const artisan = await findArtisanByPhoneOrName(user.phone, user.full_name);
  const [products, orders, allEnquiries, allBulk] = await Promise.all([
    artisan ? listProductsByArtisan(artisan.id) : Promise.resolve([]),
    artisan ? listOrders({ artisan_id: artisan.id }) : Promise.resolve([]),
    listEnquiries(),
    listBulkEnquiries(),
  ]);

  const productIds = new Set(products.map((p) => p.id));
  const incomingEnquiries = artisan
    ? allEnquiries.filter((e) => productIds.has(e.product_id) || e.artisan?.id === artisan.id)
    : [];
  const incomingBulk = artisan
    ? allBulk.filter((b) => b.artisan_id === artisan.id || productIds.has(b.product_id))
    : [];

  return (
    <DashboardClient
      user={user}
      artisan={artisan}
      products={products}
      orders={orders}
      enquiries={incomingEnquiries}
      bulkEnquiries={incomingBulk}
    />
  );
}
