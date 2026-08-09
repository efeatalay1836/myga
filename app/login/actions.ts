"use server";

import { redirect } from "next/navigation";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error: string } | undefined;

const WRONG_CREDENTIALS = "Wrong email or password. Please try again.";
const NETWORK_ERROR =
  "Couldn't reach the server. Check your connection and try again.";
const INACTIVE_ERROR =
  "Your account has been deactivated. Contact your school admin.";
const GENERIC_ERROR = "Something went wrong. Please try again.";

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
    return { error: "Enter your email and password." };
  }

  // Everything here can fail (bad creds, no network, RLS denial, etc).
  // None of it should ever bubble up as an uncaught exception - redirect()
  // is the only thing allowed to throw, and it's called outside this block.
  let shouldRedirect = false;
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
      .select("is_active")
      .eq("id", data.user.id)
      .single();

    if (profileError || !profile?.is_active) {
      await supabase.auth.signOut();
      return { error: INACTIVE_ERROR };
    }

    shouldRedirect = true;
  } catch (err) {
    return { error: isAuthRetryableFetchError(err) ? NETWORK_ERROR : GENERIC_ERROR };
  }

  if (shouldRedirect) {
    redirect("/");
  }
}
