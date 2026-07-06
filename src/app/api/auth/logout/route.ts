import { NextResponse } from "next/server";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  if (hasSupabaseConfig()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }

  const response = NextResponse.json({ ok: true, redirectTo: "/" });
  response.cookies.set("dupz_session", "", { path: "/", maxAge: 0 });
  return response;
}
