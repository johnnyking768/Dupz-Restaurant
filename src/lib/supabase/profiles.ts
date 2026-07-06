import type { SupabaseClient, User as SupabaseAuthUser } from "@supabase/supabase-js";
import { normalizeRole } from "@/lib/auth/roles";
import type { Database } from "@/lib/supabase/database.types";
import type { User } from "@/lib/types";

export type AppUser = Omit<User, "password">;

const fallbackAvatar =
  "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=400&q=80";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

function readBooleanPrefs(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { orderUpdates: true, promos: true, reservationReminders: true };
  }

  const prefs = value as Record<string, unknown>;
  return {
    orderUpdates: typeof prefs.orderUpdates === "boolean" ? prefs.orderUpdates : true,
    promos: typeof prefs.promos === "boolean" ? prefs.promos : true,
    reservationReminders:
      typeof prefs.reservationReminders === "boolean" ? prefs.reservationReminders : true,
  };
}

export function profileToAppUser(authUser: SupabaseAuthUser, profile: ProfileRow | null): AppUser {
  const metadata = authUser.user_metadata ?? {};
  const name =
    profile?.full_name ??
    (typeof metadata.full_name === "string" ? metadata.full_name : null) ??
    (typeof metadata.name === "string" ? metadata.name : null) ??
    authUser.email?.split("@")[0] ??
    "DUPZ Guest";

  return {
    id: authUser.id,
    name,
    email: profile?.email ?? authUser.email ?? "",
    role: normalizeRole(profile?.role ?? metadata.role),
    phone: profile?.phone ?? (typeof metadata.phone === "string" ? metadata.phone : ""),
    avatar:
      profile?.avatar_url ??
      (typeof metadata.avatar_url === "string" ? metadata.avatar_url : null) ??
      fallbackAvatar,
    loyaltyPoints: profile?.loyalty_points ?? 0,
    tier: profile?.tier ?? "Bronze",
    addresses: [],
    notificationPrefs: readBooleanPrefs(profile?.notification_prefs),
  };
}

export async function getCurrentAppUser(supabase: SupabaseClient<Database>) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return profileToAppUser(user, profile);
}

export async function upsertProfileForAuthUser(
  supabase: SupabaseClient<Database>,
  authUser: SupabaseAuthUser,
  input: { name?: string; phone?: string },
) {
  const { error } = await supabase.from("profiles").upsert({
    id: authUser.id,
    email: authUser.email ?? null,
    full_name: input.name ?? null,
    phone: input.phone ?? null,
    role: "customer",
    updated_at: new Date().toISOString(),
  });

  if (error) throw error;
}
