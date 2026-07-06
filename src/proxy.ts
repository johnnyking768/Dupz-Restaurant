import { NextResponse, type NextRequest } from "next/server";
import {
  adminRoles,
  customerRoles,
  isRoleAllowed,
  kitchenRoles,
  normalizeRole,
} from "@/lib/auth/roles";
import { createSupabaseMiddlewareClient } from "@/lib/supabase/middleware";

const protectedRoutes = [
  { prefix: "/account", roles: customerRoles },
  { prefix: "/admin", roles: adminRoles },
  { prefix: "/kitchen", roles: kitchenRoles },
];

function loginRedirect(request: NextRequest) {
  const url = new URL("/login", request.url);
  url.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(url);
}

function deniedRedirect(request: NextRequest, prefix: string) {
  const url = new URL("/", request.url);
  url.searchParams.set("denied", prefix);
  return NextResponse.redirect(url);
}

function legacyCookieProxy(request: NextRequest, route: (typeof protectedRoutes)[number]) {
  const session = request.cookies.get("dupz_session")?.value;
  const role = normalizeRole(session?.split("|")[1], "CUSTOMER");

  if (!session) return loginRedirect(request);
  if (!isRoleAllowed(role, route.roles)) return deniedRedirect(request, route.prefix);

  return NextResponse.next();
}

export async function proxy(request: NextRequest) {
  const route = protectedRoutes.find((item) => request.nextUrl.pathname.startsWith(item.prefix));
  if (!route) return NextResponse.next();

  const { configured, response, supabase } = createSupabaseMiddlewareClient(request);
  if (!configured || !supabase) return legacyCookieProxy(request, route);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return loginRedirect(request);

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  const role = normalizeRole(profile?.role ?? user.user_metadata?.role);

  if (!isRoleAllowed(role, route.roles)) {
    return deniedRedirect(request, route.prefix);
  }

  return response;
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*", "/kitchen/:path*"],
};
