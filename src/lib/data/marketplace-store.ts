import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { getSupabaseServerClient } from "@/lib/data/supabase";
import { listArtisans, listProducts, getProductById } from "@/lib/data/store";
import type { Product } from "@/lib/types";
import type {
  AccountRole,
  AddressRecord,
  ArtisanProfileExt,
  BulkOrderQuoteExt,
  BulkOrderRequestExt,
  BulkRequestStatus,
  CartItemExt,
  CoordinatorProfileExt,
  ExtendedOrder,
  ExtendedOrderStatus,
  InventoryRecord,
  NotificationRecord,
  OrderItemExt,
  OrderStatusEvent,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  PlatformSettings,
  ProfileRecord,
  PublicProfile,
  RefundRecord,
  ReviewRecord,
  ShipmentRecord,
  VerificationStatus,
  WishlistItemExt,
} from "@/lib/types-v2";
import type { LanguageCode } from "@/lib/types";

interface V2LocalStore {
  profiles: ProfileRecord[];
  artisan_profiles: ArtisanProfileExt[];
  coordinator_profiles: CoordinatorProfileExt[];
  inventory: InventoryRecord[];
  cart_items: Array<{ id: string; profile_id: string; product_id: string; quantity: number }>;
  wishlists: WishlistItemExt[];
  addresses: AddressRecord[];
  orders_v2: ExtendedOrder[];
  order_items: OrderItemExt[];
  order_history: OrderStatusEvent[];
  payments: PaymentRecord[];
  refunds: RefundRecord[];
  shipments: ShipmentRecord[];
  bulk_requests: BulkOrderRequestExt[];
  bulk_quotes: BulkOrderQuoteExt[];
  reviews: ReviewRecord[];
  notifications: NotificationRecord[];
  settings: PlatformSettings;
}

const LOCAL_FILE = path.join(process.cwd(), ".kalanidhi-local-store.json");

function defaultSettings(): PlatformSettings {
  return {
    cod_enabled: true,
    online_payments_enabled: Boolean(
      process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
    ),
    default_language: "kn-IN",
    supported_languages: ["kn-IN", "en-IN", "hi-IN", "mr-IN"],
    min_bulk_quantity: 10,
  };
}

function emptyV2(): V2LocalStore {
  return {
    profiles: [],
    artisan_profiles: [],
    coordinator_profiles: [],
    inventory: [],
    cart_items: [],
    wishlists: [],
    addresses: [],
    orders_v2: [],
    order_items: [],
    order_history: [],
    payments: [],
    refunds: [],
    shipments: [],
    bulk_requests: [],
    bulk_quotes: [],
    reviews: [],
    notifications: [],
    settings: defaultSettings(),
  };
}

function readRawJson(): Record<string, unknown> {
  try {
    if (existsSync(LOCAL_FILE)) {
      return JSON.parse(readFileSync(LOCAL_FILE, "utf-8")) as Record<string, unknown>;
    }
  } catch {
    // Ignore read error
  }
  return {};
}

function readV2(): V2LocalStore {
  const root = readRawJson();
  const base = emptyV2();
  const existing = (root.v2 || {}) as Partial<V2LocalStore>;
  return {
    ...base,
    ...existing,
    settings: { ...base.settings, ...(existing.settings || {}) },
  };
}

function writeV2(v2: V2LocalStore): void {
  try {
    const root = readRawJson();
    root.v2 = v2;
    writeFileSync(LOCAL_FILE, JSON.stringify(root, null, 2), "utf-8");
  } catch {
    // Serverless read-only FS fallback
  }
}

function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return error.code === "PGRST205" || error.code === "42P01";
}

function isUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

export function toPublicProfile(p: ProfileRecord): PublicProfile {
  const copy = { ...p };
  delete copy.password_hash;
  delete copy.reset_token_hash;
  delete copy.reset_token_expires_at;
  return copy;
}

export async function getV2StorageStatus(): Promise<{
  supabaseConfigured: boolean;
  migration004Ready: boolean;
  onlinePaymentConfigured: boolean;
  aiLlmConfigured: boolean;
  smtpConfigured: boolean;
  sarvamConfigured: boolean;
}> {
  const supabase = getSupabaseServerClient();
  let migration004Ready = false;
  if (supabase) {
    const { error } = await supabase.from("profiles").select("id").limit(1);
    migration004Ready = !error;
  }
  return {
    supabaseConfigured: Boolean(supabase),
    migration004Ready,
    onlinePaymentConfigured: Boolean(
      process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
    ),
    aiLlmConfigured: Boolean(process.env.GROQ_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim()),
    smtpConfigured: Boolean(process.env.SMTP_HOST?.trim() || process.env.RESEND_API_KEY?.trim()),
    sarvamConfigured: Boolean(process.env.SARVAM_API_KEY?.trim()),
  };
}

// ── PROFILES ──────────────────────────────────────────────────────────────

export async function syncLegacyUserPasswordHash(
  phone: string,
  passwordHash: string
): Promise<void> {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length < 10) return;
  const supabase = getSupabaseServerClient();
  if (!supabase) return;
  try {
    const { error } = await supabase
      .from("users")
      .update({ password_hash: passwordHash })
      .eq("phone", digits);
    if (error && !isMissingTableError(error)) {
      console.warn("[auth] legacy users.password_hash sync skipped:", error.message);
    }
  } catch {
    // Non-fatal if migration 009 has not been applied yet
  }
}

export async function findAllProfilesByPhone(phone: string): Promise<ProfileRecord[]> {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length < 10) return [];
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("phone", digits)
      .order("created_at", { ascending: false })
      .limit(20);
    if (!error && Array.isArray(data)) return data as ProfileRecord[];
  }
  return readV2().profiles.filter((p) => p.phone.replace(/\D/g, "").slice(-10) === digits);
}

export async function findLegacyUserByPhone(
  phone: string
): Promise<{
  id: string;
  phone: string;
  full_name: string;
  role: AccountRole;
  password_hash: string | null;
} | null> {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length < 10) return null;
  const supabase = getSupabaseServerClient();
  if (supabase) {
    let { data, error } = await supabase
      .from("users")
      .select("id,phone,full_name,role,password_hash")
      .eq("phone", digits)
      .order("created_at", { ascending: false })
      .limit(1);
    if (error && /password_hash/i.test(error.message || "")) {
      const retry = await supabase
        .from("users")
        .select("id,phone,full_name,role")
        .eq("phone", digits)
        .order("created_at", { ascending: false })
        .limit(1);
      error = retry.error;
      data = retry.data
        ? retry.data.map((r) => ({ ...r, password_hash: null }))
        : null;
    }
    if (!error && Array.isArray(data) && data.length > 0) {
      const row = data[0] as {
        id: string;
        phone: string;
        full_name?: string;
        role?: string;
        password_hash?: string | null;
      };
      return {
        id: row.id,
        phone: row.phone,
        full_name: row.full_name || "Kalaasetu User",
        role: row.role === "artisan" ? "artisan" : "customer",
        password_hash: row.password_hash ?? null,
      };
    }
  }
  return null;
}

export async function createProfileRecord(input: {
  full_name: string;
  email: string | null;
  phone: string;
  password_hash: string;
  role: AccountRole;
  preferred_language: LanguageCode;
  easy_mode?: boolean;
  id?: string;
}): Promise<{ profile: ProfileRecord | null; error?: string; code?: string }> {
  const now = new Date().toISOString();
  const cleanPhone = input.phone.replace(/\D/g, "").slice(-10);
  const cleanEmail = input.email ? input.email.trim().toLowerCase() : null;
  const record: ProfileRecord = {
    id: input.id && isUuid(input.id) ? input.id : randomUUID(),
    full_name: input.full_name.trim(),
    email: cleanEmail,
    phone: cleanPhone,
    password_hash: input.password_hash,
    role: input.role,
    preferred_language: input.preferred_language,
    easy_mode: Boolean(input.easy_mode),
    avatar_url: null,
    email_verified: false,
    is_active: true,
    created_at: now,
    updated_at: now,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    // Explicitly check duplicate phone/email because legacy backfilled tables may not have unique phone index
    const { data: existingPhone } = await supabase
      .from("profiles")
      .select("id")
      .eq("phone", cleanPhone)
      .limit(1);
    if (Array.isArray(existingPhone) && existingPhone.length > 0) {
      return {
        profile: null,
        code: "PHONE_EXISTS",
        error:
          "This mobile number is already registered. Please log in or use 'Forgot / Set Password' to set a password.",
      };
    }
    if (cleanEmail) {
      const { data: existingEmail } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", cleanEmail)
        .limit(1);
      if (Array.isArray(existingEmail) && existingEmail.length > 0) {
        return {
          profile: null,
          code: "EMAIL_EXISTS",
          error: "This email address is already registered. Please log in or reset your password.",
        };
      }
    }

    const { data, error } = await supabase.from("profiles").insert(record).select().single();
    if (!error && data) {
      await syncLegacyUserPasswordHash(cleanPhone, input.password_hash);
      return { profile: data as ProfileRecord };
    }
    if (error?.code === "23505") {
      const msg = (error.message || "").toLowerCase();
      return {
        profile: null,
        code: msg.includes("email") ? "EMAIL_EXISTS" : "PHONE_EXISTS",
        error: msg.includes("email")
          ? "This email address is already registered. Please log in or reset your password."
          : "This mobile number is already registered. Please log in or use 'Forgot / Set Password' to set a password.",
      };
    }
    if (!isMissingTableError(error)) {
      return { profile: null, error: error?.message || "Could not create profile." };
    }
  }

  const v2 = readV2();
  if (v2.profiles.some((p) => p.phone === cleanPhone)) {
    return {
      profile: null,
      code: "PHONE_EXISTS",
      error:
        "This mobile number is already registered. Please log in or use 'Forgot / Set Password' to set a password.",
    };
  }
  if (cleanEmail && v2.profiles.some((p) => p.email === cleanEmail)) {
    return {
      profile: null,
      code: "EMAIL_EXISTS",
      error: "This email address is already registered. Please log in or reset your password.",
    };
  }
  v2.profiles.unshift(record);
  writeV2(v2);
  return { profile: record };
}

export async function findProfileByIdentifier(identifier: string): Promise<ProfileRecord | null> {
  const raw = identifier.trim().toLowerCase();
  const digits = raw.replace(/\D/g, "").slice(-10);
  const isEmail = raw.includes("@");

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const col = isEmail ? "email" : "phone";
    const val = isEmail ? raw : digits;
    if (val) {
      // Use limit() instead of maybeSingle() so duplicate backfilled phones never cause PGRST116 errors
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq(col, val)
        .order("created_at", { ascending: false })
        .limit(10);

      if (!error && Array.isArray(data) && data.length > 0) {
        const rows = data as ProfileRecord[];
        // Prefer a row that already has a valid password_hash set
        const withHash = rows.find((r) => Boolean(r.password_hash && r.password_hash.trim()));
        return withHash || rows[0];
      }

      if (!error && !isEmail && digits.length === 10) {
        // Fallback check on legacy public.users so old OTP-only accounts are recognized cleanly
        const legacy = await findLegacyUserByPhone(digits);
        if (legacy) {
          return {
            id: legacy.id,
            full_name: legacy.full_name,
            email: null,
            phone: legacy.phone,
            password_hash: legacy.password_hash || undefined,
            role: legacy.role,
            preferred_language: "kn-IN",
            easy_mode: legacy.role === "artisan",
            avatar_url: null,
            email_verified: false,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
        }
        return null;
      }

      if (error && !isMissingTableError(error)) {
        console.warn("[auth] profiles lookup error:", error.message);
      }
    }
  }

  const v2 = readV2();
  const matches = v2.profiles.filter((p) => (isEmail ? p.email === raw : p.phone === digits));
  return matches.find((p) => Boolean(p.password_hash && p.password_hash.trim())) || matches[0] || null;
}

export async function getProfileById(id: string): Promise<ProfileRecord | null> {
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(id)) {
    const { data, error } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
    if (!error) return (data as ProfileRecord) || null;
  }
  return readV2().profiles.find((p) => p.id === id) || null;
}

export async function updateProfile(
  id: string,
  patch: Partial<
    Pick<
      ProfileRecord,
      | "full_name"
      | "preferred_language"
      | "easy_mode"
      | "role"
      | "is_active"
      | "email_verified"
      | "password_hash"
      | "reset_token_hash"
      | "reset_token_expires_at"
    >
  >
): Promise<ProfileRecord | null> {
  const now = new Date().toISOString();
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(id)) {
    const { data, error } = await supabase
      .from("profiles")
      .update({ ...patch, updated_at: now })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (!error && data) return data as ProfileRecord;
    if (!isMissingTableError(error) && !error) return null;
  }
  const v2 = readV2();
  const target = v2.profiles.find((p) => p.id === id);
  if (!target) return null;
  Object.assign(target, patch, { updated_at: now });
  writeV2(v2);
  return target;
}

export async function listAllProfiles(): Promise<PublicProfile[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) return (data as ProfileRecord[]).map(toPublicProfile);
  }
  return readV2().profiles.map(toPublicProfile);
}

export async function findProfileByResetTokenHash(hash: string): Promise<ProfileRecord | null> {
  const nowIso = new Date().toISOString();
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("reset_token_hash", hash)
      .gte("reset_token_expires_at", nowIso)
      .maybeSingle();
    if (!error) return (data as ProfileRecord) || null;
  }
  return (
    readV2().profiles.find(
      (p) => p.reset_token_hash === hash && (p.reset_token_expires_at || "") >= nowIso
    ) || null
  );
}

// ── ARTISAN & COORDINATOR PROFILES ────────────────────────────────────────

export async function upsertArtisanProfileExt(input: {
  profile_id: string | null;
  legacy_artisan_id?: string | null;
  shop_name: string;
  village: string;
  district: string;
  state: string;
  craft_specialty: string;
  bio?: string;
  experience_years?: number;
  verification_status?: VerificationStatus;
}): Promise<ArtisanProfileExt> {
  const now = new Date().toISOString();
  const record: ArtisanProfileExt = {
    id: randomUUID(),
    profile_id: input.profile_id,
    legacy_artisan_id: input.legacy_artisan_id ?? null,
    shop_name: input.shop_name,
    village: input.village,
    district: input.district || "Belagavi",
    state: input.state || "Karnataka",
    craft_specialty: input.craft_specialty,
    bio: input.bio || "",
    experience_years: Math.max(0, Math.round(Number(input.experience_years) || 0)),
    verification_status: input.verification_status || "pending",
    created_at: now,
    updated_at: now,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("artisan_profiles")
      .insert(record)
      .select()
      .maybeSingle();
    if (!error && data) return data as ArtisanProfileExt;
  }

  const v2 = readV2();
  const existing = v2.artisan_profiles.find(
    (a) =>
      (input.profile_id && a.profile_id === input.profile_id) ||
      (input.legacy_artisan_id && a.legacy_artisan_id === input.legacy_artisan_id)
  );
  if (existing) {
    Object.assign(existing, {
      shop_name: record.shop_name,
      village: record.village,
      district: record.district,
      state: record.state,
      craft_specialty: record.craft_specialty,
      bio: record.bio,
      experience_years: record.experience_years,
      updated_at: now,
    });
    writeV2(v2);
    return existing;
  }
  v2.artisan_profiles.unshift(record);
  writeV2(v2);
  return record;
}

export async function listArtisanProfilesExt(): Promise<ArtisanProfileExt[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("artisan_profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) return data as ArtisanProfileExt[];
  }
  return readV2().artisan_profiles;
}

export async function setArtisanVerification(
  id: string,
  status: VerificationStatus
): Promise<ArtisanProfileExt | null> {
  const now = new Date().toISOString();
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const col = isUuid(id) ? "id" : "legacy_artisan_id";
    const { data, error } = await supabase
      .from("artisan_profiles")
      .update({ verification_status: status, updated_at: now })
      .eq(col, id)
      .select()
      .maybeSingle();
    if (!error && data) return data as ArtisanProfileExt;
  }
  const v2 = readV2();
  const target = v2.artisan_profiles.find((a) => a.id === id || a.legacy_artisan_id === id);
  if (!target) return null;
  target.verification_status = status;
  target.updated_at = now;
  writeV2(v2);
  return target;
}

export async function getCoordinatorStats(profileId: string): Promise<CoordinatorProfileExt | null> {
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(profileId)) {
    const { data, error } = await supabase
      .from("coordinator_profiles")
      .select("*")
      .eq("profile_id", profileId)
      .maybeSingle();
    if (!error) return (data as CoordinatorProfileExt) || null;
  }
  return readV2().coordinator_profiles.find((c) => c.profile_id === profileId) || null;
}

export async function incrementCoordinatorCount(profileId: string, district = "Belagavi"): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(profileId)) {
    const existing = await getCoordinatorStats(profileId);
    if (!existing) {
      await supabase.from("coordinator_profiles").insert({
        profile_id: profileId,
        assigned_district: district,
        onboarded_count: 1,
        is_active: true,
      });
    } else {
      await supabase
        .from("coordinator_profiles")
        .update({ onboarded_count: existing.onboarded_count + 1 })
        .eq("profile_id", profileId);
    }
    return;
  }
  const v2 = readV2();
  let rec = v2.coordinator_profiles.find((c) => c.profile_id === profileId);
  if (!rec) {
    rec = {
      id: randomUUID(),
      profile_id: profileId,
      assigned_district: district,
      region_notes: "",
      onboarded_count: 1,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    v2.coordinator_profiles.push(rec);
  } else {
    rec.onboarded_count += 1;
  }
  writeV2(v2);
}

// ── INVENTORY ─────────────────────────────────────────────────────────────

export async function getInventory(productId: string): Promise<InventoryRecord> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("product_inventory")
      .select("*")
      .eq("product_id", productId)
      .maybeSingle();
    if (!error && data) return data as InventoryRecord;
  }
  const found = readV2().inventory.find((i) => i.product_id === productId);
  if (found) return found;
  return {
    product_id: productId,
    available_stock: 20,
    reserved_stock: 0,
    sold_quantity: 0,
    low_stock_threshold: 5,
    updated_at: new Date().toISOString(),
  };
}

export async function setProductStock(
  productId: string,
  availableStock: number,
  lowStockThreshold = 5
): Promise<InventoryRecord> {
  const safeStock = Math.max(0, Math.round(availableStock));
  const safeThreshold = Math.max(0, Math.round(lowStockThreshold));
  const now = new Date().toISOString();

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("product_inventory")
      .upsert(
        {
          product_id: productId,
          available_stock: safeStock,
          low_stock_threshold: safeThreshold,
          updated_at: now,
        },
        { onConflict: "product_id" }
      )
      .select()
      .maybeSingle();
    if (!error && data) return data as InventoryRecord;
  }

  const v2 = readV2();
  let rec = v2.inventory.find((i) => i.product_id === productId);
  if (!rec) {
    rec = {
      product_id: productId,
      available_stock: safeStock,
      reserved_stock: 0,
      sold_quantity: 0,
      low_stock_threshold: safeThreshold,
      updated_at: now,
    };
    v2.inventory.push(rec);
  } else {
    rec.available_stock = safeStock;
    rec.low_stock_threshold = safeThreshold;
    rec.updated_at = now;
  }
  writeV2(v2);
  return rec;
}

async function reserveStock(productId: string, qty: number): Promise<boolean> {
  if (qty <= 0) return false;
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.rpc("reserve_product_stock", {
      p_product_id: productId,
      p_qty: qty,
    });
    if (!error && typeof data === "boolean") return data;
  }

  const v2 = readV2();
  let rec = v2.inventory.find((i) => i.product_id === productId);
  if (!rec) {
    rec = {
      product_id: productId,
      available_stock: 20,
      reserved_stock: 0,
      sold_quantity: 0,
      low_stock_threshold: 5,
      updated_at: new Date().toISOString(),
    };
    v2.inventory.push(rec);
  }
  if (rec.available_stock < qty) return false;
  rec.available_stock -= qty;
  rec.reserved_stock += qty;
  rec.updated_at = new Date().toISOString();
  writeV2(v2);
  return true;
}

export async function listInventoryForProducts(productIds: string[]): Promise<InventoryRecord[]> {
  const supabase = getSupabaseServerClient();
  if (supabase && productIds.length > 0) {
    const { data, error } = await supabase
      .from("product_inventory")
      .select("*")
      .in("product_id", productIds);
    if (!error && data) {
      const map = new Map((data as InventoryRecord[]).map((r) => [r.product_id, r]));
      return productIds.map(
        (id) =>
          map.get(id) || {
            product_id: id,
            available_stock: 20,
            reserved_stock: 0,
            sold_quantity: 0,
            low_stock_threshold: 5,
            updated_at: new Date().toISOString(),
          }
      );
    }
  }
  return Promise.all(productIds.map((id) => getInventory(id)));
}

// ── CART & WISHLIST (Live Supabase `carts`, `cart_items`, `wishlists`) ────

async function getOrCreateCartId(profileId: string): Promise<string | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase || !isUuid(profileId)) return null;
  const { data: existing, error } = await supabase
    .from("carts")
    .select("id")
    .eq("profile_id", profileId)
    .maybeSingle();
  if (isMissingTableError(error)) return null;
  if (existing?.id) return existing.id as string;

  const { data: created, error: insErr } = await supabase
    .from("carts")
    .insert({ profile_id: profileId })
    .select("id")
    .maybeSingle();
  if (insErr || !created?.id) return null;
  return created.id as string;
}

export async function getCartItems(profileId: string): Promise<CartItemExt[]> {
  const allProducts = await listProducts();
  const prodMap = new Map(allProducts.map((p) => [p.id, p]));

  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(profileId)) {
    const cartId = await getOrCreateCartId(profileId);
    if (cartId) {
      const { data, error } = await supabase
        .from("cart_items")
        .select("id, product_id, quantity")
        .eq("cart_id", cartId);
      if (!error && data) {
        const items: CartItemExt[] = [];
        for (const row of data) {
          const inv = await getInventory(row.product_id as string);
          items.push({
            id: row.id as string,
            profile_id: profileId,
            product_id: row.product_id as string,
            quantity: Number(row.quantity) || 1,
            product: prodMap.get(row.product_id as string),
            available_stock: inv.available_stock,
          });
        }
        return items;
      }
    }
  }

  const raw = readV2().cart_items.filter((c) => c.profile_id === profileId);
  const items: CartItemExt[] = [];
  for (const row of raw) {
    const inv = await getInventory(row.product_id);
    items.push({
      ...row,
      product: prodMap.get(row.product_id),
      available_stock: inv.available_stock,
    });
  }
  return items;
}

export async function upsertCartItem(
  profileId: string,
  productId: string,
  quantity: number
): Promise<{ ok: boolean; error?: string; items: CartItemExt[] }> {
  const inv = await getInventory(productId);
  if (quantity > inv.available_stock) {
    return {
      ok: false,
      error: `Only ${inv.available_stock} items available in stock.`,
      items: await getCartItems(profileId),
    };
  }

  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(profileId)) {
    const cartId = await getOrCreateCartId(profileId);
    if (cartId) {
      if (quantity <= 0) {
        await supabase.from("cart_items").delete().eq("cart_id", cartId).eq("product_id", productId);
      } else {
        await supabase
          .from("cart_items")
          .upsert(
            { cart_id: cartId, product_id: productId, quantity },
            { onConflict: "cart_id,product_id" }
          );
      }
      return { ok: true, items: await getCartItems(profileId) };
    }
  }

  const v2 = readV2();
  const idx = v2.cart_items.findIndex(
    (c) => c.profile_id === profileId && c.product_id === productId
  );
  if (quantity <= 0) {
    if (idx >= 0) v2.cart_items.splice(idx, 1);
  } else if (idx >= 0) {
    v2.cart_items[idx].quantity = quantity;
  } else {
    v2.cart_items.push({ id: randomUUID(), profile_id: profileId, product_id: productId, quantity });
  }
  writeV2(v2);
  return { ok: true, items: await getCartItems(profileId) };
}

export async function clearCart(profileId: string): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(profileId)) {
    const cartId = await getOrCreateCartId(profileId);
    if (cartId) {
      await supabase.from("cart_items").delete().eq("cart_id", cartId);
      return;
    }
  }
  const v2 = readV2();
  v2.cart_items = v2.cart_items.filter((c) => c.profile_id !== profileId);
  writeV2(v2);
}

export async function getWishlistItems(profileId: string): Promise<WishlistItemExt[]> {
  const prods = await listProducts();
  const map = new Map(prods.map((p) => [p.id, p]));

  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(profileId)) {
    const { data, error } = await supabase
      .from("wishlists")
      .select("*")
      .eq("profile_id", profileId)
      .order("created_at", { ascending: false });
    if (!error && data) {
      return (data as WishlistItemExt[]).map((r) => ({ ...r, product: map.get(r.product_id) }));
    }
  }

  return readV2()
    .wishlists.filter((w) => w.profile_id === profileId)
    .map((r) => ({ ...r, product: map.get(r.product_id) }));
}

export async function toggleWishlistItem(
  profileId: string,
  productId: string
): Promise<{ wishlisted: boolean; items: WishlistItemExt[] }> {
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(profileId)) {
    const { data: existing, error } = await supabase
      .from("wishlists")
      .select("id")
      .eq("profile_id", profileId)
      .eq("product_id", productId)
      .maybeSingle();
    if (!isMissingTableError(error)) {
      if (existing?.id) {
        await supabase.from("wishlists").delete().eq("id", existing.id);
        return { wishlisted: false, items: await getWishlistItems(profileId) };
      }
      await supabase.from("wishlists").insert({ profile_id: profileId, product_id: productId });
      return { wishlisted: true, items: await getWishlistItems(profileId) };
    }
  }

  const v2 = readV2();
  const idx = v2.wishlists.findIndex(
    (w) => w.profile_id === profileId && w.product_id === productId
  );
  let wishlisted = false;
  if (idx >= 0) v2.wishlists.splice(idx, 1);
  else {
    v2.wishlists.unshift({
      id: randomUUID(),
      profile_id: profileId,
      product_id: productId,
      created_at: new Date().toISOString(),
    });
    wishlisted = true;
  }
  writeV2(v2);
  return { wishlisted, items: await getWishlistItems(profileId) };
}

// ── ADDRESSES (Live Supabase `addresses`) ─────────────────────────────────

export async function listAddresses(profileId: string): Promise<AddressRecord[]> {
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(profileId)) {
    const { data, error } = await supabase
      .from("addresses")
      .select("*")
      .eq("profile_id", profileId)
      .order("created_at", { ascending: false });
    if (!error && data) return data as AddressRecord[];
  }
  return readV2().addresses.filter((a) => a.profile_id === profileId);
}

export async function addAddress(
  profileId: string,
  input: Omit<AddressRecord, "id" | "profile_id" | "created_at">
): Promise<AddressRecord> {
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(profileId)) {
    if (input.is_default) {
      await supabase.from("addresses").update({ is_default: false }).eq("profile_id", profileId);
    }
    const { data, error } = await supabase
      .from("addresses")
      .insert({ ...input, profile_id: profileId })
      .select()
      .maybeSingle();
    if (!error && data) return data as AddressRecord;
  }

  const v2 = readV2();
  if (input.is_default || !v2.addresses.some((a) => a.profile_id === profileId)) {
    v2.addresses.forEach((a) => {
      if (a.profile_id === profileId) a.is_default = false;
    });
    input.is_default = true;
  }
  const rec: AddressRecord = {
    ...input,
    id: randomUUID(),
    profile_id: profileId,
    created_at: new Date().toISOString(),
  };
  v2.addresses.unshift(rec);
  writeV2(v2);
  return rec;
}

export async function deleteAddress(profileId: string, addressId: string): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(profileId) && isUuid(addressId)) {
    const { error } = await supabase
      .from("addresses")
      .delete()
      .eq("id", addressId)
      .eq("profile_id", profileId);
    if (!error) return true;
  }
  const v2 = readV2();
  const before = v2.addresses.length;
  v2.addresses = v2.addresses.filter((a) => !(a.profile_id === profileId && a.id === addressId));
  writeV2(v2);
  return v2.addresses.length < before;
}

// ── EXTENDED ORDERS, PAYMENTS, SHIPMENTS (Live Supabase first) ────────────

function newOrderNumber(prefix = "KS"): string {
  return `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;
}

async function hydrateOrdersSupabase(rawOrders: ExtendedOrder[]): Promise<ExtendedOrder[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase || rawOrders.length === 0) return rawOrders;
  const orderIds = rawOrders.map((o) => o.id);
  const [products, artisans, itemsRes, histRes, payRes, shipRes] = await Promise.all([
    listProducts(),
    listArtisans(),
    supabase.from("order_items").select("*").in("order_id", orderIds),
    supabase.from("order_status_history").select("*").in("order_id", orderIds).order("created_at", { ascending: false }),
    supabase.from("payments").select("*").in("order_id", orderIds),
    supabase.from("shipments").select("*").in("order_id", orderIds),
  ]);
  const pMap = new Map(products.map((p) => [p.id, p]));
  const aMap = new Map(artisans.map((a) => [a.id, a]));
  const items = (!itemsRes.error ? itemsRes.data || [] : []) as OrderItemExt[];
  const hist = (!histRes.error ? histRes.data || [] : []) as OrderStatusEvent[];
  const pays = (!payRes.error ? payRes.data || [] : []) as PaymentRecord[];
  const ships = (!shipRes.error ? shipRes.data || [] : []) as ShipmentRecord[];

  return rawOrders.map((o) => ({
    ...o,
    quantity: Number(o.quantity) || 1,
    total_amount: Number(o.total_amount) || 0,
    payment_method: o.payment_method || "COD",
    payment_status: o.payment_status || "PENDING",
    order_source: o.order_source || "SINGLE",
    items: items.filter((i) => i.order_id === o.id),
    history: hist.filter((h) => h.order_id === o.id),
    payment: pays.find((p) => p.order_id === o.id) || null,
    shipment: ships.find((s) => s.order_id === o.id) || null,
    product: pMap.get(o.product_id),
    artisan: aMap.get(o.artisan_id),
  }));
}

export async function placeExtendedOrder(input: {
  customer_profile_id: string | null;
  customer_name: string;
  customer_phone: string;
  items: Array<{ product_id: string; quantity: number; override_unit_price?: number }>;
  delivery_address: string;
  payment_method: PaymentMethod;
  order_source: "SINGLE" | "CART" | "BULK";
  idempotency_key?: string;
}): Promise<{ order?: ExtendedOrder; error?: string }> {
  if (input.items.length === 0) return { error: "No items provided for order." };

  const supabase = getSupabaseServerClient();
  // Check idempotency in live Supabase first
  if (supabase && input.idempotency_key) {
    const { data: dup, error } = await supabase
      .from("orders")
      .select("*")
      .eq("idempotency_key", input.idempotency_key)
      .maybeSingle();
    if (!error && dup) {
      const [hydrated] = await hydrateOrdersSupabase([dup as ExtendedOrder]);
      return { order: hydrated };
    }
  }

  const enrichedItems: Array<{ product: Product; quantity: number; unitPrice: number }> = [];
  for (const item of input.items) {
    const prod = await getProductById(item.product_id);
    if (!prod) return { error: `Product not found: ${item.product_id}` };
    const qty = Math.max(1, Math.round(item.quantity));
    const unitPrice =
      item.override_unit_price && item.override_unit_price > 0
        ? item.override_unit_price
        : Number(prod.artisan_final_price ?? prod.price_min) || 0;
    const reserved = await reserveStock(prod.id, qty);
    if (!reserved) return { error: `Insufficient stock for ${prod.title_en}.` };
    enrichedItems.push({ product: prod, quantity: qty, unitPrice });
  }

  const totalAmount = enrichedItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const totalQty = enrichedItems.reduce((sum, i) => sum + i.quantity, 0);
  const primary = enrichedItems[0].product;
  const now = new Date().toISOString();
  const likely = new Date();
  likely.setDate(likely.getDate() + (input.order_source === "BULK" ? 12 : 6));

  const orderId = randomUUID();
  const profileUuid =
    input.customer_profile_id && isUuid(input.customer_profile_id)
      ? input.customer_profile_id
      : null;

  const order: ExtendedOrder = {
    id: orderId,
    order_number: newOrderNumber(input.order_source === "BULK" ? "KSB" : "KS"),
    product_id: primary.id,
    artisan_id: primary.artisan_id,
    customer_profile_id: profileUuid,
    customer_phone: input.customer_phone,
    customer_name: input.customer_name,
    quantity: totalQty,
    total_amount: totalAmount,
    status: "placed",
    payment_method: input.payment_method,
    payment_status: "PENDING", // COD ALWAYS starts PENDING
    order_source: input.order_source,
    delivery_address: input.delivery_address,
    delivery_lat: null,
    delivery_lng: null,
    likely_delivery_date: likely.toISOString().slice(0, 10),
    tracking_number: null,
    courier_provider: null,
    cancel_reason: null,
    idempotency_key: input.idempotency_key || null,
    created_at: now,
    updated_at: now,
  };

  const orderItems: OrderItemExt[] = enrichedItems.map((i) => ({
    id: randomUUID(),
    order_id: orderId,
    product_id: i.product.id,
    artisan_id: i.product.artisan_id,
    title_snapshot: i.product.title_en,
    unit_price: i.unitPrice,
    quantity: i.quantity,
    line_total: i.unitPrice * i.quantity,
  }));

  const historyEvent: OrderStatusEvent = {
    id: randomUUID(),
    order_id: orderId,
    status: "placed",
    note: `Order placed via ${input.payment_method}. Payment status: PENDING.`,
    updated_by_role: "customer",
    created_at: now,
  };

  const payment: PaymentRecord = {
    id: randomUUID(),
    order_id: orderId,
    customer_profile_id: profileUuid,
    amount: totalAmount,
    currency: "INR",
    method: input.payment_method,
    provider: input.payment_method === "COD" ? "manual_cod" : "pending_gateway",
    status: "PENDING",
    transaction_id: null,
    idempotency_key: input.idempotency_key ? `pay-${input.idempotency_key}` : null,
    collected_at: null,
    created_at: now,
  };

  const shipment: ShipmentRecord = {
    id: randomUUID(),
    order_id: orderId,
    courier_provider: null,
    tracking_number: null,
    status: "pending",
    expected_delivery: order.likely_delivery_date,
    dispatched_at: null,
    delivered_at: null,
    updated_at: now,
  };

  if (supabase) {
    const { data: insertedOrder, error: oErr } = await supabase
      .from("orders")
      .insert(order)
      .select()
      .maybeSingle();
    if (!oErr && insertedOrder) {
      await Promise.all([
        supabase.from("order_items").insert(orderItems),
        supabase.from("order_status_history").insert(historyEvent),
        supabase.from("payments").insert(payment),
        supabase.from("shipments").insert(shipment),
        supabase.from("notifications").insert([
          {
            profile_id: profileUuid,
            phone: input.customer_phone,
            role: "customer",
            title: `Order ${order.order_number} placed`,
            body: `Your ${input.payment_method} order for ₹${totalAmount.toLocaleString("en-IN")} has been received.`,
            link: `/customer/orders/${orderId}/track`,
          },
          {
            profile_id: null,
            phone: null,
            role: "artisan",
            title: `New order ${order.order_number}`,
            body: `${input.customer_name} ordered ${totalQty} item(s) worth ₹${totalAmount.toLocaleString("en-IN")}.`,
            link: `/artisan/orders`,
          },
        ]),
      ]);
      const [hydrated] = await hydrateOrdersSupabase([insertedOrder as ExtendedOrder]);
      return { order: hydrated };
    }
  }

  // Local fallback only when migration 004 is not yet applied
  const latest = readV2();
  if (input.idempotency_key) {
    const dup = latest.orders_v2.find((o) => o.idempotency_key === input.idempotency_key);
    if (dup) return { order: dup };
  }
  latest.orders_v2.unshift(order);
  latest.order_items.push(...orderItems);
  latest.order_history.unshift(historyEvent);
  latest.payments.unshift(payment);
  latest.shipments.unshift(shipment);
  latest.notifications.unshift({
    id: randomUUID(),
    profile_id: input.customer_profile_id,
    phone: input.customer_phone,
    role: "customer",
    title: `Order ${order.order_number} placed`,
    body: `Your ${input.payment_method} order for ₹${totalAmount.toLocaleString("en-IN")} has been received.`,
    link: `/customer/orders/${orderId}/track`,
    is_read: false,
    created_at: now,
  });
  writeV2(latest);
  return { order: { ...order, items: orderItems, history: [historyEvent], payment, shipment } };
}

export async function listExtendedOrders(filters?: {
  customer_phone?: string;
  customer_profile_id?: string;
  artisan_id?: string;
}): Promise<ExtendedOrder[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    let q = supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (filters?.artisan_id) q = q.eq("artisan_id", filters.artisan_id);
    if (filters?.customer_phone && !filters?.customer_profile_id) {
      q = q.eq("customer_phone", filters.customer_phone);
    }
    const { data, error } = await q;
    if (!error && data) {
      let rows = data as ExtendedOrder[];
      if (filters?.customer_profile_id) {
        rows = rows.filter(
          (o) =>
            o.customer_profile_id === filters.customer_profile_id ||
            (filters.customer_phone && o.customer_phone === filters.customer_phone)
        );
      }
      return hydrateOrdersSupabase(rows);
    }
  }

  const v2 = readV2();
  const [products, artisans] = await Promise.all([listProducts(), listArtisans()]);
  const pMap = new Map(products.map((p) => [p.id, p]));
  const aMap = new Map(artisans.map((a) => [a.id, a]));
  let list = v2.orders_v2;
  if (filters?.customer_profile_id) {
    list = list.filter(
      (o) =>
        o.customer_profile_id === filters.customer_profile_id ||
        (filters.customer_phone && o.customer_phone === filters.customer_phone)
    );
  } else if (filters?.customer_phone) {
    list = list.filter((o) => o.customer_phone === filters.customer_phone);
  }
  if (filters?.artisan_id) list = list.filter((o) => o.artisan_id === filters.artisan_id);
  return list.map((o) => ({
    ...o,
    items: v2.order_items.filter((i) => i.order_id === o.id),
    history: v2.order_history
      .filter((h) => h.order_id === o.id)
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1)),
    payment: v2.payments.find((p) => p.order_id === o.id) || null,
    shipment: v2.shipments.find((s) => s.order_id === o.id) || null,
    product: pMap.get(o.product_id),
    artisan: aMap.get(o.artisan_id),
  }));
}

export async function getExtendedOrderById(id: string): Promise<ExtendedOrder | null> {
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(id)) {
    const { data, error } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
    if (!error && data) {
      const [hydrated] = await hydrateOrdersSupabase([data as ExtendedOrder]);
      return hydrated;
    }
  }
  const all = await listExtendedOrders();
  return all.find((o) => o.id === id) || null;
}

export async function transitionOrderStatus(input: {
  order_id: string;
  status: ExtendedOrderStatus;
  note?: string;
  updated_by_role: string;
  courier_provider?: string;
  tracking_number?: string;
  expected_delivery?: string;
}): Promise<ExtendedOrder | null> {
  const now = new Date().toISOString();
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(input.order_id)) {
    const patch: Record<string, unknown> = { status: input.status, updated_at: now };
    if (input.courier_provider) patch.courier_provider = input.courier_provider;
    if (input.tracking_number) patch.tracking_number = input.tracking_number;
    if (input.expected_delivery) patch.likely_delivery_date = input.expected_delivery;
    if (input.status === "cancelled" || input.status === "rejected") {
      patch.cancel_reason = input.note || null;
    }
    const { data: order, error } = await supabase
      .from("orders")
      .update(patch)
      .eq("id", input.order_id)
      .select()
      .maybeSingle();
    if (!error && order) {
      const shipPatch: Record<string, unknown> = { updated_at: now };
      if (input.courier_provider) shipPatch.courier_provider = input.courier_provider;
      if (input.tracking_number) shipPatch.tracking_number = input.tracking_number;
      if (input.expected_delivery) shipPatch.expected_delivery = input.expected_delivery;
      if (input.status === "shipped") {
        shipPatch.status = "dispatched";
        shipPatch.dispatched_at = now;
      } else if (input.status === "out_for_delivery") {
        shipPatch.status = "out_for_delivery";
      } else if (input.status === "delivered") {
        shipPatch.status = "delivered";
        shipPatch.delivered_at = now;
      }
      await Promise.all([
        supabase.from("shipments").update(shipPatch).eq("order_id", input.order_id),
        supabase.from("order_status_history").insert({
          order_id: input.order_id,
          status: input.status,
          note: input.note || `Status updated to ${input.status.replace(/_/g, " ")}.`,
          updated_by_role: input.updated_by_role,
          created_at: now,
        }),
        supabase.from("notifications").insert({
          profile_id: (order as ExtendedOrder).customer_profile_id || null,
          phone: (order as ExtendedOrder).customer_phone,
          role: "customer",
          title: `Order ${(order as ExtendedOrder).order_number}: ${input.status.replace(/_/g, " ")}`,
          body: input.note || `Status updated to ${input.status.replace(/_/g, " ")}.`,
          link: `/customer/orders/${input.order_id}/track`,
        }),
      ]);
      return getExtendedOrderById(input.order_id);
    }
  }

  const v2 = readV2();
  const order = v2.orders_v2.find((o) => o.id === input.order_id);
  if (!order) return null;
  order.status = input.status;
  order.updated_at = now;
  if (input.courier_provider) order.courier_provider = input.courier_provider;
  if (input.tracking_number) order.tracking_number = input.tracking_number;
  if (input.expected_delivery) order.likely_delivery_date = input.expected_delivery;
  v2.order_history.unshift({
    id: randomUUID(),
    order_id: order.id,
    status: input.status,
    note: input.note || `Status updated to ${input.status.replace(/_/g, " ")}.`,
    updated_by_role: input.updated_by_role,
    created_at: now,
  });
  writeV2(v2);
  return getExtendedOrderById(order.id);
}

export async function recordPaymentUpdate(input: {
  order_id: string;
  status: PaymentStatus;
  transaction_id?: string;
  provider?: string;
}): Promise<PaymentRecord | null> {
  const now = new Date().toISOString();
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(input.order_id)) {
    const payPatch: Record<string, unknown> = { status: input.status };
    if (input.transaction_id) payPatch.transaction_id = input.transaction_id;
    if (input.provider) payPatch.provider = input.provider;
    if (input.status === "PAID") payPatch.collected_at = now;

    const { data: payment, error } = await supabase
      .from("payments")
      .update(payPatch)
      .eq("order_id", input.order_id)
      .select()
      .maybeSingle();
    if (!error && payment) {
      await Promise.all([
        supabase.from("orders").update({ payment_status: input.status, updated_at: now }).eq("id", input.order_id),
        supabase.from("order_status_history").insert({
          order_id: input.order_id,
          status: "confirmed",
          note: `Payment updated to ${input.status}${input.transaction_id ? ` (Ref: ${input.transaction_id})` : ""}.`,
          updated_by_role: "admin",
        }),
      ]);
      return payment as PaymentRecord;
    }
  }

  const v2 = readV2();
  const order = v2.orders_v2.find((o) => o.id === input.order_id);
  const payment = v2.payments.find((p) => p.order_id === input.order_id);
  if (!order || !payment) return null;
  payment.status = input.status;
  if (input.transaction_id) payment.transaction_id = input.transaction_id;
  if (input.provider) payment.provider = input.provider;
  if (input.status === "PAID") payment.collected_at = now;
  order.payment_status = input.status;
  order.updated_at = now;
  writeV2(v2);
  return payment;
}

export async function listAllPayments(): Promise<PaymentRecord[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) return data as PaymentRecord[];
  }
  return readV2().payments;
}

// ── BULK REQUESTS & QUOTATIONS (Live Supabase first) ──────────────────────

export async function createBulkOrderRequest(input: {
  customer_profile_id: string | null;
  customer_name: string;
  customer_phone: string;
  product_id: string;
  quantity: number;
  unit: string;
  delivery_location: string;
  requirements: string;
  target_date?: string | null;
}): Promise<{ request?: BulkOrderRequestExt; error?: string }> {
  const prod = await getProductById(input.product_id);
  if (!prod) return { error: "Selected product not found." };
  const now = new Date().toISOString();
  const profileUuid =
    input.customer_profile_id && isUuid(input.customer_profile_id)
      ? input.customer_profile_id
      : null;

  const req: BulkOrderRequestExt = {
    id: randomUUID(),
    request_number: `BLK-${Math.floor(10000 + Math.random() * 90000)}`,
    customer_profile_id: profileUuid,
    customer_name: input.customer_name,
    customer_phone: input.customer_phone,
    product_id: prod.id,
    artisan_id: prod.artisan_id,
    quantity: Math.max(10, Math.round(input.quantity)),
    unit: input.unit || "pieces",
    delivery_location: input.delivery_location,
    requirements: input.requirements,
    target_date: input.target_date || null,
    status: "requested",
    created_at: now,
    updated_at: now,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("bulk_order_requests")
      .insert(req)
      .select()
      .maybeSingle();
    if (!error && data) {
      await supabase.from("notifications").insert({
        profile_id: null,
        phone: null,
        role: "artisan",
        title: `New Bulk Request ${req.request_number}`,
        body: `${req.customer_name} requested ${req.quantity} ${req.unit} of ${prod.title_en}.`,
        link: "/artisan/bulk-orders",
      });
      return { request: data as BulkOrderRequestExt };
    }
  }

  const v2 = readV2();
  v2.bulk_requests.unshift(req);
  v2.notifications.unshift({
    id: randomUUID(),
    profile_id: null,
    phone: null,
    role: "artisan",
    title: `New Bulk Request ${req.request_number}`,
    body: `${req.customer_name} requested ${req.quantity} ${req.unit} of ${prod.title_en}.`,
    link: "/artisan/bulk-orders",
    is_read: false,
    created_at: now,
  });
  writeV2(v2);
  return { request: req };
}

export async function listBulkOrderRequests(filters?: {
  customer_phone?: string;
  customer_profile_id?: string;
  artisan_id?: string;
}): Promise<BulkOrderRequestExt[]> {
  const [products, artisans] = await Promise.all([listProducts(), listArtisans()]);
  const pMap = new Map(products.map((p) => [p.id, p]));
  const aMap = new Map(artisans.map((a) => [a.id, a]));

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const [reqRes, quoteRes] = await Promise.all([
      supabase.from("bulk_order_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("bulk_order_quotes").select("*").order("created_at", { ascending: false }),
    ]);
    if (!reqRes.error && reqRes.data) {
      let rows = reqRes.data as BulkOrderRequestExt[];
      const quotes = (!quoteRes.error ? quoteRes.data || [] : []) as BulkOrderQuoteExt[];
      if (filters?.customer_profile_id) {
        rows = rows.filter(
          (r) =>
            r.customer_profile_id === filters.customer_profile_id ||
            (filters.customer_phone && r.customer_phone === filters.customer_phone)
        );
      } else if (filters?.customer_phone) {
        rows = rows.filter((r) => r.customer_phone === filters.customer_phone);
      }
      if (filters?.artisan_id) rows = rows.filter((r) => r.artisan_id === filters.artisan_id);
      return rows.map((r) => ({
        ...r,
        product: pMap.get(r.product_id),
        artisan: aMap.get(r.artisan_id),
        quotes: quotes.filter((q) => q.request_id === r.id),
      }));
    }
  }

  const v2 = readV2();
  let rows = v2.bulk_requests;
  if (filters?.customer_profile_id) {
    rows = rows.filter(
      (r) =>
        r.customer_profile_id === filters.customer_profile_id ||
        (filters.customer_phone && r.customer_phone === filters.customer_phone)
    );
  } else if (filters?.customer_phone) {
    rows = rows.filter((r) => r.customer_phone === filters.customer_phone);
  }
  if (filters?.artisan_id) rows = rows.filter((r) => r.artisan_id === filters.artisan_id);
  return rows.map((r) => ({
    ...r,
    product: pMap.get(r.product_id),
    artisan: aMap.get(r.artisan_id),
    quotes: v2.bulk_quotes.filter((q) => q.request_id === r.id),
  }));
}

export async function getBulkOrderRequestById(id: string): Promise<BulkOrderRequestExt | null> {
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(id)) {
    const { data, error } = await supabase
      .from("bulk_order_requests")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!error && data) return data as BulkOrderRequestExt;
  }
  const v2 = readV2();
  return v2.bulk_requests.find((r) => r.id === id) || null;
}

export async function sendBulkQuote(input: {
  request_id: string;
  artisan_id: string;
  unit_price: number;
  delivery_charge: number;
  production_days: number;
  valid_until: string;
  terms_note: string;
}): Promise<{ quote?: BulkOrderQuoteExt; error?: string }> {
  const now = new Date().toISOString();
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(input.request_id)) {
    const { data: req, error: rErr } = await supabase
      .from("bulk_order_requests")
      .select("*")
      .eq("id", input.request_id)
      .maybeSingle();
    if (!rErr && req) {
      await supabase
        .from("bulk_order_quotes")
        .update({ status: "superseded" })
        .eq("request_id", input.request_id)
        .eq("status", "sent");
      const total = Number(req.quantity) * input.unit_price + Math.max(0, input.delivery_charge);
      const quote: BulkOrderQuoteExt = {
        id: randomUUID(),
        request_id: input.request_id,
        artisan_id: input.artisan_id,
        unit_price: input.unit_price,
        delivery_charge: Math.max(0, input.delivery_charge),
        total_amount: total,
        production_days: Math.max(1, Math.round(input.production_days)),
        valid_until: input.valid_until,
        terms_note: input.terms_note,
        status: "sent",
        created_at: now,
      };
      const { data: saved } = await supabase
        .from("bulk_order_quotes")
        .insert(quote)
        .select()
        .maybeSingle();
      await supabase
        .from("bulk_order_requests")
        .update({ status: "quoted", updated_at: now })
        .eq("id", input.request_id);
      await supabase.from("notifications").insert({
        profile_id: (req as BulkOrderRequestExt).customer_profile_id,
        phone: (req as BulkOrderRequestExt).customer_phone,
        role: "customer",
        title: `Quotation received for ${(req as BulkOrderRequestExt).request_number}`,
        body: `Artisan quoted ₹${total.toLocaleString("en-IN")} (${quote.production_days} days).`,
        link: "/customer/bulk-orders",
      });
      return { quote: (saved as BulkOrderQuoteExt) || quote };
    }
  }

  const v2 = readV2();
  const req = v2.bulk_requests.find((r) => r.id === input.request_id);
  if (!req) return { error: "Bulk request not found." };
  v2.bulk_quotes.forEach((q) => {
    if (q.request_id === req.id && q.status === "sent") q.status = "superseded";
  });
  const total = req.quantity * input.unit_price + Math.max(0, input.delivery_charge);
  const quote: BulkOrderQuoteExt = {
    id: randomUUID(),
    request_id: req.id,
    artisan_id: input.artisan_id,
    unit_price: input.unit_price,
    delivery_charge: Math.max(0, input.delivery_charge),
    total_amount: total,
    production_days: Math.max(1, Math.round(input.production_days)),
    valid_until: input.valid_until,
    terms_note: input.terms_note,
    status: "sent",
    created_at: now,
  };
  v2.bulk_quotes.unshift(quote);
  req.status = "quoted";
  req.updated_at = now;
  writeV2(v2);
  return { quote };
}

export async function respondToBulkQuote(input: {
  request_id: string;
  action: "accept" | "reject" | "revision";
  note?: string;
}): Promise<{ status: BulkRequestStatus; order?: ExtendedOrder; error?: string }> {
  const now = new Date().toISOString();
  const supabase = getSupabaseServerClient();
  if (supabase && isUuid(input.request_id)) {
    const { data: req, error } = await supabase
      .from("bulk_order_requests")
      .select("*")
      .eq("id", input.request_id)
      .maybeSingle();
    if (!error && req) {
      const r = req as BulkOrderRequestExt;
      const { data: quote } = await supabase
        .from("bulk_order_quotes")
        .select("*")
        .eq("request_id", input.request_id)
        .eq("status", "sent")
        .maybeSingle();

      if (input.action === "reject") {
        await supabase.from("bulk_order_requests").update({ status: "rejected", updated_at: now }).eq("id", input.request_id);
        if (quote) await supabase.from("bulk_order_quotes").update({ status: "rejected" }).eq("id", quote.id);
        return { status: "rejected" };
      }
      if (input.action === "revision") {
        await supabase
          .from("bulk_order_requests")
          .update({
            status: "revision_requested",
            requirements: input.note ? `${r.requirements} | Revision: ${input.note}` : r.requirements,
            updated_at: now,
          })
          .eq("id", input.request_id);
        return { status: "revision_requested" };
      }
      if (!quote) return { status: r.status, error: "No active quotation to accept." };
      await supabase.from("bulk_order_quotes").update({ status: "accepted" }).eq("id", quote.id);
      await supabase.from("bulk_order_requests").update({ status: "converted", updated_at: now }).eq("id", input.request_id);
      const created = await placeExtendedOrder({
        customer_profile_id: r.customer_profile_id,
        customer_name: r.customer_name,
        customer_phone: r.customer_phone,
        items: [
          {
            product_id: r.product_id,
            quantity: r.quantity,
            override_unit_price: Math.round((Number(quote.total_amount) / r.quantity) * 100) / 100,
          },
        ],
        delivery_address: r.delivery_location,
        payment_method: "COD",
        order_source: "BULK",
        idempotency_key: `bulk-accept-${quote.id}`,
      });
      if (created.error) return { status: "accepted", error: created.error };
      return { status: "converted", order: created.order };
    }
  }

  const v2 = readV2();
  const req = v2.bulk_requests.find((r) => r.id === input.request_id);
  if (!req) return { status: "rejected", error: "Bulk request not found." };
  const quote = v2.bulk_quotes.find((q) => q.request_id === req.id && q.status === "sent");
  if (input.action === "reject") {
    req.status = "rejected";
    req.updated_at = now;
    if (quote) quote.status = "rejected";
    writeV2(v2);
    return { status: "rejected" };
  }
  if (input.action === "revision") {
    req.status = "revision_requested";
    req.updated_at = now;
    writeV2(v2);
    return { status: "revision_requested" };
  }
  if (!quote) return { status: req.status, error: "No active quotation to accept." };
  quote.status = "accepted";
  req.status = "converted";
  req.updated_at = now;
  writeV2(v2);
  const created = await placeExtendedOrder({
    customer_profile_id: req.customer_profile_id,
    customer_name: req.customer_name,
    customer_phone: req.customer_phone,
    items: [
      {
        product_id: req.product_id,
        quantity: req.quantity,
        override_unit_price: Math.round((quote.total_amount / req.quantity) * 100) / 100,
      },
    ],
    delivery_address: req.delivery_location,
    payment_method: "COD",
    order_source: "BULK",
    idempotency_key: `bulk-accept-${quote.id}`,
  });
  return created.error ? { status: "accepted", error: created.error } : { status: "converted", order: created.order };
}

// ── REVIEWS, NOTIFICATIONS & SETTINGS (Live Supabase first) ───────────────

export async function listReviewsForProduct(productId: string): Promise<ReviewRecord[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    if (!error && data) return data as ReviewRecord[];
  }
  return readV2().reviews.filter((r) => r.product_id === productId);
}

export async function createReview(input: {
  product_id: string;
  customer_profile_id: string | null;
  customer_name: string;
  rating: number;
  comment: string;
}): Promise<ReviewRecord> {
  const profileUuid =
    input.customer_profile_id && isUuid(input.customer_profile_id)
      ? input.customer_profile_id
      : null;

  const supabase = getSupabaseServerClient();
  if (supabase) {
    let verified = false;
    if (profileUuid) {
      const { data: ord } = await supabase
        .from("orders")
        .select("id")
        .eq("customer_profile_id", profileUuid)
        .eq("product_id", input.product_id)
        .eq("status", "delivered")
        .limit(1);
      verified = Boolean(ord && ord.length > 0);
    }
    const { data, error } = await supabase
      .from("reviews")
      .insert({
        product_id: input.product_id,
        customer_profile_id: profileUuid,
        customer_name: input.customer_name,
        rating: Math.min(5, Math.max(1, Math.round(input.rating))),
        comment: input.comment,
        verified_purchase: verified,
      })
      .select()
      .maybeSingle();
    if (!error && data) return data as ReviewRecord;
  }

  const v2 = readV2();
  const rec: ReviewRecord = {
    id: randomUUID(),
    product_id: input.product_id,
    customer_profile_id: input.customer_profile_id,
    customer_name: input.customer_name,
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    comment: input.comment,
    verified_purchase: false,
    created_at: new Date().toISOString(),
  };
  v2.reviews.unshift(rec);
  writeV2(v2);
  return rec;
}

export async function listNotifications(filters: {
  profile_id?: string;
  phone?: string;
  role?: string;
}): Promise<NotificationRecord[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (!error && data) {
      return (data as NotificationRecord[])
        .filter(
          (n) =>
            (filters.profile_id && n.profile_id === filters.profile_id) ||
            (filters.phone && n.phone === filters.phone) ||
            (filters.role && n.role === filters.role)
        )
        .slice(0, 40);
    }
  }
  return readV2()
    .notifications.filter(
      (n) =>
        (filters.profile_id && n.profile_id === filters.profile_id) ||
        (filters.phone && n.phone === filters.phone) ||
        (filters.role && n.role === filters.role)
    )
    .slice(0, 40);
}

export async function getPlatformSettings(): Promise<PlatformSettings> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase.from("platform_settings").select("key, value");
    if (!error && data && data.length > 0) {
      const base = defaultSettings();
      for (const row of data) {
        if (row.key === "cod_enabled") base.cod_enabled = Boolean(row.value);
        if (row.key === "online_payments_enabled") base.online_payments_enabled = Boolean(row.value);
        if (row.key === "min_bulk_quantity") base.min_bulk_quantity = Number(row.value) || 10;
        if (row.key === "default_language" && typeof row.value === "string") {
          base.default_language = row.value as LanguageCode;
        }
      }
      return base;
    }
  }
  return readV2().settings;
}

export async function updatePlatformSettings(
  patch: Partial<PlatformSettings>
): Promise<PlatformSettings> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const entries = Object.entries(patch).map(([key, value]) => ({
      key,
      value,
      updated_at: new Date().toISOString(),
    }));
    if (entries.length > 0) {
      const { error } = await supabase
        .from("platform_settings")
        .upsert(entries, { onConflict: "key" });
      if (!error) return getPlatformSettings();
    }
  }
  const v2 = readV2();
  v2.settings = { ...v2.settings, ...patch };
  writeV2(v2);
  return v2.settings;
}

export async function getEcosystemSummary() {
  const [profiles, artisanExts, legacyArtisans, products, orders, bulkRequests, payments, storage] =
    await Promise.all([
      listAllProfiles(),
      listArtisanProfilesExt(),
      listArtisans(),
      listProducts(),
      listExtendedOrders(),
      listBulkOrderRequests(),
      listAllPayments(),
      getV2StorageStatus(),
    ]);

  const totalSales = orders
    .filter((o) => !["cancelled", "rejected", "refunded"].includes(o.status))
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const paidSales = payments
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const codPending = payments
    .filter((p) => p.method === "COD" && p.status === "PENDING")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return {
    storage,
    counts: {
      customers: profiles.filter((p) => p.role === "customer").length,
      artisans: Math.max(legacyArtisans.length, artisanExts.length),
      coordinators: profiles.filter((p) => p.role === "coordinator").length,
      products: products.length,
      orders: orders.length,
      bulkRequests: bulkRequests.length,
      pendingVerifications: artisanExts.filter((a) => a.verification_status === "pending").length,
    },
    sales: {
      totalOrderValue: totalSales,
      paidCollected: paidSales,
      codPending,
    },
  };
}
