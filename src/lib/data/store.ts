import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type {
  ActivityEventType,
  ActivityLogEntry,
  ActivityRole,
  AppUser,
  Artisan,
  BulkEnquiry,
  BulkEnquiryStatus,
  BulkEnquiryWithProduct,
  BulkUnit,
  Category,
  DeliveryStatus,
  Enquiry,
  EnquiryStatus,
  EnquiryWithProduct,
  Order,
  OrderPaymentMethod,
  OrderPaymentStatus,
  OrderStatus,
  OrderWithDetails,
  Product,
  ProductWithArtisan,
  UserRole,
  VerificationStatus,
} from "@/lib/types";
import {
  CANCELLABLE_ORDER_STATUSES,
  calculateCancellationCommission,
  generateDeliveryOtp,
} from "@/lib/commission";
import {
  SEED_ARTISANS,
  SEED_BULK_ENQUIRIES,
  SEED_CATEGORIES,
  SEED_ENQUIRIES,
  SEED_PRODUCTS,
} from "@/lib/data/seed";
import { getSupabaseServerClient } from "@/lib/data/supabase";

interface LocalDb {
  categories: Category[];
  artisans: Artisan[];
  products: Product[];
  enquiries: Enquiry[];
  bulk_enquiries: BulkEnquiry[];
  activityLog: ActivityLogEntry[];
  users: AppUser[];
  orders: Order[];
}

const LOCAL_STORE_PATH = path.join(process.cwd(), ".kalanidhi-local-store.json");

function createSeedDb(): LocalDb {
  return {
    categories: structuredClone(SEED_CATEGORIES),
    artisans: structuredClone(SEED_ARTISANS),
    products: structuredClone(SEED_PRODUCTS),
    enquiries: structuredClone(SEED_ENQUIRIES),
    bulk_enquiries: structuredClone(SEED_BULK_ENQUIRIES),
    activityLog: [],
    users: [],
    orders: [],
  };
}

function readLocalDb(): LocalDb {
  try {
    if (existsSync(LOCAL_STORE_PATH)) {
      const raw = readFileSync(LOCAL_STORE_PATH, "utf-8");
      const parsed = JSON.parse(raw) as Partial<LocalDb>;
      if (parsed.artisans && parsed.products && parsed.categories && parsed.enquiries) {
        if (!Array.isArray(parsed.bulk_enquiries)) {
          parsed.bulk_enquiries = structuredClone(SEED_BULK_ENQUIRIES);
        }
        if (!Array.isArray(parsed.activityLog)) {
          parsed.activityLog = [];
        }
        if (!Array.isArray(parsed.users)) {
          parsed.users = [];
        }
        if (!Array.isArray(parsed.orders)) {
          parsed.orders = [];
        }
        // Ensure newly added seed artisans/products are visible in older local stores
        const existingArtisanIds = new Set(parsed.artisans.map((a) => a.id));
        for (const seedArt of SEED_ARTISANS) {
          if (!existingArtisanIds.has(seedArt.id)) parsed.artisans.push(structuredClone(seedArt));
        }
        const existingProductIds = new Set(parsed.products.map((p) => p.id));
        for (const seedProd of SEED_PRODUCTS) {
          if (!existingProductIds.has(seedProd.id)) parsed.products.push(structuredClone(seedProd));
        }
        return parsed as LocalDb;
      }
    }
  } catch {
    // Fallback cleanly to fresh seed DB if file read fails (e.g., read-only serverless FS)
  }
  const db = createSeedDb();
  writeLocalDb(db);
  return db;
}

function writeLocalDb(db: LocalDb): void {
  try {
    writeFileSync(LOCAL_STORE_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // Vercel serverless runtime may be read-only outside /tmp; keep in memory without crashing
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function listCategories(): Promise<Category[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("categories").select("*").order("name_en");
    if (!error && data && data.length > 0) return data as Category[];
  }
  return readLocalDb().categories;
}

export async function listArtisans(): Promise<Artisan[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("artisans").select("*").order("created_at", { ascending: false });
    if (!error && data) return (data as Artisan[]).map(stripPrivateArtisanFields);
  }
  return readLocalDb().artisans.map(stripPrivateArtisanFields);
}

export async function getArtisanById(id: string): Promise<{ artisan: Artisan | null; products: Product[] }> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data: artisan } = await supabase.from("artisans").select("*").eq("id", id).maybeSingle();
    if (artisan) {
      const { data: products } = await supabase
        .from("products")
        .select("*")
        .eq("artisan_id", id)
        .eq("status", "published")
        .order("created_at", { ascending: false });
      return { artisan: stripPrivateArtisanFields(artisan as Artisan), products: (products || []) as Product[] };
    }
  }
  const db = readLocalDb();
  const artisan = db.artisans.find((a) => a.id === id) || null;
  const products = artisan ? db.products.filter((p) => p.artisan_id === artisan.id && p.status === "published") : [];
  return { artisan: artisan ? stripPrivateArtisanFields(artisan) : null, products };
}

export async function createArtisan(input: Omit<Artisan, "id" | "created_at">): Promise<Artisan> {
  const record: Artisan = {
    ...input,
    id: makeId("art"),
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("artisans").insert(record).select().single();
    if (!error && data) {
      const created = data as Artisan;
      // Keep extended artisan_profiles synced for new artisan creation (non-fatal if table absent)
      await supabase
        .from("artisan_profiles")
        .upsert(
          {
            legacy_artisan_id: created.id,
            shop_name: `${created.name} Craft Studio`,
            village: created.place || "Belagavi",
            district: "Belagavi",
            state: "Karnataka",
            craft_specialty: created.craft || "Handicrafts",
            bio: created.skills || "",
            experience_years: Math.max(0, Math.round(Number(created.experience) || 0)),
            verification_status: "pending",
          },
          { onConflict: "legacy_artisan_id" }
        )
        .then(undefined, () => {});
      return created;
    }
  }

  const db = readLocalDb();
  db.artisans.unshift(record);
  writeLocalDb(db);
  return record;
}

export async function listProducts(filters?: { category?: string; q?: string }): Promise<ProductWithArtisan[]> {
  let products: Product[] = [];
  let artisans: Artisan[] = [];
  let categories: Category[] = [];

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const [pRes, aRes, cRes] = await Promise.all([
      supabase.from("products").select("*").eq("status", "published").order("created_at", { ascending: false }),
      supabase.from("artisans").select("*"),
      supabase.from("categories").select("*"),
    ]);
    if (!pRes.error && pRes.data) {
      products = pRes.data as Product[];
      artisans = (aRes.data || []) as Artisan[];
      categories = (cRes.data || []) as Category[];
    }
  }

  if (products.length === 0) {
    const db = readLocalDb();
    products = db.products.filter((p) => p.status === "published");
    artisans = db.artisans;
    categories = db.categories;
  }

  const artisanMap = new Map(artisans.map((a) => [a.id, stripPrivateArtisanFields(a)]));
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  let enriched: ProductWithArtisan[] = products.map((p) => ({
    ...p,
    artisan: artisanMap.get(p.artisan_id),
    category_info: categoryMap.get(p.category),
  }));

  if (filters?.category && filters.category !== "all") {
    enriched = enriched.filter((p) => p.category === filters.category);
  }

  if (filters?.q?.trim()) {
    const term = filters.q.trim().toLowerCase();
    enriched = enriched.filter((p) => {
      const hay = [
        p.title_en,
        p.title_kn,
        p.description_en,
        p.description_kn,
        p.category,
        p.artisan?.name || "",
        p.artisan?.place || "",
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(term);
    });
  }

  return enriched;
}

export async function getProductById(id: string): Promise<ProductWithArtisan | null> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data: product } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
    if (product) {
      const [{ data: artisan }, { data: category }] = await Promise.all([
        supabase.from("artisans").select("*").eq("id", product.artisan_id).maybeSingle(),
        supabase.from("categories").select("*").eq("id", product.category).maybeSingle(),
      ]);
      return {
        ...(product as Product),
        artisan: artisan ? stripPrivateArtisanFields(artisan as Artisan) : undefined,
        category_info: (category as Category) || undefined,
      };
    }
  }

  const db = readLocalDb();
  const product = db.products.find((p) => p.id === id);
  if (!product) return null;
  return {
    ...product,
    artisan: db.artisans.find((a) => a.id === product.artisan_id),
    category_info: db.categories.find((c) => c.id === product.category),
  };
}

export async function createProduct(input: Omit<Product, "id" | "created_at">): Promise<Product> {
  const record: Product = {
    ...input,
    id: makeId("prd"),
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const cleanPayload = Object.fromEntries(
      Object.entries(record).filter(([, v]) => v !== undefined)
    );
    const { data, error } = await supabase.from("products").insert(cleanPayload).select().single();
    if (!error && data) {
      const created = data as Product;
      // Ensure every newly created product has an inventory row so reserve_product_stock RPC succeeds at checkout
      await supabase
        .from("product_inventory")
        .upsert(
          {
            product_id: created.id,
            available_stock: 20,
            reserved_stock: 0,
            sold_quantity: 0,
            low_stock_threshold: 5,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "product_id" }
        )
        .then(undefined, () => {});
      if (Array.isArray(created.images) && created.images.length > 0) {
        const imgRows = created.images.map((url, idx) => ({
          product_id: created.id,
          url,
          alt_text: created.title_en,
          sort_order: idx,
        }));
        await supabase.from("product_images").insert(imgRows).then(undefined, () => {});
      }
      return created;
    }
  }

  const db = readLocalDb();
  // Ensure artisan exists in local store before publishing
  if (!db.artisans.some((a) => a.id === record.artisan_id)) {
    record.artisan_id = db.artisans[0]?.id || "artisan-laxmi";
  }
  db.products.unshift(record);
  writeLocalDb(db);
  return record;
}

export async function updateProduct(
  id: string,
  patch: Partial<
    Pick<
      Product,
      | "title_en"
      | "title_kn"
      | "description_en"
      | "description_kn"
      | "category"
      | "price_min"
      | "price_max"
      | "price_breakdown"
      | "material_cost"
      | "labour_hours"
      | "artisan_hourly_wage"
      | "artisan_cost_price"
      | "artisan_final_price"
      | "ai_suggested_price_min"
      | "ai_suggested_price_max"
    >
  >
): Promise<Product | null> {
  const cleanPatch = Object.fromEntries(
    Object.entries(patch).filter(([, v]) => v !== undefined)
  );

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .update(cleanPatch)
      .eq("id", id)
      .select()
      .maybeSingle();
    if (!error && data) return data as Product;
  }

  const db = readLocalDb();
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.products[idx] = { ...db.products[idx], ...cleanPatch } as Product;
  writeLocalDb(db);
  return db.products[idx];
}

export async function listProductsByArtisan(artisanId: string): Promise<Product[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("artisan_id", artisanId)
      .order("created_at", { ascending: false });
    if (!error && data) return data as Product[];
  }
  return readLocalDb()
    .products.filter((p) => p.artisan_id === artisanId)
    .sort((a, b) => ((a.created_at || "") < (b.created_at || "") ? 1 : -1));
}

export async function findArtisanByPhoneOrName(phone: string, fullName?: string): Promise<Artisan | null> {
  const cleanPhone = phone.replace(/\D/g, "").slice(-10);
  const artisans = await listArtisans();
  if (cleanPhone) {
    const byPhone = artisans.find((a) => a.phone.replace(/\D/g, "").slice(-10) === cleanPhone);
    if (byPhone) return byPhone;
  }
  if (fullName?.trim()) {
    const target = fullName.trim().toLowerCase();
    const byName = artisans.find((a) => a.name.trim().toLowerCase() === target);
    if (byName) return byName;
  }
  return null;
}

// ── Users (multi-role auth) ──────────────────────────────────────────────

export async function findUserByPhone(phone: string): Promise<AppUser | null> {
  const cleanPhone = phone.replace(/\D/g, "").slice(-10);
  if (!cleanPhone) return null;

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("phone", cleanPhone)
      .maybeSingle();
    if (!error && data) return data as AppUser;
    if (!error && !data) return null;
  }

  return (
    readLocalDb().users.find((u) => u.phone.replace(/\D/g, "").slice(-10) === cleanPhone) || null
  );
}

export async function createOrFindUser(input: {
  phone: string;
  full_name: string;
  role: UserRole;
}): Promise<{ user: AppUser; created: boolean }> {
  const cleanPhone = input.phone.replace(/\D/g, "").slice(-10);
  const existing = await findUserByPhone(cleanPhone);
  if (existing) {
    return { user: existing, created: false };
  }

  const record: AppUser = {
    id: randomUUID(),
    phone: cleanPhone,
    full_name: input.full_name.trim(),
    role: input.role,
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("users").insert(record).select().single();
    if (!error && data) return { user: data as AppUser, created: true };
  }

  const db = readLocalDb();
  db.users.unshift(record);
  writeLocalDb(db);
  return { user: record, created: true };
}

// ── Orders (5-stage lifecycle) ───────────────────────────────────────────

function makeOrderNumber(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `KLN-${num}`;
}

function defaultLikelyDeliveryDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 5);
  return d.toISOString().slice(0, 10);
}

export function stripPrivateArtisanFields(artisan: Artisan): Artisan {
  const raw = artisan as Artisan & { password_hash?: string | null };
  const { id_proof_url: _hiddenProof, password_hash: _hiddenHash, ...safe } = raw;
  void _hiddenProof;
  void _hiddenHash;
  return {
    ...safe,
    verification_status: safe.verification_status || "pending",
  };
}

export async function updateArtisanIdProof(
  artisanId: string,
  idProofUrl: string
): Promise<Artisan | null> {
  const patch = {
    id_proof_url: idProofUrl,
    verification_status: "pending" as VerificationStatus,
    verification_note: null as string | null,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("artisans")
      .update(patch)
      .eq("id", artisanId)
      .select()
      .maybeSingle();
    if (!error && data) {
      await supabase
        .from("artisan_profiles")
        .update({ id_proof_url: idProofUrl, verification_status: "pending", verification_note: null })
        .eq("legacy_artisan_id", artisanId)
        .then(undefined, () => {});
      return data as Artisan;
    }
  }

  const db = readLocalDb();
  const target = db.artisans.find((a) => a.id === artisanId);
  if (!target) return null;
  target.id_proof_url = idProofUrl;
  target.verification_status = "pending";
  target.verification_note = null;
  writeLocalDb(db);
  return target;
}

export async function updateArtisanVerification(
  artisanId: string,
  status: VerificationStatus,
  note?: string | null
): Promise<Artisan | null> {
  const cleanNote = note?.trim() || null;
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("artisans")
      .update({ verification_status: status, verification_note: cleanNote })
      .eq("id", artisanId)
      .select()
      .maybeSingle();
    if (!error && data) {
      const mappedProfileStatus = status === "approved" ? "verified" : status;
      await supabase
        .from("artisan_profiles")
        .update({ verification_status: mappedProfileStatus, verification_note: cleanNote })
        .eq("legacy_artisan_id", artisanId)
        .then(undefined, () => {});
      return data as Artisan;
    }
  }

  const db = readLocalDb();
  const target = db.artisans.find((a) => a.id === artisanId);
  if (!target) return null;
  target.verification_status = status;
  target.verification_note = cleanNote;
  writeLocalDb(db);
  return target;
}

function enrichOrderList(orders: Order[], products: Product[], artisans: Artisan[]): OrderWithDetails[] {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const artisanMap = new Map(artisans.map((a) => [a.id, stripPrivateArtisanFields(a)]));
  return orders.map((o) => {
    const rawArt = artisanMap.get(o.artisan_id);
    return {
      ...o,
      quantity: Number(o.quantity) || 1,
      total_amount: Number(o.total_amount) || 0,
      admin_commission_amount: Number(o.admin_commission_amount) || 0,
      delivery_lat: o.delivery_lat !== null && o.delivery_lat !== undefined ? Number(o.delivery_lat) : null,
      delivery_lng: o.delivery_lng !== null && o.delivery_lng !== undefined ? Number(o.delivery_lng) : null,
      payment_method: (o.payment_method || "cod") as OrderPaymentMethod,
      payment_status: (o.payment_status || "pending") as OrderPaymentStatus,
      delivery_status: (o.delivery_status || "packed") as DeliveryStatus,
      delivery_otp_verified: Boolean(o.delivery_otp_verified),
      product: productMap.get(o.product_id),
      artisan: rawArt ? stripPrivateArtisanFields(rawArt) : undefined,
    };
  });
}

export async function createOrder(input: {
  product_id: string;
  customer_phone: string;
  customer_name: string;
  quantity: number;
  delivery_address?: string | null;
  delivery_lat?: number | null;
  delivery_lng?: number | null;
  payment_method?: "cod" | "upi_qr";
}): Promise<OrderWithDetails | null> {
  const product = await getProductById(input.product_id);
  if (!product) return null;

  const qty = Math.max(1, Math.round(Number(input.quantity) || 1));
  const unitPrice = Number(product.artisan_final_price ?? product.price_min) || 0;
  const now = new Date().toISOString();
  const paymentMethod: OrderPaymentMethod = input.payment_method === "upi_qr" ? "upi_qr" : "cod";

  // Optional default Belagavi center coords only if explicitly passed; otherwise keep null
  const lat =
    typeof input.delivery_lat === "number" && Number.isFinite(input.delivery_lat)
      ? input.delivery_lat
      : null;
  const lng =
    typeof input.delivery_lng === "number" && Number.isFinite(input.delivery_lng)
      ? input.delivery_lng
      : null;

  const record: Order = {
    id: randomUUID(),
    order_number: makeOrderNumber(),
    product_id: product.id,
    artisan_id: product.artisan_id,
    customer_phone: input.customer_phone.replace(/\D/g, "").slice(-10),
    customer_name: input.customer_name.trim() || "Customer",
    quantity: qty,
    total_amount: qty * unitPrice,
    status: "placed",
    delivery_address: input.delivery_address?.trim() || null,
    delivery_lat: lat,
    delivery_lng: lng,
    likely_delivery_date: defaultLikelyDeliveryDate(),
    payment_method: paymentMethod,
    payment_status: "pending",
    delivery_status: "packed",
    delivery_otp_verified: false,
    admin_commission_amount: 0,
    created_at: now,
    updated_at: now,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("orders").insert(record).select().single();
    if (!error && data) {
      return {
        ...(data as Order),
        quantity: Number((data as Order).quantity) || qty,
        total_amount: Number((data as Order).total_amount) || record.total_amount,
        product,
        artisan: product.artisan ? stripPrivateArtisanFields(product.artisan) : undefined,
      };
    }
    // Retry with core columns if migration 008 columns are not yet applied in Supabase
    if (error) {
      const legacyRecord = {
        id: record.id,
        order_number: record.order_number,
        product_id: record.product_id,
        artisan_id: record.artisan_id,
        customer_phone: record.customer_phone,
        customer_name: record.customer_name,
        quantity: record.quantity,
        total_amount: record.total_amount,
        status: record.status,
        delivery_address: record.delivery_address,
        delivery_lat: record.delivery_lat,
        delivery_lng: record.delivery_lng,
        likely_delivery_date: record.likely_delivery_date,
        payment_method: paymentMethod === "upi_qr" ? "ONLINE" : "COD",
        payment_status: "PENDING",
        created_at: record.created_at,
        updated_at: record.updated_at,
      };
      const retry = await supabase.from("orders").insert(legacyRecord).select().single();
      if (!retry.error && retry.data) {
        return {
          ...(retry.data as Order),
          payment_method: paymentMethod,
          payment_status: "pending",
          delivery_status: "packed",
          product,
          artisan: product.artisan ? stripPrivateArtisanFields(product.artisan) : undefined,
        };
      }
    }
  }

  const db = readLocalDb();
  db.orders.unshift(record);
  writeLocalDb(db);
  return { ...record, product, artisan: product.artisan ? stripPrivateArtisanFields(product.artisan) : undefined };
}

export async function getOrderById(id: string): Promise<OrderWithDetails | null> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data: order, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!error && order) {
      const [{ data: product }, { data: artisan }] = await Promise.all([
        supabase.from("products").select("*").eq("id", order.product_id).maybeSingle(),
        supabase.from("artisans").select("*").eq("id", order.artisan_id).maybeSingle(),
      ]);
      return enrichOrderList(
        [order as Order],
        product ? [product as Product] : [],
        artisan ? [artisan as Artisan] : []
      )[0];
    }
  }

  const db = readLocalDb();
  const found = db.orders.find((o) => o.id === id);
  if (!found) return null;
  return enrichOrderList([found], db.products, db.artisans)[0];
}

export async function listOrders(filters?: {
  customer_phone?: string;
  artisan_id?: string;
}): Promise<OrderWithDetails[]> {
  let orders: Order[] = [];
  let products: Product[] = [];
  let artisans: Artisan[] = [];

  const supabase = getSupabaseServerClient();
  if (supabase) {
    let q = supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (filters?.customer_phone) {
      q = q.eq("customer_phone", filters.customer_phone.replace(/\D/g, "").slice(-10));
    }
    if (filters?.artisan_id) {
      q = q.eq("artisan_id", filters.artisan_id);
    }
    const [oRes, pRes, aRes] = await Promise.all([
      q,
      supabase.from("products").select("*"),
      supabase.from("artisans").select("*"),
    ]);
    if (!oRes.error && oRes.data) {
      orders = oRes.data as Order[];
      products = (pRes.data || []) as Product[];
      artisans = (aRes.data || []) as Artisan[];
      return enrichOrderList(orders, products, artisans);
    }
  }

  const db = readLocalDb();
  orders = [...db.orders].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  if (filters?.customer_phone) {
    const clean = filters.customer_phone.replace(/\D/g, "").slice(-10);
    orders = orders.filter((o) => o.customer_phone.replace(/\D/g, "").slice(-10) === clean);
  }
  if (filters?.artisan_id) {
    orders = orders.filter((o) => o.artisan_id === filters.artisan_id);
  }
  return enrichOrderList(orders, db.products, db.artisans);
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order | null> {
  const updatedAt = new Date().toISOString();
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .update({ status, updated_at: updatedAt })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (!error && data) return data as Order;
  }

  const db = readLocalDb();
  const target = db.orders.find((o) => o.id === id);
  if (!target) return null;
  target.status = status;
  target.updated_at = updatedAt;
  writeLocalDb(db);
  return target;
}

export async function cancelOrderWithCommission(
  id: string,
  params: { cancelledBy: string; reason: string }
): Promise<{ order?: Order; error?: string }> {
  const existing = await getOrderById(id);
  if (!existing) return { error: "Order not found." };
  if (existing.status === "cancelled") {
    return { error: "Order is already cancelled." };
  }
  if (!CANCELLABLE_ORDER_STATUSES.has(existing.status)) {
    return { error: "Order can only be cancelled before it is shipped." };
  }

  const { amount: commissionAmount } = calculateCancellationCommission(existing.total_amount);
  const now = new Date().toISOString();
  const patch = {
    status: "cancelled" as OrderStatus,
    cancellation_reason: params.reason.trim().slice(0, 300) || "Cancelled by user",
    cancelled_by: params.cancelledBy,
    cancelled_at: now,
    admin_commission_amount: commissionAmount,
    updated_at: now,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .update(patch)
      .eq("id", id)
      .select()
      .maybeSingle();
    if (!error && data) return { order: data as Order };
    if (error) {
      // Fallback if 008 columns missing: still record status + cancel_reason
      const retry = await supabase
        .from("orders")
        .update({ status: "cancelled", cancel_reason: patch.cancellation_reason, updated_at: now })
        .eq("id", id)
        .select()
        .maybeSingle();
      if (!retry.error && retry.data) {
        return { order: { ...(retry.data as Order), ...patch } };
      }
    }
  }

  const db = readLocalDb();
  const target = db.orders.find((o) => o.id === id);
  if (!target) return { error: "Order not found." };
  Object.assign(target, patch);
  writeLocalDb(db);
  return { order: target };
}

export async function submitOrderUpiUtr(
  id: string,
  utr: string
): Promise<{ order?: Order; error?: string }> {
  const cleanUtr = utr.trim().slice(0, 64);
  if (cleanUtr.length < 6) {
    return { error: "Please enter a valid UPI UTR / transaction reference (min 6 characters)." };
  }
  const now = new Date().toISOString();
  const patch = {
    payment_method: "upi_qr" as OrderPaymentMethod,
    payment_status: "verification_pending" as OrderPaymentStatus,
    upi_utr: cleanUtr,
    payment_reference: cleanUtr,
    updated_at: now,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .update(patch)
      .eq("id", id)
      .select()
      .maybeSingle();
    if (!error && data) return { order: data as Order };
  }

  const db = readLocalDb();
  const target = db.orders.find((o) => o.id === id);
  if (!target) return { error: "Order not found." };
  Object.assign(target, patch);
  writeLocalDb(db);
  return { order: target };
}

export async function updateOrderPaymentStatus(
  id: string,
  nextStatus: "pending" | "verification_pending" | "paid" | "failed",
  reference?: string
): Promise<Order | null> {
  const now = new Date().toISOString();
  const patch: Record<string, unknown> = {
    payment_status: nextStatus,
    updated_at: now,
  };
  if (nextStatus === "paid") patch.paid_at = now;
  if (reference?.trim()) patch.payment_reference = reference.trim().slice(0, 64);

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .update(patch)
      .eq("id", id)
      .select()
      .maybeSingle();
    if (!error && data) return data as Order;
    // Fallback uppercase enum if migration 008 not applied yet
    const upper =
      nextStatus === "paid" ? "PAID" : nextStatus === "failed" ? "FAILED" : "PENDING";
    const retry = await supabase
      .from("orders")
      .update({ payment_status: upper, updated_at: now })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (!retry.error && retry.data) return retry.data as Order;
  }

  const db = readLocalDb();
  const target = db.orders.find((o) => o.id === id);
  if (!target) return null;
  Object.assign(target, patch);
  writeLocalDb(db);
  return target;
}

export async function updateOrderDelivery(
  id: string,
  input: {
    delivery_status: DeliveryStatus;
    delivery_partner?: string;
    tracking_number?: string;
  }
): Promise<Order | null> {
  const existing = await getOrderById(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const needsOtp =
    !existing.delivery_otp &&
    (input.delivery_status === "dispatched" ||
      input.delivery_status === "in_transit" ||
      input.delivery_status === "out_for_delivery");
  const otp = existing.delivery_otp || (needsOtp ? generateDeliveryOtp() : null);

  // Keep order main status synchronized with delivery stage
  let mappedStatus: OrderStatus = existing.status;
  if (input.delivery_status === "packed") mappedStatus = "confirmed";
  else if (input.delivery_status === "dispatched" || input.delivery_status === "in_transit") mappedStatus = "shipped";
  else if (input.delivery_status === "out_for_delivery") mappedStatus = "out_for_delivery";
  else if (input.delivery_status === "delivered") mappedStatus = "delivered";

  const patch: Record<string, unknown> = {
    delivery_status: input.delivery_status,
    status: mappedStatus,
    updated_at: now,
  };
  if (input.delivery_partner !== undefined) patch.delivery_partner = input.delivery_partner.trim().slice(0, 80) || null;
  if (input.tracking_number !== undefined) patch.tracking_number = input.tracking_number.trim().slice(0, 80) || null;
  if (otp) patch.delivery_otp = otp;

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .update(patch)
      .eq("id", id)
      .select()
      .maybeSingle();
    if (!error && data) return data as Order;
  }

  const db = readLocalDb();
  const target = db.orders.find((o) => o.id === id);
  if (!target) return null;
  Object.assign(target, patch);
  writeLocalDb(db);
  return target;
}

export async function verifyOrderDeliveryOtp(
  id: string,
  enteredOtp: string
): Promise<{ order?: Order; error?: string }> {
  const existing = await getOrderById(id);
  if (!existing) return { error: "Order not found." };
  if (!existing.delivery_otp) {
    return { error: "No delivery OTP has been generated for this order yet." };
  }
  const clean = enteredOtp.replace(/\D/g, "");
  if (clean !== existing.delivery_otp) {
    return { error: "Invalid delivery OTP. Please confirm the 4-digit code with the buyer." };
  }

  const now = new Date().toISOString();
  const patch = {
    delivery_otp_verified: true,
    delivery_status: "delivered" as DeliveryStatus,
    status: "delivered" as OrderStatus,
    updated_at: now,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .update(patch)
      .eq("id", id)
      .select()
      .maybeSingle();
    if (!error && data) return { order: data as Order };
  }

  const db = readLocalDb();
  const target = db.orders.find((o) => o.id === id);
  if (!target) return { error: "Order not found." };
  Object.assign(target, patch);
  writeLocalDb(db);
  return { order: target };
}

export async function listEnquiries(filters?: { buyer_phone?: string }): Promise<EnquiryWithProduct[]> {
  let enquiries: Enquiry[] = [];
  let products: Product[] = [];
  let artisans: Artisan[] = [];

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const [eRes, pRes, aRes] = await Promise.all([
      supabase.from("enquiries").select("*").order("created_at", { ascending: false }),
      supabase.from("products").select("*"),
      supabase.from("artisans").select("*"),
    ]);
    if (!eRes.error && eRes.data) {
      enquiries = eRes.data as Enquiry[];
      products = (pRes.data || []) as Product[];
      artisans = (aRes.data || []) as Artisan[];
    }
  }

  if (enquiries.length === 0) {
    const db = readLocalDb();
    enquiries = db.enquiries;
    products = db.products;
    artisans = db.artisans;
  }

  const productMap = new Map(products.map((p) => [p.id, p]));
  const artisanMap = new Map(artisans.map((a) => [a.id, stripPrivateArtisanFields(a)]));

  let enriched: EnquiryWithProduct[] = enquiries.map((e) => {
    const product = productMap.get(e.product_id);
    return {
      ...e,
      product,
      artisan: product ? artisanMap.get(product.artisan_id) : undefined,
    };
  });

  if (filters?.buyer_phone?.trim()) {
    const needle = filters.buyer_phone.replace(/\D/g, "");
    enriched = enriched.filter((e) => e.buyer_phone.replace(/\D/g, "").includes(needle));
  }

  return enriched;
}

export async function createEnquiry(input: {
  product_id: string;
  buyer_phone: string;
  message: string;
}): Promise<Enquiry> {
  const record: Enquiry = {
    id: makeId("enq"),
    product_id: input.product_id,
    buyer_phone: input.buyer_phone.trim(),
    message: input.message.trim(),
    status: "enquiry",
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("enquiries").insert(record).select().single();
    if (!error && data) return data as Enquiry;
  }

  const db = readLocalDb();
  db.enquiries.unshift(record);
  writeLocalDb(db);
  return record;
}

export async function updateEnquiryStatus(id: string, status: EnquiryStatus): Promise<Enquiry | null> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("enquiries").update({ status }).eq("id", id).select().maybeSingle();
    if (!error && data) return data as Enquiry;
  }

  const db = readLocalDb();
  const target = db.enquiries.find((e) => e.id === id);
  if (!target) return null;
  target.status = status;
  writeLocalDb(db);
  return target;
}

export async function listBulkEnquiries(filters?: { phone?: string }): Promise<BulkEnquiryWithProduct[]> {
  let bulkEnquiries: BulkEnquiry[] = [];
  let products: Product[] = [];
  let artisans: Artisan[] = [];

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const [bRes, pRes, aRes] = await Promise.all([
      supabase.from("bulk_enquiries").select("*").order("created_at", { ascending: false }),
      supabase.from("products").select("*"),
      supabase.from("artisans").select("*"),
    ]);
    if (!bRes.error && bRes.data) {
      bulkEnquiries = bRes.data as BulkEnquiry[];
      products = (pRes.data || []) as Product[];
      artisans = (aRes.data || []) as Artisan[];
    }
  }

  if (bulkEnquiries.length === 0) {
    const db = readLocalDb();
    bulkEnquiries = db.bulk_enquiries;
    products = db.products;
    artisans = db.artisans;
  }

  const productMap = new Map(products.map((p) => [p.id, p]));
  const artisanMap = new Map(artisans.map((a) => [a.id, stripPrivateArtisanFields(a)]));

  let enriched: BulkEnquiryWithProduct[] = bulkEnquiries.map((b) => ({
    ...b,
    product: productMap.get(b.product_id),
    artisan: artisanMap.get(b.artisan_id) || (productMap.get(b.product_id) ? artisanMap.get(productMap.get(b.product_id)!.artisan_id) : undefined),
  }));

  if (filters?.phone?.trim()) {
    const needle = filters.phone.replace(/\D/g, "");
    enriched = enriched.filter((b) => {
      const buyerDigits = b.buyer_phone.replace(/\D/g, "");
      const artisanDigits = (b.artisan?.phone || "").replace(/\D/g, "");
      return buyerDigits.includes(needle) || artisanDigits.includes(needle);
    });
  }

  return enriched;
}

export async function createBulkEnquiry(input: {
  product_id: string;
  artisan_id?: string;
  buyer_phone: string;
  quantity: number;
  unit?: BulkUnit;
  target_delivery_date?: string | null;
  note?: string;
}): Promise<BulkEnquiry> {
  const safeQty = Math.max(10, Math.round(Number(input.quantity) || 10));
  const safeUnit: BulkUnit =
    input.unit === "sets" || input.unit === "meters" ? input.unit : "pieces";

  let artisanId = input.artisan_id || "";
  if (!artisanId) {
    const prod = await getProductById(input.product_id);
    artisanId = prod?.artisan_id || "artisan-laxmi";
  }

  const record: BulkEnquiry = {
    id: makeId("bulk"),
    product_id: input.product_id,
    artisan_id: artisanId,
    buyer_phone: input.buyer_phone.trim(),
    quantity: safeQty,
    unit: safeUnit,
    target_delivery_date: input.target_delivery_date?.trim() || null,
    note: (input.note || "").trim(),
    status: "enquiry",
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("bulk_enquiries").insert(record).select().single();
    if (!error && data) return data as BulkEnquiry;
  }

  const db = readLocalDb();
  db.bulk_enquiries.unshift(record);
  writeLocalDb(db);
  return record;
}

export async function updateBulkEnquiryStatus(
  id: string,
  status: BulkEnquiryStatus
): Promise<BulkEnquiry | null> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("bulk_enquiries")
      .update({ status })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (!error && data) return data as BulkEnquiry;
  }

  const db = readLocalDb();
  const target = db.bulk_enquiries.find((b) => b.id === id);
  if (!target) return null;
  target.status = status;
  writeLocalDb(db);
  return target;
}

export async function appendActivityLog(input: {
  phone: string;
  role: ActivityRole;
  event_type: ActivityEventType;
  meta?: Record<string, unknown> | null;
}): Promise<ActivityLogEntry> {
  const entry: ActivityLogEntry = {
    id: randomUUID(),
    phone: input.phone.replace(/\D/g, "").slice(-10) || input.phone.trim(),
    role: input.role,
    event_type: input.event_type,
    meta: input.meta ?? null,
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("activity_log")
      .insert(entry)
      .select()
      .maybeSingle();
    if (!error && data) return data as ActivityLogEntry;
  }

  const db = readLocalDb();
  db.activityLog.unshift(entry);
  writeLocalDb(db);
  return entry;
}

export async function listActivityLog(limit = 50): Promise<ActivityLogEntry[]> {
  const safeLimit = Math.max(1, Math.min(200, Math.round(Number(limit) || 50)));
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("activity_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(safeLimit);
    if (!error && data) return data as ActivityLogEntry[];
  }

  const db = readLocalDb();
  return [...db.activityLog]
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
    .slice(0, safeLimit);
}

export interface AdminDashboardPayload {
  storeStatus: "connected" | "local-fallback";
  stats: {
    totalArtisans: number;
    totalBuyers: number;
    totalProducts: number;
    totalOrders: number;
    ordersByStatus: {
      placed: number;
      confirmed: number;
      shipped: number;
      out_for_delivery: number;
      delivered: number;
      cancelled: number;
    };
    totalRevenue: number;
    totalCommissionEarned: number;
    pendingVerifications: number;
    codCount: number;
    upiCount: number;
    pendingUpiCount: number;
    totalEnquiries: number;
    singleEnquiries: number;
    bulkEnquiries: number;
    totalActivity: number;
    newRegistrationsToday: number;
  };
  users: Array<{
    id: string;
    phone: string;
    full_name: string;
    role: string;
    created_at: string;
  }>;
  orders: Array<{
    id: string;
    order_number: string;
    product_title_en: string;
    product_title_kn: string;
    category: string;
    unit_price: number;
    artisan_name: string;
    artisan_place: string;
    customer_name: string;
    customer_phone: string;
    quantity: number;
    total_amount: number;
    status: string;
    payment_method: string;
    payment_status: string;
    upi_utr: string | null;
    paid_at: string | null;
    cancellation_reason: string | null;
    cancelled_by: string | null;
    cancelled_at: string | null;
    admin_commission_amount: number;
    delivery_partner: string | null;
    tracking_number: string | null;
    delivery_status: string;
    delivery_otp_verified: boolean;
    created_at: string;
  }>;
  artisans: Array<{
    id: string;
    name: string;
    phone: string;
    place: string;
    craft: string;
    verification_status: VerificationStatus;
    verification_note: string | null;
    /** Only returned on cookie-protected admin API */
    id_proof_url: string | null;
    created_at?: string;
  }>;
  products: Array<{
    id: string;
    title_en: string;
    artisan_name: string;
    price_min: number;
    price_max: number;
    artisan_final_price: number | null;
    bulk_friendly: boolean;
    status: string;
    created_at?: string;
  }>;
  enquiries: Array<{
    id: string;
    kind: "single" | "bulk";
    phone: string;
    product_title: string;
    quantity: number | null;
    status: string;
    created_at: string;
  }>;
  activity: Array<{
    id: string;
    phone: string;
    role: string;
    event_type: string;
    meta: Record<string, unknown> | null;
    created_at: string;
  }>;
  error?: string;
}

const SENSITIVE_META_PATTERN = /otp|password|passcode|token|secret|session|auth|key/i;

function scrubMeta(meta: unknown): Record<string, unknown> | null {
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) return null;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta as Record<string, unknown>)) {
    if (SENSITIVE_META_PATTERN.test(k)) continue;
    out[k] = v;
  }
  return Object.keys(out).length > 0 ? out : null;
}

const istDateFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });

function isTodayIST(iso?: string): boolean {
  if (!iso) return false;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return false;
  return istDateFormatter.format(parsed) === istDateFormatter.format(new Date());
}

/**
 * Fetches read-only admin dashboard data directly from Supabase when configured
 * (without falling back to local seed data on empty tables) or from local JSON store otherwise.
 */
export async function getAdminDashboardData(): Promise<AdminDashboardPayload> {
  const supabase = getSupabaseServerClient();

  let artisans: Artisan[] = [];
  let products: Product[] = [];
  let enquiries: Enquiry[] = [];
  let bulkEnquiries: BulkEnquiry[] = [];
  let activity: ActivityLogEntry[] = [];
  let users: AppUser[] = [];
  let orders: Order[] = [];
  let totalArtisans = 0;
  let totalProducts = 0;
  let singleCount = 0;
  let bulkCount = 0;
  let totalActivity = 0;
  let storeStatus: "connected" | "local-fallback" = "local-fallback";
  let queryError: string | undefined;

  if (supabase) {
    storeStatus = "connected";
    const [aRes, pRes, eRes, bRes, lRes, uRes, oRes] = await Promise.all([
      supabase.from("artisans").select("*", { count: "exact" }).order("created_at", { ascending: false }).limit(500),
      supabase.from("products").select("id,artisan_id,title_en,title_kn,category,price_min,price_max,status,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(500),
      supabase.from("enquiries").select("id,product_id,buyer_phone,status,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(500),
      supabase.from("bulk_enquiries").select("id,product_id,buyer_phone,quantity,status,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(500),
      supabase.from("activity_log").select("id,phone,role,event_type,meta,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(500),
      supabase.from("users").select("id,phone,full_name,role,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(500),
      supabase.from("orders").select("*", { count: "exact" }).order("created_at", { ascending: false }).limit(500),
    ]);

    const errors = [aRes.error, pRes.error, eRes.error, bRes.error, lRes.error, uRes.error, oRes.error]
      .filter(Boolean)
      .map((e) => e!.message);
    if (errors.length > 0) {
      queryError = errors.join(" | ");
    }

    artisans = (aRes.data || []) as Artisan[];
    products = (pRes.data || []) as Product[];
    enquiries = (eRes.data || []) as Enquiry[];
    bulkEnquiries = (bRes.data || []) as BulkEnquiry[];
    activity = (lRes.data || []) as ActivityLogEntry[];
    users = (uRes.data || []) as AppUser[];
    orders = (oRes.data || []) as Order[];

    // Try fetching optional artisan_final_price column if migration 003 is applied
    const fpRes = await supabase
      .from("products")
      .select("id,artisan_final_price")
      .limit(500);
    if (!fpRes.error && fpRes.data) {
      const fpMap = new Map(
        (fpRes.data as Array<{ id: string; artisan_final_price: number | null }>).map((r) => [
          r.id,
          r.artisan_final_price,
        ])
      );
      products = products.map((p) => ({
        ...p,
        artisan_final_price: fpMap.get(p.id) ?? null,
      }));
    }

    totalArtisans = aRes.count ?? artisans.length;
    totalProducts = pRes.count ?? products.length;
    singleCount = eRes.count ?? enquiries.length;
    bulkCount = bRes.count ?? bulkEnquiries.length;
    totalActivity = lRes.count ?? activity.length;
  } else {
    const db = readLocalDb();
    artisans = [...db.artisans].sort((a, b) => ((a.created_at || "") < (b.created_at || "") ? 1 : -1));
    products = [...db.products].sort((a, b) => ((a.created_at || "") < (b.created_at || "") ? 1 : -1));
    enquiries = [...db.enquiries].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    bulkEnquiries = [...db.bulk_enquiries].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    activity = [...db.activityLog].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    users = [...db.users].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    orders = [...db.orders].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

    totalArtisans = artisans.length;
    totalProducts = products.length;
    singleCount = enquiries.length;
    bulkCount = bulkEnquiries.length;
    totalActivity = activity.length;
  }

  const artisanMap = new Map(artisans.map((a) => [a.id, stripPrivateArtisanFields(a)]));
  const productMap = new Map(products.map((p) => [p.id, p]));

  const ordersByStatus = {
    placed: 0,
    confirmed: 0,
    shipped: 0,
    out_for_delivery: 0,
    delivered: 0,
    cancelled: 0,
  };
  let totalRevenue = 0;
  let totalCommissionEarned = 0;
  let codCount = 0;
  let upiCount = 0;
  let pendingUpiCount = 0;

  for (const ord of orders) {
    const st = ord.status as keyof typeof ordersByStatus;
    if (st in ordersByStatus) ordersByStatus[st] += 1;
    if (["confirmed", "shipped", "out_for_delivery", "delivered"].includes(ord.status)) {
      totalRevenue += Number(ord.total_amount) || 0;
    }
    if (ord.status === "cancelled") {
      totalCommissionEarned += Number(ord.admin_commission_amount) || 0;
    }
    const pm = String(ord.payment_method || "cod").toLowerCase();
    const ps = String(ord.payment_status || "pending").toLowerCase();
    if (pm === "upi_qr" || pm === "online_upi" || pm === "online") {
      upiCount += 1;
      if (ps === "verification_pending" || ps === "pending") pendingUpiCount += 1;
    } else {
      codCount += 1;
    }
  }

  const pendingVerifications = artisans.filter(
    (a) => (a.verification_status || "pending") === "pending"
  ).length;

  const customerUserPhones = new Set(
    users.filter((u) => u.role === "customer").map((u) => u.phone.replace(/\D/g, "").slice(-10))
  );
  const allOrderBuyerPhones = new Set(
    orders.map((o) => o.customer_phone.replace(/\D/g, "").slice(-10))
  );
  const totalBuyers =
    customerUserPhones.size > 0
      ? customerUserPhones.size
      : new Set([
          ...allOrderBuyerPhones,
          ...enquiries.map((e) => e.buyer_phone.replace(/\D/g, "").slice(-10)),
          ...bulkEnquiries.map((b) => b.buyer_phone.replace(/\D/g, "").slice(-10)),
        ]).size;

  const combinedEnquiries = [
    ...enquiries.map((e) => ({
      id: e.id,
      kind: "single" as const,
      phone: e.buyer_phone,
      product_title: productMap.get(e.product_id)?.title_en || e.product_id,
      quantity: null,
      status: e.status,
      created_at: e.created_at,
    })),
    ...bulkEnquiries.map((b) => ({
      id: b.id,
      kind: "bulk" as const,
      phone: b.buyer_phone,
      product_title: productMap.get(b.product_id)?.title_en || b.product_id,
      quantity: b.quantity,
      status: b.status,
      created_at: b.created_at,
    })),
  ].sort((a, b) => ((a.created_at || "") < (b.created_at || "") ? 1 : -1));

  const newRegistrationsToday = activity.filter(
    (entry) => entry.event_type === "register" && isTodayIST(entry.created_at)
  ).length;

  return {
    storeStatus,
    stats: {
      totalArtisans,
      totalBuyers,
      totalProducts,
      totalOrders: orders.length,
      ordersByStatus,
      totalRevenue,
      totalCommissionEarned: Math.round(totalCommissionEarned * 100) / 100,
      pendingVerifications,
      codCount,
      upiCount,
      pendingUpiCount,
      totalEnquiries: singleCount + bulkCount,
      singleEnquiries: singleCount,
      bulkEnquiries: bulkCount,
      totalActivity,
      newRegistrationsToday,
    },
    users: users.map((u) => ({
      id: u.id,
      phone: u.phone,
      full_name: u.full_name || "—",
      role: u.role,
      created_at: u.created_at,
    })),
    orders: orders.map((o) => {
      const prod = productMap.get(o.product_id);
      const art = artisanMap.get(o.artisan_id);
      const unitPrice = prod ? Number(prod.artisan_final_price ?? prod.price_min) || 0 : 0;
      return {
        id: o.id,
        order_number: o.order_number,
        product_title_en: prod?.title_en || o.product_id,
        product_title_kn: prod?.title_kn || o.product_id,
        category: prod?.category || "—",
        unit_price: unitPrice,
        artisan_name: art?.name || o.artisan_id,
        artisan_place: art?.place || "—",
        customer_name: o.customer_name || "Customer",
        customer_phone: o.customer_phone,
        quantity: Number(o.quantity) || 1,
        total_amount: Number(o.total_amount) || 0,
        status: o.status,
        payment_method: String(o.payment_method || "cod").toLowerCase(),
        payment_status: String(o.payment_status || "pending").toLowerCase(),
        upi_utr: o.upi_utr || null,
        paid_at: o.paid_at || null,
        cancellation_reason: o.cancellation_reason || null,
        cancelled_by: o.cancelled_by || null,
        cancelled_at: o.cancelled_at || null,
        admin_commission_amount: Number(o.admin_commission_amount) || 0,
        delivery_partner: o.delivery_partner || null,
        tracking_number: o.tracking_number || null,
        delivery_status: o.delivery_status || "packed",
        delivery_otp_verified: Boolean(o.delivery_otp_verified),
        created_at: o.created_at,
      };
    }),
    artisans: await Promise.all(
      artisans.map(async (a) => {
        let proofUrl: string | null = a.id_proof_url || null;
        if (supabase && proofUrl && proofUrl.startsWith("supabase-storage://product-documents/")) {
          const objectPath = proofUrl.replace("supabase-storage://product-documents/", "");
          const signed = await supabase.storage
            .from("product-documents")
            .createSignedUrl(objectPath, 3600);
          proofUrl = !signed.error && signed.data?.signedUrl ? signed.data.signedUrl : null;
        }
        return {
          id: a.id,
          name: a.name,
          phone: a.phone,
          place: a.place,
          craft: a.craft,
          verification_status: (a.verification_status || "pending") as VerificationStatus,
          verification_note: a.verification_note || null,
          id_proof_url: proofUrl,
          created_at: a.created_at,
        };
      })
    ),
    products: products.map((p) => {
      const bulkFriendly =
        p.id.includes("bulk") ||
        p.title_en.toLowerCase().includes("bulk") ||
        (p.price_min > 0 && p.price_min <= 350);
      return {
        id: p.id,
        title_en: p.title_en,
        artisan_name: artisanMap.get(p.artisan_id)?.name || p.artisan_id,
        price_min: p.price_min,
        price_max: p.price_max,
        artisan_final_price:
          p.artisan_final_price !== null && p.artisan_final_price !== undefined
            ? Number(p.artisan_final_price)
            : null,
        bulk_friendly: bulkFriendly,
        status: p.status,
        created_at: p.created_at,
      };
    }),
    enquiries: combinedEnquiries,
    activity: activity.map((row) => ({
      id: row.id,
      phone: row.phone,
      role: row.role,
      event_type: row.event_type,
      meta: scrubMeta(row.meta),
      created_at: row.created_at,
    })),
    ...(queryError ? { error: queryError } : {}),
  };
}
