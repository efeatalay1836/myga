"use server";

import { redirect } from "next/navigation";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { t } from "@/lib/i18n/tr";

export type LoginState = { error: string } | undefined;

const WRONG_CREDENTIALS = t.auth.errors.wrongCredentials;
const NETWORK_ERROR = t.auth.errors.network;
const INACTIVE_ERROR = t.auth.errors.inactive;
const GENERIC_ERROR = t.auth.errors.generic;

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return { error: t.auth.errors.missingCredentials };
  }

  // Everything here can fail (bad creds, no network, RLS denial, etc).
  // None of it should ever bubble up as an uncaught exception - redirect()
  // is the only thing allowed to throw, and it's called outside this block.
  let redirectTo: string | null = null;
  try {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return {
        error: isAuthRetryableFetchError(error)
          ? NETWORK_ERROR
          : WRONG_CREDENTIALS,
      };
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", data.user.id)
      .single();

    if (profileError || !profile?.is_active) {
      await supabase.auth.signOut();
      return { error: INACTIVE_ERROR };
    }

    redirectTo = profile.role === "admin" ? "/admin" : "/schedule";
  } catch (err) {
    return { error: isAuthRetryableFetchError(err) ? NETWORK_ERROR : GENERIC_ERROR };
  }

  if (redirectTo) {
    redirect(redirectTo);
  }
}
