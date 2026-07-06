import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { isRoleAllowed } from "@/lib/auth/roles";
import { findUserById } from "@/lib/server-store";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { getCurrentAppUser, type AppUser } from "@/lib/supabase/profiles";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Role, User } from "@/lib/types";

function publicDemoUser(user: User | null | undefined): AppUser | null {
  if (!user) return null;
  const { password, ...safeUser } = user;
  void password;
  return safeUser;
}

export async function getServerAuthUser(request?: NextRequest) {
  if (hasSupabaseConfig()) {
    const supabase = await createSupabaseServerClient();
    return getCurrentAppUser(supabase);
  }

  const session = request
    ? request.cookies.get("dupz_session")?.value
    : (await cookies()).get("dupz_session")?.value;
  const userId = session?.split("|")[0];
  return publicDemoUser(userId ? findUserById(userId) : null);
}

export async function requirePageRole(allowedRoles: Role[], currentPath: string) {
  const user = await getServerAuthUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(currentPath)}`);
  }

  if (!isRoleAllowed(user.role, allowedRoles)) {
    redirect(`/?denied=${encodeURIComponent(currentPath)}`);
  }

  return user;
}

export async function requireApiRole(request: NextRequest, allowedRoles: Role[]) {
  const user = await getServerAuthUser(request);

  if (!user) {
    return {
      user: null,
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }

  if (!isRoleAllowed(user.role, allowedRoles)) {
    return {
      user,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { user, response: null };
}
