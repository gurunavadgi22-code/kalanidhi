import type { LanguageCode, Product, Artisan } from "@/lib/types";

export type AccountRole = "customer" | "artisan" | "coordinator" | "admin";

export type ExtendedOrderStatus =
  | "placed"
  | "confirmed"
  | "preparing"
  | "ready_for_dispatch"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "rejected"
  | "cancelled"
  | "return_requested"
  | "returned"
  | "refunded";

export type PaymentMethod = "COD" | "ONLINE";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type VerificationStatus = "pending" | "verified" | "rejected";
export type BulkRequestStatus =
  | "requested"
  | "quoted"
  | "revision_requested"
  | "accepted"
  | "rejected"
  | "converted";

export interface ProfileRecord {
  id: string;
  full_name: string;
  email: string | null;
  phone: string;
  password_hash?: string | null;
  role: AccountRole;
  preferred_language: LanguageCode;
  easy_mode: boolean;
  avatar_url?: string | null;
  email_verified: boolean;
  is_active: boolean;
  reset_token_hash?: string | null;
  reset_token_expires_at?: string | null;
  created_at: string;
  updated_at: string;
}

export type PublicProfile = Omit<
  ProfileRecord,
  "password_hash" | "reset_token_hash" | "reset_token_expires_at"
>;

export interface ArtisanProfileExt {
  id: string;
  profile_id: string | null;
  legacy_artisan_id: string | null;
  shop_name: string;
  village: string;
  district: string;
  state: string;
  craft_specialty: string;
  bio: string;
  experience_years: number;
  verification_status: VerificationStatus;
  upi_note?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CoordinatorProfileExt {
  id: string;
  profile_id: string;
  assigned_district: string;
  region_notes: string;
  onboarded_count: number;
  is_active: boolean;
  created_at: string;
}

export interface InventoryRecord {
  product_id: string;
  available_stock: number;
  reserved_stock: number;
  sold_quantity: number;
  low_stock_threshold: number;
  updated_at: string;
}

export interface CartItemExt {
  id: string;
  profile_id: string;
  product_id: string;
  quantity: number;
  product?: Product;
  available_stock?: number;
}

export interface WishlistItemExt {
  id: string;
  profile_id: string;
  product_id: string;
  created_at: string;
  product?: Product;
}

export interface AddressRecord {
  id: string;
  profile_id: string;
  label: string;
  recipient_name: string;
  phone: string;
  village: string;
  street: string;
  district: string;
  state: string;
  pincode: string;
  is_default: boolean;
  created_at: string;
}

export interface OrderItemExt {
  id: string;
  order_id: string;
  product_id: string;
  artisan_id: string;
  title_snapshot: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface OrderStatusEvent {
  id: string;
  order_id: string;
  status: ExtendedOrderStatus;
  note: string;
  updated_by_role: string;
  created_at: string;
}

export interface PaymentRecord {
  id: string;
  order_id: string;
  customer_profile_id: string | null;
  amount: number;
  currency: "INR";
  method: PaymentMethod;
  provider: string;
  status: PaymentStatus;
  transaction_id: string | null;
  idempotency_key: string | null;
  collected_at: string | null;
  created_at: string;
}

export interface RefundRecord {
  id: string;
  payment_id: string;
  order_id: string;
  amount: number;
  reason: string;
  status: "requested" | "approved" | "processed" | "rejected";
  created_at: string;
}

export interface ShipmentRecord {
  id: string;
  order_id: string;
  courier_provider: string | null;
  tracking_number: string | null;
  status: "pending" | "dispatched" | "in_transit" | "out_for_delivery" | "delivered";
  expected_delivery: string | null;
  dispatched_at: string | null;
  delivered_at: string | null;
  updated_at: string;
}

export interface ExtendedOrder {
  id: string;
  order_number: string;
  product_id: string;
  artisan_id: string;
  customer_profile_id: string | null;
  customer_phone: string;
  customer_name: string;
  quantity: number;
  total_amount: number;
  status: ExtendedOrderStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_source: "SINGLE" | "CART" | "BULK";
  delivery_address: string | null;
  delivery_lat: number | null;
  delivery_lng: number | null;
  likely_delivery_date: string | null;
  tracking_number: string | null;
  courier_provider: string | null;
  cancel_reason: string | null;
  idempotency_key: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItemExt[];
  history?: OrderStatusEvent[];
  payment?: PaymentRecord | null;
  shipment?: ShipmentRecord | null;
  product?: Product;
  artisan?: Artisan;
}

export interface BulkOrderRequestExt {
  id: string;
  request_number: string;
  customer_profile_id: string | null;
  customer_name: string;
  customer_phone: string;
  product_id: string;
  artisan_id: string;
  quantity: number;
  unit: string;
  delivery_location: string;
  requirements: string;
  target_date: string | null;
  status: BulkRequestStatus;
  created_at: string;
  updated_at: string;
  product?: Product;
  artisan?: Artisan;
  quotes?: BulkOrderQuoteExt[];
}

export interface BulkOrderQuoteExt {
  id: string;
  request_id: string;
  artisan_id: string;
  unit_price: number;
  delivery_charge: number;
  total_amount: number;
  production_days: number;
  valid_until: string;
  terms_note: string;
  status: "sent" | "accepted" | "rejected" | "superseded";
  created_at: string;
}

export interface ReviewRecord {
  id: string;
  product_id: string;
  customer_profile_id: string | null;
  customer_name: string;
  rating: number;
  comment: string;
  verified_purchase: boolean;
  created_at: string;
}

export interface NotificationRecord {
  id: string;
  profile_id: string | null;
  phone: string | null;
  role: string | null;
  title: string;
  body: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export interface AIConversationMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  intent?: string | null;
  links?: Array<{ label: string; href: string }>;
  requiresConfirmation?: boolean;
  created_at: string;
}

export interface PlatformSettings {
  cod_enabled: boolean;
  online_payments_enabled: boolean;
  default_language: LanguageCode;
  supported_languages: LanguageCode[];
  min_bulk_quantity: number;
}
