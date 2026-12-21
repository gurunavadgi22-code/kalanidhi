-- Migration 004: Complete Kalaasetu Marketplace Schema (Supabase PostgreSQL)
-- Preserves all existing v1 tables (categories, artisans, products, enquiries, bulk_enquiries, activity_log, users, orders).
-- Run this script in the Supabase SQL Editor after 002 and 003.

create extension if not exists "pgcrypto";

-- 1. PROFILES (extends auth/app accounts with role, language, easy_mode)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null check (char_length(trim(full_name)) >= 2 and full_name !~ '^[0-9\s]+$'),
  email text unique,
  phone text unique not null,
  password_hash text,
  role text not null default 'customer' check (role in ('customer', 'artisan', 'coordinator', 'admin')),
  preferred_language text not null default 'kn-IN' check (preferred_language in ('kn-IN', 'en-IN', 'hi-IN', 'mr-IN')),
  easy_mode boolean not null default false,
  avatar_url text,
  email_verified boolean not null default false,
  is_active boolean not null default true,
  reset_token_hash text,
  reset_token_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_profiles_phone on public.profiles(phone);
create index if not exists idx_profiles_email on public.profiles(email);
create index if not exists idx_profiles_role on public.profiles(role);

-- 2. ARTISAN_PROFILES
create table if not exists public.artisan_profiles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete cascade,
  legacy_artisan_id text unique,
  shop_name text not null,
  village text,
  district text not null default 'Belagavi',
  state text not null default 'Karnataka',
  craft_specialty text not null,
  bio text,
  experience_years int not null default 0 check (experience_years >= 0),
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'rejected')),
  upi_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_artisan_profiles_district on public.artisan_profiles(district);
create index if not exists idx_artisan_profiles_status on public.artisan_profiles(verification_status);

-- 3. COORDINATOR_PROFILES
create table if not exists public.coordinator_profiles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete cascade,
  assigned_district text not null default 'Belagavi',
  region_notes text,
  onboarded_count int not null default 0 check (onboarded_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. EXTEND CATEGORIES (preserve existing rows)
alter table public.categories
  add column if not exists name_hi text,
  add column if not exists name_mr text,
  add column if not exists image_url text,
  add column if not exists is_active boolean not null default true;

-- 5. EXTEND PRODUCTS (preserve existing rows)
alter table public.products
  add column if not exists material text,
  add column if not exists production_time_days int check (production_time_days is null or production_time_days >= 0),
  add column if not exists dimensions text,
  add column if not exists village text,
  add column if not exists district text default 'Belagavi',
  add column if not exists state text default 'Karnataka',
  add column if not exists tags jsonb default '[]'::jsonb,
  add column if not exists bulk_available boolean not null default false,
  add column if not exists min_bulk_qty int default 10 check (min_bulk_qty is null or min_bulk_qty >= 1),
  add column if not exists moderation_status text not null default 'approved' check (moderation_status in ('pending', 'approved', 'rejected')),
  add column if not exists updated_at timestamptz not null default now();

-- 6. PRODUCT_IMAGES
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  url text not null,
  alt_text text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_product_images_product on public.product_images(product_id);

-- 7. PRODUCT_INVENTORY (prevent negative stock)
create table if not exists public.product_inventory (
  id uuid primary key default gen_random_uuid(),
  product_id text unique not null references public.products(id) on delete cascade,
  available_stock int not null default 20 check (available_stock >= 0),
  reserved_stock int not null default 0 check (reserved_stock >= 0),
  sold_quantity int not null default 0 check (sold_quantity >= 0),
  low_stock_threshold int not null default 5 check (low_stock_threshold >= 0),
  updated_at timestamptz not null default now()
);

-- 8. CARTS & 9. CART_ITEMS
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique not null references public.profiles(id) on delete cascade,
  updated_at timestamptz not null default now()
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  quantity int not null check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (cart_id, product_id)
);

-- 10. WISHLISTS
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (profile_id, product_id)
);

-- 11. ADDRESSES
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text not null,
  village text not null,
  street text not null,
  district text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_addresses_profile on public.addresses(profile_id);

-- 12. EXTEND ORDERS (preserve existing rows)
alter table public.orders
  add column if not exists customer_profile_id uuid references public.profiles(id) on delete set null,
  add column if not exists payment_method text not null default 'COD' check (payment_method in ('COD', 'ONLINE')),
  add column if not exists payment_status text not null default 'PENDING' check (payment_status in ('PENDING', 'PAID', 'FAILED', 'REFUNDED')),
  add column if not exists order_source text not null default 'SINGLE' check (order_source in ('SINGLE', 'CART', 'BULK')),
  add column if not exists idempotency_key text unique,
  add column if not exists tracking_number text,
  add column if not exists courier_provider text,
  add column if not exists cancel_reason text;

-- Allow extended order lifecycle statuses
do $$
begin
  alter table public.orders drop constraint if exists orders_status_check;
  alter table public.orders add constraint orders_status_check check (
    status in (
      'placed', 'confirmed', 'preparing', 'ready_for_dispatch',
      'shipped', 'out_for_delivery', 'delivered',
      'rejected', 'cancelled', 'return_requested', 'returned', 'refunded'
    )
  );
exception when undefined_table then null;
end $$;

-- 13. ORDER_ITEMS
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id),
  artisan_id text not null,
  title_snapshot text not null,
  unit_price numeric(12,2) not null check (unit_price > 0),
  quantity int not null check (quantity > 0),
  line_total numeric(12,2) not null check (line_total > 0)
);
create index if not exists idx_order_items_order on public.order_items(order_id);

-- 14. ORDER_STATUS_HISTORY
create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  note text,
  updated_by_role text,
  created_at timestamptz not null default now()
);
create index if not exists idx_order_history_order on public.order_status_history(order_id, created_at desc);

-- 15. BULK_ORDER_REQUESTS, 16. BULK_ORDER_ITEMS, 17. BULK_ORDER_QUOTES
create table if not exists public.bulk_order_requests (
  id uuid primary key default gen_random_uuid(),
  request_number text unique not null,
  customer_profile_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  product_id text not null references public.products(id),
  artisan_id text not null,
  quantity int not null check (quantity >= 10),
  unit text not null default 'pieces',
  delivery_location text not null,
  requirements text,
  target_date date,
  status text not null default 'requested' check (status in ('requested', 'quoted', 'revision_requested', 'accepted', 'rejected', 'converted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bulk_order_items (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.bulk_order_requests(id) on delete cascade,
  product_id text not null references public.products(id),
  quantity int not null check (quantity > 0),
  notes text
);

create table if not exists public.bulk_order_quotes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.bulk_order_requests(id) on delete cascade,
  artisan_id text not null,
  unit_price numeric(12,2) not null check (unit_price > 0),
  delivery_charge numeric(12,2) not null default 0 check (delivery_charge >= 0),
  total_amount numeric(12,2) not null check (total_amount > 0),
  production_days int not null default 10 check (production_days > 0),
  valid_until date not null,
  terms_note text,
  status text not null default 'sent' check (status in ('sent', 'accepted', 'rejected', 'superseded')),
  created_at timestamptz not null default now()
);

-- 18. PAYMENTS & 19. REFUNDS
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  customer_profile_id uuid references public.profiles(id) on delete set null,
  amount numeric(12,2) not null check (amount > 0),
  currency text not null default 'INR',
  method text not null check (method in ('COD', 'ONLINE')),
  provider text not null default 'manual_cod',
  status text not null default 'PENDING' check (status in ('PENDING', 'PAID', 'FAILED', 'REFUNDED')),
  transaction_id text,
  idempotency_key text unique,
  collected_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_payments_order on public.payments(order_id);

create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  amount numeric(12,2) not null check (amount > 0),
  reason text not null,
  status text not null default 'requested' check (status in ('requested', 'approved', 'processed', 'rejected')),
  created_at timestamptz not null default now()
);

-- 20. SHIPMENTS
create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid unique not null references public.orders(id) on delete cascade,
  courier_provider text,
  tracking_number text,
  status text not null default 'pending' check (status in ('pending', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered')),
  expected_delivery date,
  dispatched_at timestamptz,
  delivered_at timestamptz,
  updated_at timestamptz not null default now()
);

-- 21. REVIEWS
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  customer_profile_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  rating int not null check (rating between 1 and 5),
  comment text not null,
  verified_purchase boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_reviews_product on public.reviews(product_id);

-- 22. NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete cascade,
  phone text,
  role text,
  title text not null,
  body text not null,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_phone on public.notifications(phone, created_at desc);

-- 23. CONVERSATIONS & 24. MESSAGES
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  product_id text references public.products(id) on delete set null,
  customer_phone text not null,
  artisan_id text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_role text not null check (sender_role in ('customer', 'artisan', 'admin')),
  sender_name text not null,
  body text not null,
  created_at timestamptz not null default now()
);

-- 25. ARTISAN_VERIFICATIONS
create table if not exists public.artisan_verifications (
  id uuid primary key default gen_random_uuid(),
  artisan_id text not null,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  reviewed_by text,
  notes text,
  created_at timestamptz not null default now()
);

-- 26. AI_CONVERSATIONS & 27. AI_MESSAGES
create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  session_key text,
  language text not null default 'kn-IN',
  created_at timestamptz not null default now()
);

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  intent text,
  created_at timestamptz not null default now()
);

-- 28. PLATFORM_SETTINGS
create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.platform_settings (key, value)
values
  ('cod_enabled', 'true'::jsonb),
  ('online_payments_enabled', 'false'::jsonb),
  ('default_language', '"kn-IN"'::jsonb),
  ('supported_languages', '["kn-IN", "en-IN", "hi-IN", "mr-IN"]'::jsonb),
  ('min_bulk_quantity', '10'::jsonb)
on conflict (key) do nothing;

-- STORAGE BUCKETS (idempotent)
insert into storage.buckets (id, name, public)
values
  ('product-images', 'product-images', true),
  ('artisan-profiles', 'artisan-profiles', true),
  ('category-images', 'category-images', true),
  ('product-documents', 'product-documents', false)
on conflict (id) do nothing;

-- ENABLE ROW LEVEL SECURITY ON NEW TABLES
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'artisan_profiles', 'coordinator_profiles', 'product_images',
    'product_inventory', 'carts', 'cart_items', 'wishlists', 'addresses',
    'order_items', 'order_status_history', 'bulk_order_requests',
    'bulk_order_items', 'bulk_order_quotes', 'payments', 'refunds',
    'shipments', 'reviews', 'notifications', 'conversations', 'messages',
    'artisan_verifications', 'ai_conversations', 'ai_messages', 'platform_settings'
  ] loop
    execute format('alter table public.%I enable row level security', tbl);
  end loop;
end $$;

-- Public catalog & review read policies (private data strictly accessed via server-side service role)
drop policy if exists "public_read_product_images" on public.product_images;
create policy "public_read_product_images" on public.product_images for select using (true);

drop policy if exists "public_read_inventory" on public.product_inventory;
create policy "public_read_inventory" on public.product_inventory for select using (true);

drop policy if exists "public_read_reviews" on public.reviews;
create policy "public_read_reviews" on public.reviews for select using (true);

drop policy if exists "public_read_artisan_profiles" on public.artisan_profiles;
create policy "public_read_artisan_profiles" on public.artisan_profiles for select using (true);

drop policy if exists "public_read_platform_settings" on public.platform_settings;
create policy "public_read_platform_settings" on public.platform_settings for select using (true);

-- Atomic stock reservation RPC
create or replace function public.reserve_product_stock(p_product_id text, p_qty int)
returns boolean
language plpgsql
security definer
as $$
declare
  updated_rows int;
begin
  if p_qty <= 0 then
    return false;
  end if;
  update public.product_inventory
  set
    available_stock = available_stock - p_qty,
    reserved_stock = reserved_stock + p_qty,
    updated_at = now()
  where product_id = p_product_id and available_stock >= p_qty;
  get diagnostics updated_rows = row_count;
  return updated_rows = 1;
end;
$$;
