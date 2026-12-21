-- Migration 006: Tighten RLS Policies (Run AFTER verifying 004 + 005 + live app cutover)
-- Replaces wide-open anon write policies on legacy tables so private PII is only accessible
-- via server-side SUPABASE_SERVICE_ROLE_KEY API routes.
-- Does NOT delete, drop, truncate, or alter any table data.

begin;

-- Users (legacy): lock down anon read/write (server service role bypasses RLS)
drop policy if exists "Public read users" on public.users;
drop policy if exists "Public insert users" on public.users;
drop policy if exists "Public update users" on public.users;

-- Orders: lock down anon read/write (all customer/artisan order APIs verify session cookies server-side)
drop policy if exists "Public read orders" on public.orders;
drop policy if exists "Public insert orders" on public.orders;
drop policy if exists "Public update orders" on public.orders;

-- Enquiries & Bulk Enquiries: remove open anon SELECT/UPDATE (server API handles authorized access)
drop policy if exists "Read enquiries" on public.enquiries;
drop policy if exists "Update enquiry status" on public.enquiries;
drop policy if exists "Read bulk enquiries" on public.bulk_enquiries;
drop policy if exists "Update bulk enquiry status" on public.bulk_enquiries;

-- Activity log: lock down anon SELECT (admin API reads with service role)
drop policy if exists "Public select activity log" on public.activity_log;

-- Keep public read ONLY on public catalog tables:
--   categories, artisans, products (status = 'published'),
--   product_images, product_inventory, reviews, artisan_profiles, platform_settings

-- Lock down RPC execution to service_role only (prevents anonymous stock draining)
revoke all on function public.reserve_product_stock(text, int) from public, anon, authenticated;
grant execute on function public.reserve_product_stock(text, int) to service_role;

commit;
