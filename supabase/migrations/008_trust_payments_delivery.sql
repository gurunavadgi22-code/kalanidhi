-- Kalaasetu Migration 008: Artisan Verification (ID Proof), Cancellation & 15% Commission,
-- Direct UPI QR Payments, Delivery Partner/Tracking & 4-Digit Delivery OTP.
-- Safe, idempotent, non-destructive: preserves ALL existing rows and legacy tables.

begin;

-- 1) Artisan identity proof & verification workflow (ID proof is NEVER exposed on public endpoints)
alter table public.artisans
  add column if not exists id_proof_url text,
  add column if not exists verification_status text not null default 'pending',
  add column if not exists verification_note text;

do $$
begin
  alter table public.artisans drop constraint if exists artisans_verification_status_check;
  alter table public.artisans add constraint artisans_verification_status_check
    check (verification_status in ('pending', 'approved', 'rejected'));
exception when undefined_table then null;
end $$;

alter table public.artisan_profiles
  add column if not exists id_proof_url text,
  add column if not exists verification_note text;

-- 2) Order cancellation & admin commission (default 15%, configurable via ADMIN_COMMISSION_PERCENT)
alter table public.orders
  add column if not exists cancellation_reason text,
  add column if not exists cancelled_by text,
  add column if not exists cancelled_at timestamptz,
  add column if not exists admin_commission_amount numeric(12,2) not null default 0;

-- 3) Direct UPI QR & COD payment fields
alter table public.orders
  add column if not exists payment_reference text,
  add column if not exists upi_utr text,
  add column if not exists paid_at timestamptz;

-- Relax & expand payment_method / payment_status checks to stay compatible with both legacy uppercase and new lowercase values
do $$
begin
  alter table public.orders drop constraint if exists orders_payment_method_check;
  alter table public.orders add constraint orders_payment_method_check
    check (payment_method in ('COD', 'ONLINE', 'cod', 'upi_qr', 'online_upi'));
exception when undefined_table then null;
end $$;

do $$
begin
  alter table public.orders drop constraint if exists orders_payment_status_check;
  alter table public.orders add constraint orders_payment_status_check
    check (payment_status in ('PENDING', 'PAID', 'FAILED', 'REFUNDED', 'pending', 'verification_pending', 'paid', 'failed', 'refunded'));
exception when undefined_table then null;
end $$;

-- 4) Delivery tracking & free 4-digit delivery OTP fields
alter table public.orders
  add column if not exists delivery_partner text,
  add column if not exists delivery_status text not null default 'packed',
  add column if not exists delivery_otp text,
  add column if not exists delivery_otp_verified boolean not null default false;

do $$
begin
  alter table public.orders drop constraint if exists orders_delivery_status_check;
  alter table public.orders add constraint orders_delivery_status_check
    check (delivery_status in ('packed', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered'));
exception when undefined_table then null;
end $$;

-- 5) Expand payments table constraints for UPI QR manual verification
do $$
begin
  alter table public.payments drop constraint if exists payments_method_check;
  alter table public.payments add constraint payments_method_check
    check (method in ('COD', 'ONLINE', 'cod', 'upi_qr', 'online_upi'));
  alter table public.payments drop constraint if exists payments_status_check;
  alter table public.payments add constraint payments_status_check
    check (status in ('PENDING', 'PAID', 'FAILED', 'REFUNDED', 'pending', 'verification_pending', 'paid', 'failed', 'refunded'));
exception when undefined_table then null;
end $$;

create index if not exists idx_artisans_verification on public.artisans(verification_status);
create index if not exists idx_orders_payment_status on public.orders(payment_status);
create index if not exists idx_orders_delivery_status on public.orders(delivery_status);

commit;
