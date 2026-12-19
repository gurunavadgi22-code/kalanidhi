import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type {
  ActivityEventType,
  ActivityLogEntry,
  ActivityRole,
  Artisan,
  BulkEnquiry,
  BulkEnquiryStatus,
  BulkEnquiryWithProduct,
  BulkUnit,
  Category,
  Enquiry,
  EnquiryStatus,
  EnquiryWithProduct,
  Product,
  ProductWithArtisan,
} from "@/lib/types";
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
    if (!error && data) return data as Artisan[];
  }
  return readLocalDb().artisans;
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
      return { artisan: artisan as Artisan, products: (products || []) as Product[] };
    }
  }
  const db = readLocalDb();
  const artisan = db.artisans.find((a) => a.id === id) || null;
  const products = artisan ? db.products.filter((p) => p.artisan_id === artisan.id && p.status === "published") : [];
  return { artisan, products };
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
    if (!error && data) return data as Artisan;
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

  const artisanMap = new Map(artisans.map((a) => [a.id, a]));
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
        artisan: (artisan as Artisan) || undefined,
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
    const { data, error } = await supabase.from("products").insert(record).select().single();
    if (!error && data) return data as Product;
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
  const artisanMap = new Map(artisans.map((a) => [a.id, a]));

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
  const artisanMap = new Map(artisans.map((a) => [a.id, a]));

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
    totalProducts: number;
    totalEnquiries: number;
    singleEnquiries: number;
    bulkEnquiries: number;
    totalActivity: number;
    newRegistrationsToday: number;
  };
  artisans: Array<{
    id: string;
    name: string;
    phone: string;
    place: string;
    craft: string;
    created_at?: string;
  }>;
  products: Array<{
    id: string;
    title_en: string;
    artisan_name: string;
    price_min: number;
    price_max: number;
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
  let totalArtisans = 0;
  let totalProducts = 0;
  let singleCount = 0;
  let bulkCount = 0;
  let totalActivity = 0;
  let storeStatus: "connected" | "local-fallback" = "local-fallback";
  let queryError: string | undefined;

  if (supabase) {
    storeStatus = "connected";
    const [aRes, pRes, eRes, bRes, lRes] = await Promise.all([
      supabase.from("artisans").select("id,name,phone,place,craft,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(500),
      supabase.from("products").select("id,artisan_id,title_en,price_min,price_max,status,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(500),
      supabase.from("enquiries").select("id,product_id,buyer_phone,status,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(500),
      supabase.from("bulk_enquiries").select("id,product_id,buyer_phone,quantity,status,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(500),
      supabase.from("activity_log").select("id,phone,role,event_type,meta,created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(500),
    ]);

    const errors = [aRes.error, pRes.error, eRes.error, bRes.error, lRes.error]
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

    totalArtisans = artisans.length;
    totalProducts = products.length;
    singleCount = enquiries.length;
    bulkCount = bulkEnquiries.length;
    totalActivity = activity.length;
  }

  const artisanNameMap = new Map(artisans.map((a) => [a.id, a.name]));
  const productTitleMap = new Map(products.map((p) => [p.id, p.title_en]));

  const combinedEnquiries = [
    ...enquiries.map((e) => ({
      id: e.id,
      kind: "single" as const,
      phone: e.buyer_phone,
      product_title: productTitleMap.get(e.product_id) || e.product_id,
      quantity: null,
      status: e.status,
      created_at: e.created_at,
    })),
    ...bulkEnquiries.map((b) => ({
      id: b.id,
      kind: "bulk" as const,
      phone: b.buyer_phone,
      product_title: productTitleMap.get(b.product_id) || b.product_id,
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
      totalProducts,
      totalEnquiries: singleCount + bulkCount,
      singleEnquiries: singleCount,
      bulkEnquiries: bulkCount,
      totalActivity,
      newRegistrationsToday,
    },
    artisans: artisans.map((a) => ({
      id: a.id,
      name: a.name,
      phone: a.phone,
      place: a.place,
      craft: a.craft,
      created_at: a.created_at,
    })),
    products: products.map((p) => ({
      id: p.id,
      title_en: p.title_en,
      artisan_name: artisanNameMap.get(p.artisan_id) || p.artisan_id,
      price_min: p.price_min,
      price_max: p.price_max,
      status: p.status,
      created_at: p.created_at,
    })),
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
