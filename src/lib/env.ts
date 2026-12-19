/**
 * Server-only environment reader.
 * Never import this module from a "use client" component so secrets cannot leak into the client bundle.
 */

export function getServerEnv() {
  if (typeof window !== "undefined") {
    throw new Error("Server environment variables must never be accessed on the client.");
  }

  return {
    supabaseUrl: process.env.SUPABASE_URL?.trim() || "",
    supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "",
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY?.trim() || "",
    sarvamApiKey: process.env.SARVAM_API_KEY?.trim() || "",
    hfApiToken: process.env.HF_API_TOKEN?.trim() || "",
    whisperKnEndpoint: process.env.WHISPER_KN_ENDPOINT?.trim() || "",
    svaraTtsEndpoint: process.env.SVARA_TTS_ENDPOINT?.trim() || "",
    geminiApiKey: process.env.GEMINI_API_KEY?.trim() || "",
    geminiModel: process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash",
    groqApiKey: process.env.GROQ_API_KEY?.trim() || "",
    groqModel: process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile",
    cronSecret: process.env.CRON_SECRET?.trim() || "",
    adminPasscode: process.env.ADMIN_PASSCODE?.trim() || "kalanidhi-admin",
  };
}
