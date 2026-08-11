import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// cache() memoizes per request, so calling this from both a layout and a
// page in the same render doesn't cost two round trips to Supabase auth.
export const getAuthedUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

export type Profile = {
  id: string;
  full_name: string;
  role: "teacher" | "admin";
  is_active: boolean;
};

export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getAuthedUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active")
    .eq("id", user.id)
    .single();

  return data;
});

// Server-side guard for the admin area. Deliberately re-checked from both
// the admin layout (blocks the initial visit) and the admin page itself
// (re-verified on every navigation within /admin, since query-param
// navigations re-render the page even when the shared layout doesn't) -
// role is never trusted from the browser.
export async function requireAdminProfile(): Promise<Profile> {
  const profile = await getProfile();
  if (!profile || profile.role !== "admin" || !profile.is_active) {
    redirect("/schedule");
  }
  return profile;
}
