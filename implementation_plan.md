# Kalanidhi — V1 Implementation Plan (Zero-Budget Free-Tier Edition)

See full milestone details and architecture in this file.

## Sensible Defaults Locked
- Default language on load: **Kannada (`kn-IN`)** with prominent top toggle to English (`en-IN`).
- Demo media: Local craft illustrations/SVGs in `/public/images/crafts/` (zero external hotlink failures).
- Open-source STT/TTS fallbacks: Provider-agnostic `STTProvider` & `TTSProvider` with automatic `402`/`429` fallback to `WhisperKannadaProvider` (`adalat-ai/whisper-small-kn-curated-reverse-mft-1-1-1`) & `SvaraTTSProvider` (Svara-TTS v1 / Ninada) plus browser Speech API safety net.
- Auth: Mock OTP `123456` (zero paid SMS).
- Order tracking: Strictly `enquiry` → `confirmed` for v1.
- Enquiries: Direct WhatsApp deep link (`https://wa.me/91...`).
- Hosting: Vercel Hobby + Fluid Compute (`maxDuration`) + separate STT/Vision/LLM/TTS API routes + daily Supabase keep-alive cron.

## Milestones
- **M1:** Project scaffold + earthy UI shell + `kn-IN` / `en-IN` toggle + persistent floating Voice Dock.
- **M2:** Artisan onboarding (mock OTP `123456` + voice craft profile) + `/sell` voice-to-listing pipeline + TTS `haan/na` confirmation.
- **M3:** Photo-led `/marketplace` + `/product/[id]` with price breakdown + `/artisan/[id]` + WhatsApp enquiry (`wa.me/91...`).
- **M4:** Rule-based bilingual voice assistant commands (7 commands).
- **M5:** `/enquiries` status flow (`enquiry` → `confirmed`) + `/api/cron/keep-alive` + `supabase/schema.sql` & `seed.sql` + `README.md` + 2-min demo script.
