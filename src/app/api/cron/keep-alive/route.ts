import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/data/supabase";
import { getServerEnv } from "@/lib/env";

/**
 * Daily Vercel Cron endpoint to keep the Supabase Free project active
 * (Supabase pauses free databases after 7 days of inactivity).
 */
export async function GET(req: Request) {
  const { cronSecret } = getServerEnv();
  const authHeader = req.headers.get("authorization") || "";

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      ok: true,
      mode: "local-demo",
      pinged_at: new Date().toISOString(),
    });
  }

  const { count, error } = await supabase
    .from("categories")
    .select("*", { count: "exact", head: true });

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message, pinged_at: new Date().toISOString() },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    mode: "supabase",
    categories_count: count ?? 0,
    pinged_at: new Date().toISOString(),
  });
}
