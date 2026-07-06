type SupabaseBrowserConfig = {
  url: string;
  anonKey: string;
};

type SupabaseServiceConfig = SupabaseBrowserConfig & {
  serviceRoleKey: string;
};

function assertHostedSupabaseUrl(url: string) {
  try {
    const hostname = new URL(url).hostname;
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "0.0.0.0" ||
      hostname === "::1" ||
      hostname === "[::1]"
    ) {
      throw new Error(
        "Local Supabase URLs are disabled for this project. Use your hosted Supabase project URL from the dashboard.",
      );
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes("Local Supabase URLs")) {
      throw error;
    }
    throw new Error("Supabase URL is invalid. Set NEXT_PUBLIC_SUPABASE_URL to your hosted project URL.");
  }
}

export function hasSupabaseConfig() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function getSupabaseBrowserConfig(): SupabaseBrowserConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY from your hosted project.",
    );
  }

  assertHostedSupabaseUrl(url);

  return { url, anonKey };
}

export function getSupabaseServiceConfig(): SupabaseServiceConfig {
  const { url, anonKey } = getSupabaseBrowserConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!serviceRoleKey) {
    throw new Error("Supabase service role key is missing. Set SUPABASE_SERVICE_ROLE_KEY.");
  }

  return { url, anonKey, serviceRoleKey };
}
