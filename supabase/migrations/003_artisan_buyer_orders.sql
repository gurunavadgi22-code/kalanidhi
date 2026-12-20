-- Migration 003: Multi-role users, 5-stage orders, and artisan cost/AI pricing columns
-- Safe to run directly in the Supabase SQL Editor (preserves all existing data & tables).

create extension if not exists "pgcrypto";

-- 1. Users table (multi-role: artisan | customer)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  phone text unique not null,
  full_name text,
  role text not null check (role in ('artisan', 'customer')),
  created_at timestamptz not null default now()
);

-- 2. Orders table (5-stage lifecycle: placed -> confirmed -> shipped -> out_for_delivery -> delivered)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null,
  product_id text not null references public.products(id) on delete cascade,
  artisan_id text not null references public.artisans(id) on delete cascade,
  customer_phone text not null,
  customer_name text,
  quantity integer not null default 1 check (quantity >= 1),
  total_amount numeric not null default 0,
  status text not null default 'placed' check (status in ('placed', 'confirmed', 'shipped', 'out_for_delivery', 'delivered')),
  delivery_address text,
  delivery_lat numeric,
  delivery_lng numeric,
  likely_delivery_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Additional nullable artisan/AI pricing columns on products
alter table public.products add column if not exists material_cost numeric;
alter table public.products add column if not exists labour_hours numeric;
alter table public.products add column if not exists artisan_hourly_wage numeric;
alter table public.products add column if not exists artisan_cost_price numeric;
alter table public.products add column if not exists artisan_final_price numeric;
alter table public.products add column if not exists ai_suggested_price_min numeric;
alter table public.products add column if not exists ai_suggested_price_max numeric;

-- 4. Indexes
create index if not exists idx_users_phone on public.users(phone);
create index if not exists idx_orders_customer_phone on public.orders(customer_phone);
create index if not exists idx_orders_artisan_id on public.orders(artisan_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

-- 5. Row Level Security & anon policies (same pattern as existing pilot tables)
alter table public.users enable row level security;
alter table public.orders enable row level security;

drop policy if exists "Public read users" on public.users;
drop policy if exists "Public insert users" on public.users;
drop policy if exists "Public update users" on public.users;

create policy "Public read users" on public.users for select using (true);
create policy "Public insert users" on public.users for insert with check (true);
create policy "Public update users" on public.users for update using (true);

drop policy if exists "Public read orders" on public.orders;
drop policy if exists "Public insert orders" on public.orders;
drop policy if exists "Public update orders" on public.orders;

create policy "Public read orders" on public.orders for select using (true);
create policy "Public insert orders" on public.orders for insert with check (true);
create policy "Public update orders" on public.orders for update using (true);
