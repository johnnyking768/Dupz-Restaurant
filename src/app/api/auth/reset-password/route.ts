import { NextResponse, type NextRequest } from "next/server";
import { updateUserPasswordFromReset } from "@/lib/server-store";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    email?: unknown;
    token?: unknown;
    password?: unknown;
  };
  const password = readString(body.password);

  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  }

  if (hasSupabaseConfig()) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Reset session expired. Request a new link." }, { status: 401 });
    }

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: error.status ?? 400 });
    }

    await supabase.auth.signOut();
    return NextResponse.json({ ok: true, message: "Password updated. You can now log in." });
  }

  const email = readString(body.email);
  const token = readString(body.token);
  const user = updateUserPasswordFromReset({ email, token, password });

  if (!user) {
    return NextResponse.json({ error: "Invalid or expired demo reset token" }, { status: 400 });
  }

  const response = NextResponse.json({ ok: true, message: "Password updated. You can now log in." });
  response.cookies.set("dupz_session", "", { path: "/", maxAge: 0 });
  return response;
}
