"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdminProfile } from "@/lib/supabase/dal";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin-client";
import { t } from "@/lib/i18n/tr";

export type TeacherFormState = { error?: string } | undefined;
export type ToggleActiveState = { error?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The trigger raises this exact message (verified against the live
// database) when an update/delete would leave zero active admins.
// PostgREST surfaces a raised exception's text as the error's `message`,
// so matching on it lets a DB-level guard become a friendly UI message
// without duplicating the "is this the last admin" logic in JS.
const LAST_ADMIN_MESSAGE = "Cannot remove the last active admin";

function isLastAdminError(error: { message?: string } | null | undefined): boolean {
  return typeof error?.message === "string" && error.message.includes(LAST_ADMIN_MESSAGE);
}

function isDuplicateEmailError(error: { message?: string; code?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "email_exists") return true;
  return /already.*registered|already exists/i.test(error.message ?? "");
}

export async function createTeacher(
  _prevState: TeacherFormState,
  formData: FormData
): Promise<TeacherFormState> {
  await requireAdminProfile();

  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "").trim();
  const role = String(formData.get("role") ?? "").trim();

  if (!fullName) return { error: t.teacherActions.enterName };
  if (!EMAIL_RE.test(email)) return { error: t.teacherActions.enterValidEmail };
  if (password.length < 6) return { error: t.teacherActions.passwordTooShort };
  if (!(role in t.enums.role)) return { error: t.teacherActions.chooseRole };

  // Creating the auth user requires the service-role key (the anon-key
  // client has no admin API access). Everything below can fail (bad email,
  // network hiccup, RLS denial, etc) - none of it should bubble up as an
  // uncaught exception, and redirect() is called outside this block.
  let shouldRedirect = false;
  try {
    const adminClient = createAdminClient();

    const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError || !authData.user) {
      console.error("createTeacher: auth.admin.createUser failed", authError);
      return {
        error: isDuplicateEmailError(authError)
          ? t.teacherActions.emailTaken
          : `${t.teacherActions.createFailed} [DEBUG: ${authError?.message ?? "no user returned"}]`,
      };
    }

    // A DB trigger (handle_new_user) already inserts a row into profiles
    // for every new auth.users row, defaulting full_name to "" and role to
    // "teacher". So the row exists by the time createUser() returns - this
    // must update it (to set the real name/role), not insert a second one,
    // or it fails on the profiles primary key.
    const { error: profileError } = await adminClient
      .from("profiles")
      .update({ full_name: fullName, role })
      .eq("id", authData.user.id);

    if (profileError) {
      console.error("createTeacher: profiles update failed", profileError);
      // Best-effort rollback so a failed profile update doesn't leave an
      // orphaned, unusable auth account behind.
      await adminClient.auth.admin.deleteUser(authData.user.id).catch(() => {});
      return { error: `${t.teacherActions.createFailed} [DEBUG: ${profileError.message}]` };
    }

    shouldRedirect = true;
  } catch (err) {
    console.error("createTeacher: unexpected error", err);
    return {
      error: `${t.teacherActions.generic} [DEBUG: ${err instanceof Error ? err.message : String(err)}]`,
    };
  }

  if (shouldRedirect) {
    redirect("/admin/teachers");
  }
}

export async function updateTeacherProfile(
  _prevState: TeacherFormState,
  formData: FormData
): Promise<TeacherFormState> {
  await requireAdminProfile();

  const id = String(formData.get("id") ?? "").trim();
  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const role = String(formData.get("role") ?? "").trim();

  if (!id) return { error: t.teacherActions.generic };
  if (!fullName) return { error: t.teacherActions.enterName };
  if (!(role in t.enums.role)) return { error: t.teacherActions.chooseRole };

  let shouldRedirect = false;
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, phone, role })
      .eq("id", id);

    if (error) {
      return { error: isLastAdminError(error) ? t.teacherActions.lastAdminError : t.teacherActions.saveFailed };
    }

    shouldRedirect = true;
  } catch {
    return { error: t.teacherActions.generic };
  }

  if (shouldRedirect) {
    redirect("/admin/teachers");
  }
}

export async function toggleTeacherActive(
  _prevState: ToggleActiveState,
  formData: FormData
): Promise<ToggleActiveState> {
  await requireAdminProfile();

  const id = String(formData.get("id") ?? "").trim();
  const nextActive = formData.get("nextActive") === "1";

  if (!id) return { error: t.teacherActions.generic };

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ is_active: nextActive })
      .eq("id", id);

    if (error) {
      return { error: isLastAdminError(error) ? t.teacherActions.lastAdminError : t.teacherActions.toggleFailed };
    }
  } catch {
    return { error: t.teacherActions.generic };
  }

  // No redirect here (the toggle happens in place on the list), so the
  // refreshed is_active/role has to come from an explicit revalidation.
  revalidatePath("/admin/teachers");
  return undefined;
}
