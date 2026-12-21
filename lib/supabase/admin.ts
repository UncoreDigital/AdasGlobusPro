import { timingSafeEqual } from "node:crypto";
import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

function safeSecretMatch(provided: string | null | undefined, expected: string | undefined): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function extractBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

export function createServiceRoleClient(): SupabaseClient<Database> | null {
  const u = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!u || !key) return null;

  return createSupabaseClient<Database>(u, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function hasCronSecret(request: Request): boolean {
  const token = extractBearerToken(request);
  return (
    safeSecretMatch(token, process.env.CRON_SECRET) ||
    safeSecretMatch(token, process.env.AUTOMATION_API_KEY)
  );
}

/**
 * Resolves an authorised admin Supabase client for API routes:
 *  1. `Authorization: Bearer <AUTOMATION_API_KEY|CRON_SECRET>` with `SUPABASE_SERVICE_ROLE_KEY`.
 *  2. `Authorization: Bearer <supabase_access_token>` (admin user JWT).
 *  3. Signed-in admin browser session cookie.
 */
export async function resolveAdminApiClient(
  request: Request
): Promise<
  | { ok: true; client: SupabaseClient<Database>; mode: "automation" | "session" }
  | { ok: false; status: 401 | 503; error: string }
> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    return { ok: false, status: 503, error: "Supabase is not configured." };
  }

  const token = extractBearerToken(request);
  if (
    token &&
    (safeSecretMatch(token, process.env.AUTOMATION_API_KEY) ||
      safeSecretMatch(token, process.env.CRON_SECRET))
  ) {
    const serviceClient = createServiceRoleClient();
    if (!serviceClient) {
      return {
        ok: false,
        status: 503,
        error: "SUPABASE_SERVICE_ROLE_KEY must be set to use automation API keys.",
      };
    }
    return { ok: true, client: serviceClient, mode: "automation" };
  }

  if (token) {
    const tokenClient = createSupabaseClient<Database>(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const {
      data: { user },
    } = await tokenClient.auth.getUser(token);
    if (!user) {
      return { ok: false, status: 401, error: "Invalid or expired token." };
    }
    return { ok: true, client: tokenClient, mode: "session" };
  }

  const sessionClient = createClient();
  if (!sessionClient) {
    return { ok: false, status: 503, error: "Supabase is not configured." };
  }
  const {
    data: { user },
  } = await sessionClient.auth.getUser();
  if (!user) {
    return { ok: false, status: 401, error: "Not signed in." };
  }

  return { ok: true, client: sessionClient as unknown as SupabaseClient<Database>, mode: "session" };
}
