import { NextResponse, type NextRequest } from "next/server";
import { authCallbackUrl } from "@/lib/auth/redirects";
import { findUserByEmail } from "@/lib/server-store";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { email?: string };

  if (!body.email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  if (hasSupabaseConfig()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.resetPasswordForEmail(body.email, {
      redirectTo: authCallbackUrl("/reset-password"),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: error.status ?? 400 });
    }

    return NextResponse.json({
      ok: true,
      message: "If an account exists, password reset instructions were queued.",
      mode: "supabase",
    });
  }

  const user = body.email ? findUserByEmail(body.email) : null;
  return NextResponse.json({
    ok: true,
    message: user
      ? "Password reset instructions were queued for email delivery."
      : "If an account exists, password reset instructions were queued.",
    demoResetToken: user ? `reset-${user.id}` : undefined,
    demoResetEmail: user?.email,
    mode: "legacy-demo",
  });
}
