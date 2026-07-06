import { NextResponse, type NextRequest } from "next/server";
import { authCallbackUrl, roleRedirect } from "@/lib/auth/redirects";
import { addUser, findUserByEmail } from "@/lib/server-store";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { getCurrentAppUser, profileToAppUser, upsertProfileForAuthUser } from "@/lib/supabase/profiles";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceClient } from "@/lib/supabase/service";

function legacySignup(body: { name: string; email: string; phone?: string; password: string }) {
  if (findUserByEmail(body.email)) {
    return NextResponse.json({ error: "An account already exists for this email" }, { status: 409 });
  }

  const user = addUser({
    name: body.name,
    email: body.email,
    phone: body.phone ?? "",
    password: body.password,
  });
  const { password, ...safeUser } = user;
  void password;
  const response = NextResponse.json({
    user: safeUser,
    redirectTo: roleRedirect(safeUser.role),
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
  const body = (await request.json()) as {
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
  };

  if (!body.name || !body.email || !body.password) {
    return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
  }

  if (!hasSupabaseConfig()) {
    return legacySignup({
      name: body.name,
      email: body.email,
      phone: body.phone,
      password: body.password,
    });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: body.email,
    password: body.password,
    options: {
      data: {
        full_name: body.name,
        phone: body.phone ?? "",
        role: "customer",
      },
      emailRedirectTo: authCallbackUrl("/account"),
    },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: error.status ?? 400 });
  }

  if (!data.user) {
    return NextResponse.json({ error: "Supabase did not return a user" }, { status: 500 });
  }

  if (process.env.SUPABASE_SERVICE_ROLE_KEY || data.session) {
    try {
      const profileClient = process.env.SUPABASE_SERVICE_ROLE_KEY
        ? createSupabaseServiceClient()
        : supabase;
      await upsertProfileForAuthUser(profileClient, data.user, {
        name: body.name,
        phone: body.phone ?? "",
      });
    } catch (profileError) {
      return NextResponse.json(
        {
          error:
            profileError instanceof Error
              ? profileError.message
              : "Unable to create Supabase profile",
        },
        { status: 500 },
      );
    }
  }

  const user = data.session
    ? (await getCurrentAppUser(supabase)) ?? profileToAppUser(data.user, null)
    : profileToAppUser(data.user, null);

  return NextResponse.json({
    user,
    redirectTo: roleRedirect(user.role),
    emailConfirmationRequired: !data.session,
    mode: "supabase",
  });
}
