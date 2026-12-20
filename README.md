# Kalaasetu — Voice-First AI Marketplace for Belagavi Artisans

> **Speak your craft. Sell to the world.**  
> **ನಿಮ್ಮ ಕಲೆಯನ್ನು ಮಾತನಾಡಿ. ಜಗತ್ತಿಗೆ ಮಾರಾಟ ಮಾಡಿ.**

Kalaasetu is a **zero-budget, free-tier, 100% voice-first marketplace** built for uneducated and low-literacy Indian artisans — starting with a **Kannada-first pilot in Belagavi, Karnataka**.

---

## Features (v1)

1. **Voice-first onboarding (`/onboarding`)** — Phone number + mock demo OTP (`123456`, zero paid SMS), then speak your name, village, craft, and experience to create a shareable public profile.
2. **AI cataloguing (`/sell`)** — Snap a photo (client-side Canvas resize only) → Gemini Free Tier detects craft/category → speak in Kannada or English → Sarvam Saarika STT (with automatic fallback) → Groq Free Tier generates bilingual title, description, tags, and transparent fair price breakdown (material + labour + similar average) → **TTS reads back the title & price and asks "Haan / Na"** before publishing.
3. **Shareable artisan public profiles (`/artisan/[id]`)** — Village, craft, skills, years of experience, `Listen to Story` TTS, native Web Share / WhatsApp share link, and live catalogue.
4. **Photo-led marketplace (`/marketplace`)** — Large earthy cards, category chips, and voice search.
5. **Direct buyer enquiry via WhatsApp (`/product/[id]`)** — Voice or tap enquiry saved to DB + instant `https://wa.me/91...` deep link (no email forms).
6. **Kannada (`kn-IN`) ↔ English (`en-IN`) toggle** — Prominent top header switch updating both UI and voice STT/TTS.
7. **Always-visible Voice Assistant Dock** — Rule-based bilingual intent parser supporting:
   - Browse marketplace (`"Open marketplace"` / `"ಮಾರುಕಟ್ಟೆ ತೆರೆಯಿರಿ"`)
   - Search product (`"Find indigo saree"` / `"ನೀಲಿ ಸೀರೆ ಹುಡುಕಿ"`)
   - Show details (`"Show features of saree"` / `"ಸೀರೆಯ ವಿವರ ತೋರಿಸಿ"`)
   - Order shortcut (`"I want to order the indigo saree"` / `"ನನಗೆ ನೀಲಿ ಸೀರೆ ಬೇಕು"`)
   - Track enquiry (`"Track my order"` / `"ನನ್ನ ಆರ್ಡರ್ ನೋಡಿ"`)
   - Switch language (`"Switch to Kannada"` / `"ಇಂಗ್ಲಿಷ್‌ಗೆ ಬದಲಾಯಿಸಿ"`)
   - Read this page (`"Read this page"` / `"ಈ ಪುಟ ಓದಿ"`)
8. **Simple v1 enquiry status flow (`/enquiries`)** — `enquiry` → `confirmed`, buyer phone lookup, WhatsApp reply link, and spoken status readout.

---

## Free-Tier Tech Stack & Safeguards

| Layer | Technology | Free-Tier Safeguard |
| :--- | :--- | :--- |
| Frontend & Hosting | Next.js (App Router) + Tailwind CSS + TypeScript on **Vercel Hobby** | Enable **Fluid Compute** in Vercel project settings (`maxDuration` configured in `vercel.json`). STT, Vision, LLM, and TTS run as **separate API routes**. |
| Database | **Supabase Free** (`supabase/schema.sql` + `supabase/seed.sql`) | Zero paid SMS (mock OTP `123456`). Daily Vercel Cron hits `/api/cron/keep-alive` at 04:00 UTC to prevent 7-day auto-pause. Auto-falls back to local JSON store when env vars are blank. |
| Kannada STT | **Sarvam AI Saarika** (`saarika:v2`) | Auto-falls back on HTTP `402` (credits exhausted) or `429` (rate limit) to open-source `adalat-ai/whisper-small-kn-curated-reverse-mft-1-1-1` (Apache-2.0) and browser Web Speech API. |
| Kannada TTS | **Sarvam AI Bulbul** (`bulbul:v1`) | Auto-falls back on HTTP `402` / `429` to open-source **Svara-TTS v1** (Apache-2.0, Ninada-compatible hook) and browser `speechSynthesis`. |
| Photo Recognition | **Gemini Free Tier** (`gemini-2.0-flash`) | Client-side HTML5 Canvas resizes images (`max 800px`, JPEG) before sending. |
| Cataloguing LLM | **Groq Free Tier** (`llama-3.3-70b-versatile`) | Conservative sliding-window guard (`10 RPM / 100 RPD`) + deterministic Belagavi fallback generator. |
| Security | Server-only Route Handlers | All API keys live strictly in server routes (`src/lib/env.ts`) — zero secrets in the client bundle. |

---

## Local Setup

```bash
npm install
cp .env.example .env.local   # Optional: leave blank for zero-config Demo Mode
npm run dev
```

Open `http://localhost:3000`.

### Optional: Connect Live Supabase Free Project
1. Create a free project at Supabase.
2. Run [supabase/schema.sql](./supabase/schema.sql) in the SQL Editor.
3. Run [supabase/seed.sql](./supabase/seed.sql) (seeds 4 categories, 2 Belagavi artisans, 5 products, 2 enquiries).
4. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (and optional `SUPABASE_ANON_KEY`) in `.env.local` and Vercel Environment Variables.

### Optional: Add Free AI & Speech Keys
- `SARVAM_API_KEY` — Sarvam AI dashboard (free signup credits, non-expiring)
- `GEMINI_API_KEY` — Google AI Studio (free tier, no billing required)
- `GROQ_API_KEY` — Groq Console (free tier)
- `HF_API_TOKEN` — Hugging Face free token for Whisper-Kannada / Svara-TTS fallback endpoints
- `CRON_SECRET` — Protects `/api/cron/keep-alive` on Vercel

### Verification Commands
```bash
npm run test:unit    # Contract, fallback, rate-limit, and client-secret checks
npm run typecheck    # TypeScript strict check
npm run lint         # ESLint
npm run build        # Production build (same as Vercel Hobby)
```

---

## Deploy to Vercel Hobby (Zero Budget)
1. Push this repo to GitHub and import it into Vercel (Hobby plan).
2. Enable **Fluid Compute** under *Project Settings → Functions*.
3. Add environment variables from `.env.example` (leave blank to run Demo Mode).
4. Deploy — `vercel.json` automatically configures the daily `/api/cron/keep-alive` ping and per-route `maxDuration`.

---

## 2-Minute Demo Script (Recordable Walkthrough)

- **0:00–0:20 (Hook & Language Switch):** Open `/` in Kannada (`ಕನ್ನಡ`). Highlight the earthy Belagavi loom aesthetic, large touch targets, and the persistent floating microphone dock. Tap the top **ಕನ್ನಡ → EN** toggle to show instant UI + spoken confirmation switch.
- **0:20–0:55 (Voice-to-Listing on `/sell`):** Tap **Speak to Sell**. Upload any saree/pot photo (note client-side resize + Gemini category detection). Tap **Use Kannada Sample Note** (or speak in Kannada into the mic). Tap **Generate Listing & Fair Price** — show bilingual title/description + transparent **Material + Labour + Similar Avg** bar. Listen to the TTS readback asking *"Haan / Na"*, then click/say **Yes, Publish Live**.
- **0:55–1:25 (Voice Assistant Commands):** Tap the floating mic dock on any screen and trigger:
  1. `"Open marketplace"` → navigates to `/marketplace`
  2. `"Find indigo saree"` → filters marketplace
  3. `"I want to order the indigo saree"` → opens product detail with enquiry drawer ready
  4. `"Read this page"` → reads product features aloud
- **1:25–1:45 (WhatsApp Direct Linkage & Artisan Profile):** Submit an enquiry with a 10-digit phone number, point out the **`wa.me/91...` WhatsApp button**, and tap the artisan card to show the shareable `/artisan/artisan-laxmi` profile.
- **1:45–2:00 (Enquiry Confirmation):** Open `/enquiries`, show the new `enquiry` row, tap **Confirm Order** to transition `enquiry → confirmed`, and tap **Speak Status**.
