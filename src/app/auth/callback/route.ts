import { NextResponse, type NextRequest } from "next/server";
import { safeRelativePath } from "@/lib/auth/redirects";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function loginErrorRedirect(request: NextRequest, message: string) {
  const url = new URL("/login", request.url);
  url.searchParams.set("error", message);
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeRelativePath(request.nextUrl.searchParams.get("next"), "/account");

  if (!hasSupabaseConfig()) {
    return NextResponse.redirect(new URL(next, request.url));
  }

  if (!code) {
    return loginErrorRedirect(request, "Missing Supabase auth code");
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return loginErrorRedirect(request, "The auth link is invalid or expired");
  }

  return NextResponse.redirect(new URL(next, request.url));
}
