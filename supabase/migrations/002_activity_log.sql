-- Migration 002: Activity log table for Kalanidhi admin portal
-- Safe to run directly in the Supabase SQL Editor.

create extension if not exists "pgcrypto";

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  phone text,
  role text not null check (role in ('artisan', 'buyer', 'admin')),
  event_type text not null check (event_type in ('register', 'login', 'enquiry', 'bulk_enquiry', 'product_published')),
  meta jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_log_phone on public.activity_log(phone);
create index if not exists idx_activity_log_created_at on public.activity_log(created_at desc);

alter table public.activity_log enable row level security;

drop policy if exists "Public insert activity log" on public.activity_log;
drop policy if exists "Public select activity log" on public.activity_log;

create policy "Public insert activity log" on public.activity_log for insert with check (true);
create policy "Public select activity log" on public.activity_log for select using (true);
