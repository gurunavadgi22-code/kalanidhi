import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getServerEnv } from "@/lib/env";

let cachedClient: SupabaseClient | null | undefined;

export function getSupabaseServerClient(): SupabaseClient | null {
  if (cachedClient !== undefined) return cachedClient;

  const { supabaseUrl, supabaseServiceKey, supabaseAnonKey } = getServerEnv();
  const key = supabaseServiceKey || supabaseAnonKey;

  if (!supabaseUrl || !key) {
    cachedClient = null;
    return null;
  }

  cachedClient = createClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cachedClient;
}
