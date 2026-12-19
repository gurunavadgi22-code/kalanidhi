-- Kalanidhi v1 Supabase Schema (Free Tier Compatible)
-- Run this once in the Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Categories
create table if not exists public.categories (
  id text primary key,
  name_kn text not null,
  name_en text not null,
  craft_type text not null
);

-- 2. Artisans
create table if not exists public.artisans (
  id text primary key default ('art-' || substr(md5(random()::text), 1, 8)),
  name text not null,
  phone text not null,
  place text not null default 'Belagavi',
  craft text not null,
  skills text not null default '',
  experience integer not null default 1,
  language_pref text not null default 'kn-IN' check (language_pref in ('kn-IN', 'en-IN')),
  profile_photo_url text default '/images/crafts/artisan-laxmi.svg',
  created_at timestamptz not null default now()
);

-- 3. Products
create table if not exists public.products (
  id text primary key default ('prd-' || substr(md5(random()::text), 1, 8)),
  artisan_id text not null references public.artisans(id) on delete cascade,
  title_kn text not null,
  title_en text not null,
  description_kn text not null default '',
  description_en text not null default '',
  category text not null references public.categories(id),
  price_min integer not null check (price_min >= 0),
  price_max integer not null check (price_max >= price_min),
  price_breakdown jsonb not null default '{}'::jsonb,
  images jsonb not null default '[]'::jsonb,
  status text not null default 'published' check (status in ('draft', 'published')),
  created_at timestamptz not null default now()
);

-- 4. Enquiries (v1 status strictly: enquiry -> confirmed)
create table if not exists public.enquiries (
  id text primary key default ('enq-' || substr(md5(random()::text), 1, 8)),
  product_id text not null references public.products(id) on delete cascade,
  buyer_phone text not null,
  message text not null default '',
  status text not null default 'enquiry' check (status in ('enquiry', 'confirmed')),
  created_at timestamptz not null default now()
);

-- 5. Bulk Enquiries (minimum quantity 10; status: enquiry -> quoted -> confirmed | declined)
create table if not exists public.bulk_enquiries (
  id text primary key default ('bulk-' || substr(md5(random()::text), 1, 8)),
  product_id text not null references public.products(id) on delete cascade,
  artisan_id text not null references public.artisans(id) on delete cascade,
  buyer_phone text not null,
  quantity integer not null check (quantity >= 10),
  unit text not null default 'pieces',
  target_delivery_date date,
  note text not null default '',
  status text not null default 'enquiry' check (status in ('enquiry', 'quoted', 'confirmed', 'declined')),
  created_at timestamptz not null default now()
);

-- 6. Activity Log (audit events for admin portal; never store OTPs, passwords, or tokens)
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  phone text,
  role text not null check (role in ('artisan', 'buyer', 'admin')),
  event_type text not null check (event_type in ('register', 'login', 'enquiry', 'bulk_enquiry', 'product_published')),
  meta jsonb,
  created_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_products_artisan on public.products(artisan_id);
create index if not exists idx_products_category on public.products(category);
create index if not exists idx_products_status on public.products(status);
create index if not exists idx_enquiries_product on public.enquiries(product_id);
create index if not exists idx_enquiries_buyer_phone on public.enquiries(buyer_phone);
create index if not exists idx_bulk_enquiries_product on public.bulk_enquiries(product_id);
create index if not exists idx_bulk_enquiries_artisan on public.bulk_enquiries(artisan_id);
create index if not exists idx_bulk_enquiries_buyer_phone on public.bulk_enquiries(buyer_phone);
create index if not exists idx_activity_log_phone on public.activity_log(phone);
create index if not exists idx_activity_log_created_at on public.activity_log(created_at desc);

-- Enable Row Level Security
alter table public.categories enable row level security;
alter table public.artisans enable row level security;
alter table public.products enable row level security;
alter table public.enquiries enable row level security;
alter table public.bulk_enquiries enable row level security;
alter table public.activity_log enable row level security;

-- Public read policies (demo-friendly; tighten with auth.uid() when enabling real SMS OTP)
create policy "Public read categories" on public.categories for select using (true);
create policy "Public read artisans" on public.artisans for select using (true);
create policy "Public read published products" on public.products for select using (status = 'published');

-- Public write policies for zero-cost v1 pilot (or use SUPABASE_SERVICE_ROLE_KEY server-side)
create policy "Server insert artisans" on public.artisans for insert with check (true);
create policy "Server insert products" on public.products for insert with check (true);
create policy "Public insert enquiries" on public.enquiries for insert with check (true);
create policy "Read enquiries" on public.enquiries for select using (true);
create policy "Update enquiry status" on public.enquiries for update using (true);
create policy "Public insert bulk enquiries" on public.bulk_enquiries for insert with check (true);
create policy "Read bulk enquiries" on public.bulk_enquiries for select using (true);
create policy "Update bulk enquiry status" on public.bulk_enquiries for update using (true);
create policy "Public insert activity log" on public.activity_log for insert with check (true);
create policy "Public select activity log" on public.activity_log for select using (true);
