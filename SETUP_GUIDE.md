# Kalaasetu — Complete Rebuild Setup & Deployment Guide

> **"From Every Village to Every Home."**  
> **"Your Skills. Your Language. Your Market. Your Future."**  
> **ನಿಮ್ಮ ಕಲೆ, ನಿಮ್ಮ ಭಾಷೆ, ನಿಮ್ಮ ಮಾರುಕಟ್ಟೆ.**

## 1. Architecture Overview
- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4 (preserved existing framework).
- **Database / Storage / Realtime:** Supabase PostgreSQL (`@supabase/supabase-js`).
- **Authentication:** Secure `scrypt` password hashing (Node built-in `crypto`) + HMAC-SHA256 signed httpOnly session cookies (`customer`, `artisan`, `coordinator`, `admin`), preserving legacy `kalanidhi_user` and `kalanidhi_admin` cookie compatibility.
- **Role Security:** Public `/signup` strictly limits roles to `customer` or `artisan`. `coordinator` and `admin` accounts can only be provisioned by authorized admins via `/admin/users` (`POST /api/v2/admin/provision-user`).
- **Payments:** Cash on Delivery (COD) is active by default and **always starts as `PENDING`** (never marked `PAID` on order placement). Online payments remain honestly disabled until real gateway keys are configured.
- **Multilingual + Easy Mode:** Kannada (`kn-IN`), English (`en-IN`), Hindi (`hi-IN`), Marathi (`mr-IN`), plus global **Easy Mode** (`ಗ್ರಾಮೀಣ ಬಳಕೆದಾರರಿಗಾಗಿ`) with enlarged fonts/targets and voice guidance.

---

## 2. Database Setup (Supabase SQL Editor)
Run migrations in this order inside your Supabase project's SQL Editor:
1. `supabase/schema.sql` (if starting fresh)
2. `supabase/seed.sql` (14 Belagavi craft products & 3 artisans)
3. `supabase/migrations/002_activity_log.sql`
4. `supabase/migrations/003_artisan_buyer_orders.sql`
5. **`supabase/migrations/004_full_marketplace.sql`** (28-table enterprise schema, RLS policies, storage buckets `product-images`, `artisan-profiles`, `category-images`, `product-documents`, and `reserve_product_stock` atomic RPC)
6. **`supabase/migrations/005_backfill_legacy_data.sql`** (non-destructive, transactional, idempotent backfill of `users`, `artisans`, `products`, `bulk_enquiries`, `enquiries`, and `orders`)
7. **`supabase/migrations/006_tighten_rls.sql`** (optional post-cutover RLS hardening script to run *after* live end-to-end verification)

---

## 3. Environment Variables (`.env.local` & Vercel)
Never expose secret/service-role keys in client code (`NEXT_PUBLIC_*` / `VITE_*`).

### Active / Required for Core Live Data
- `SUPABASE_URL` — Your Supabase project URL
- `SUPABASE_ANON_KEY` — Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` — Server-only Supabase service role key
- `SESSION_SECRET` — Strong random string for HMAC session cookie signing (recommended for production)
- `ADMIN_PASSCODE` — Admin passcode gate for `/admin`

### Optional Third-Party Integrations (Honest Configuration States)
- **Voice STT/TTS:** `SARVAM_API_KEY` (already detected in `.env.local`)
- **AI LLM / Vision:** `GROQ_API_KEY`, `GEMINI_API_KEY` (if blank, Kalaa AI uses real DB-grounded deterministic search & guidance without fabricating data)
- **Online Payments:** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `PAYMENT_WEBHOOK_SECRET` (if blank, Checkout honestly disables online payment and offers COD)
- **Email / Password Reset:** `SMTP_HOST` or `RESEND_API_KEY` (if blank, `/forgot-password` records reset tokens safely and explains SMTP is not configured yet)

---

## 4. Key Routes Built
- **Public (10):** `/`, `/marketplace`, `/product/[id]`, `/artisans`, `/artisan/[id]`, `/bulk-orders`, `/about`, `/contact`, `/help`, `/learn`
- **Auth (6):** `/login`, `/signup`, `/artisan/register`, `/forgot-password`, `/reset-password`, `/verify-email`
- **Customer Portal (10):** `/customer/dashboard`, `/customer/cart`, `/customer/checkout`, `/customer/wishlist`, `/customer/orders`, `/customer/orders/[id]/track`, `/customer/bulk-orders`, `/customer/addresses`, `/customer/profile`, `/customer/payments`
- **Artisan Portal (10):** `/artisan/dashboard`, `/artisan/products`, `/artisan/products/add` (6-step Easy Mode Wizard), `/artisan/inventory`, `/artisan/orders`, `/artisan/bulk-orders`, `/artisan/quotations`, `/artisan/earnings`, `/artisan/profile`, `/artisan/settings`
- **Admin Portal (9):** `/admin/dashboard`, `/admin/users`, `/admin/artisans`, `/admin/products`, `/admin/orders`, `/admin/bulk-orders`, `/admin/payments`, `/admin/reports`, `/admin/settings` (plus legacy `/admin`)
- **Coordinator Portal (3):** `/coordinator/dashboard`, `/coordinator/artisans`, `/coordinator/onboarding`

---

## 5. Run & Verify Locally
```bash
npm run test:unit
npm run typecheck
npx eslint src
npm run build
npm run dev
```

## 6. Deployment (Vercel)
1. Push repository to GitHub and import into Vercel.
2. Add the environment variables listed above in *Project Settings → Environment Variables*.
3. Enable **Fluid Compute** for AI/Speech API routes.
4. Deploy — all server APIs stay strictly server-side with zero secret leaks in the client bundle.
