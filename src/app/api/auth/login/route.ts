import { NextResponse, type NextRequest } from "next/server";
import { roleRedirect } from "@/lib/auth/redirects";
import { findUserByEmail } from "@/lib/server-store";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { getCurrentAppUser } from "@/lib/supabase/profiles";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function publicUser(user: ReturnType<typeof findUserByEmail>) {
  if (!user) return null;
  const { password, ...safeUser } = user;
  void password;
  return safeUser;
}

function legacyLogin(email?: string, password?: string) {
  const user = email ? findUserByEmail(email) : null;

  if (!user || user.password !== password) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const safeUser = publicUser(user);
  const response = NextResponse.json({
    user: safeUser,
    redirectTo: safeUser ? roleRedirect(safeUser.role) : "/account",
    mode: "legacy-demo",
  });
  response.cookies.set("dupz_session", `${user.id}|${user.role}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return response;
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { email?: string; password?: string };

  if (!body.email || !body.password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }

  if (!hasSupabaseConfig()) {
    return legacyLogin(body.email, body.password);
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: body.email,
    password: body.password,
  });

  if (error) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const user = await getCurrentAppUser(supabase);
  if (!user) return NextResponse.json({ error: "Unable to load user profile" }, { status: 500 });

  return NextResponse.json({ user, redirectTo: roleRedirect(user.role), mode: "supabase" });
}
