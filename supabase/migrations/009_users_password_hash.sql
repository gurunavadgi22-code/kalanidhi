-- Migration 009: Ensure password_hash column exists on legacy users & artisans tables.
-- Note: public.profiles.password_hash (scrypt-hashed) already exists from migration 004.
-- Non-destructive & idempotent: preserves ALL existing tables and records.

begin;

alter table if exists public.users
  add column if not exists password_hash text;

alter table if exists public.artisans
  add column if not exists password_hash text;

comment on column public.users.password_hash is
  'Server-side scrypt password hash (never expose via public APIs or client bundles).';

comment on column public.artisans.password_hash is
  'Optional server-side scrypt password hash (never expose via public APIs or client bundles).';

commit;
