import { cache } from "react";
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
