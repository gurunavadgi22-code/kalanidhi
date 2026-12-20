# Kalaasetu — Walkthrough & Verification Guide

Use this guide after each milestone (or during a live demo) to click and speak through every feature.

## M1 — Scaffold, UI Shell & Language Toggle
- Open `/` on mobile viewport (`390×844`) or desktop (`1280×720`).
- Verify warm earthy palette (`#FAF6F0` cream canvas, `#B85A3A` terracotta, `#1F3A5F` indigo, `#2C5E3B` forest green, `#C98A1A` turmeric gold).
- Verify default language is **Kannada (`kn-IN`)**.
- Tap the prominent top **ಕನ್ನಡ → EN** toggle and confirm labels switch immediately with spoken feedback.
- Confirm the floating bottom **Voice Dock** remains visible on every page.

## M2 — Artisan Onboarding & Voice-to-Listing (`/onboarding` & `/sell`)
- Visit `/onboarding` → enter any 10-digit number → tap **Send OTP** → enter demo code `123456`.
- Tap the mic (or **Use Sample Voice**) → confirm parsed artisan profile → tap **Create Public Profile** → open generated `/artisan/[id]`.
- Visit `/sell` → upload a craft photo (client-side Canvas resize runs locally) → see detected craft & category from `/api/ai/recognize`.
- Tap the mic (or **Use Kannada Sample Note**) → tap **Generate Listing & Fair Price**.
- Verify bilingual title/description/tags and **Material + Labour + Similar Avg** breakdown appear.
- Hear TTS readback asking **Haan / Na** (`ಹೌದು / ಇಲ್ಲ`). Confirm by voice or button → product publishes and opens live in `/marketplace`.

## M3 — Marketplace, Product Detail & WhatsApp Enquiry (`/marketplace`, `/product/[id]`, `/artisan/[id]`)
- Open `/marketplace`, test category chips (`Handloom Sarees`, `Terracotta & Pottery`), and search via text or voice mic.
- Open **Indigo Shahapur Handloom Saree** (`/product/prod-indigo-saree`).
- Click **Read Features** to verify TTS readout and inspect the transparent price breakdown.
- Click **Contact on WhatsApp** — verify it opens `https://wa.me/919845011223?text=...` with prefilled bilingual context.
- Click **Enquire by Voice**, submit a 10-digit buyer number + voice/text note, and confirm persistence.
- Open `/artisan/artisan-laxmi` and test **Listen to Story** and **Share Profile**.

## M4 — Rule-Based Voice Assistant Commands
Tap the bottom floating mic (or open its quick-command chips) and test:
1. `"Open marketplace"` / `"ಮಾರುಕಟ್ಟೆ ತೆರೆಯಿರಿ"` → `/marketplace`
2. `"Find indigo saree"` / `"ನೀಲಿ ಸೀರೆ ಹುಡುಕಿ"` → `/marketplace?q=indigo`
3. `"I want to order the indigo saree"` / `"ನನಗೆ ನೀಲಿ ಸೀರೆ ಬೇಕು"` → `/product/prod-indigo-saree?enquire=1`
4. `"Track my order"` / `"ನನ್ನ ಆರ್ಡರ್ ನೋಡಿ"` → `/enquiries`
5. `"Switch to Kannada"` / `"ಇಂಗ್ಲಿಷ್‌ಗೆ ಬದಲಾಯಿಸಿ"` → toggles language + speaks confirmation
6. `"Read this page"` / `"ಈ ಪುಟ ಓದಿ"` → reads main content aloud

## M5 — Enquiry Status Flow & Free-Tier Keep-Alive
- Visit `/enquiries`.
- Filter by buyer phone number (e.g. `9880012345`).
- Tap **Speak Status**, **Message on WhatsApp**, and **Confirm Order** (`enquiry` → `confirmed`).
- Test `/api/cron/keep-alive` endpoint returning `{ ok: true }`.
