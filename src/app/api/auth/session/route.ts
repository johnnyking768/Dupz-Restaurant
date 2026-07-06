import { NextResponse, type NextRequest } from "next/server";
import { roleRedirect } from "@/lib/auth/redirects";
import { findUserById } from "@/lib/server-store";
import { hasSupabaseConfig } from "@/lib/supabase/env";
import { getCurrentAppUser } from "@/lib/supabase/profiles";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  if (hasSupabaseConfig()) {
    const supabase = await createSupabaseServerClient();
    const user = await getCurrentAppUser(supabase);
    return NextResponse.json({
      user,
      redirectTo: user ? roleRedirect(user.role) : null,
      mode: "supabase",
    });
  }

  const session = request.cookies.get("dupz_session")?.value;
  const userId = session?.split("|")[0];
  const user = userId ? findUserById(userId) : null;
  if (!user) return NextResponse.json({ user: null });
  const { password, ...safeUser } = user;
  void password;
  return NextResponse.json({
    user: safeUser,
    redirectTo: roleRedirect(safeUser.role),
    mode: "legacy-demo",
  });
}
