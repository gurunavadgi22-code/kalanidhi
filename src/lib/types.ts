export type LanguageCode = "kn-IN" | "hi-IN" | "mr-IN" | "en-IN";

export type ProductStatus = "draft" | "published";
export type EnquiryStatus = "enquiry" | "confirmed";
export type BulkEnquiryStatus = "enquiry" | "quoted" | "confirmed" | "declined";
export type BulkUnit = "pieces" | "sets" | "meters";
export type UserRole = "artisan" | "customer";
export type OrderStatus =
  | "placed"
  | "confirmed"
  | "shipped"
  | "out_for_delivery"
  | "delivered";
export type ActivityRole = "artisan" | "buyer" | "admin";

export interface AppUser {
  id: string;
  phone: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  product_id: string;
  artisan_id: string;
  customer_phone: string;
  customer_name: string;
  quantity: number;
  total_amount: number;
  status: OrderStatus;
  delivery_address: string | null;
  delivery_lat: number | null;
  delivery_lng: number | null;
  likely_delivery_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderWithDetails extends Order {
  product?: Product;
  artisan?: Artisan;
}
export type ActivityEventType =
  | "register"
  | "login"
  | "enquiry"
  | "bulk_enquiry"
  | "product_published";

export interface ActivityLogEntry {
  id: string;
  phone: string;
  role: ActivityRole;
  event_type: ActivityEventType;
  meta: Record<string, unknown> | null;
  created_at: string;
}

export interface Category {
  id: string;
  name_kn: string;
  name_en: string;
  craft_type: string;
}

export interface Artisan {
  id: string;
  name: string;
  phone: string;
  place: string;
  craft: string;
  skills: string;
  experience: number;
  language_pref: LanguageCode;
  profile_photo_url: string;
  created_at?: string;
}

export interface PriceBreakdown {
  material_cost: number;
  labour_hours: number;
  labour_cost: number;
  similar_avg: number;
  margin_note?: string;
  explanation_en: string;
  explanation_kn: string;
}

export interface Product {
  id: string;
  artisan_id: string;
  title_kn: string;
  title_en: string;
  description_kn: string;
  description_en: string;
  category: string;
  price_min: number;
  price_max: number;
  price_breakdown: PriceBreakdown;
  images: string[];
  status: ProductStatus;
  material_cost?: number | null;
  labour_hours?: number | null;
  artisan_hourly_wage?: number | null;
  artisan_cost_price?: number | null;
  artisan_final_price?: number | null;
  ai_suggested_price_min?: number | null;
  ai_suggested_price_max?: number | null;
  created_at?: string;
}

export interface ProductWithArtisan extends Product {
  artisan?: Artisan;
  category_info?: Category;
}

export interface Enquiry {
  id: string;
  product_id: string;
  buyer_phone: string;
  message: string;
  status: EnquiryStatus;
  created_at: string;
}

export interface EnquiryWithProduct extends Enquiry {
  product?: Product;
  artisan?: Artisan;
}

export interface BulkEnquiry {
  id: string;
  product_id: string;
  artisan_id: string;
  buyer_phone: string;
  quantity: number;
  unit: BulkUnit;
  target_delivery_date?: string | null;
  note: string;
  status: BulkEnquiryStatus;
  created_at: string;
}

export interface BulkEnquiryWithProduct extends BulkEnquiry {
  product?: Product;
  artisan?: Artisan;
}

export interface CraftRecognitionResult {
  craft_name: string;
  category: string;
  colors: string[];
  materials: string[];
  motifs: string[];
  confidence: number;
  provider: "gemini" | "fallback";
}

export interface CatalogGenerationResult {
  title_kn: string;
  title_en: string;
  description_kn: string;
  description_en: string;
  category: string;
  tags: string[];
  price_min: number;
  price_max: number;
  price_breakdown: PriceBreakdown;
  provider: "groq" | "gemini" | "fallback";
  rate_limit_note?: string;
}
