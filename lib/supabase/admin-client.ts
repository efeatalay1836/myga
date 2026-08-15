import { createClient } from "@supabase/supabase-js";

// Service-role client - bypasses RLS entirely and can call the GoTrue admin
// API (auth.admin.*). Only ever import this from a "use server" action, and
// only for the specific operations the regular per-request (anon-key,
// RLS-scoped) client genuinely can't do, such as creating an auth user for
// a new teacher. Never send this key, or a client built from it, to the
// browser.
export function createAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not set - required to create teacher accounts."
    );
  }

  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
