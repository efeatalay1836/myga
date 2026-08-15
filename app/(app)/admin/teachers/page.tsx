import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import { requireAdminProfile } from "@/lib/supabase/dal";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/tr";
import { TeacherList, type ProfileRow } from "./teacher-list";

export default async function TeachersPage() {
  await requireAdminProfile();

  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, is_active")
    .order("full_name");

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-col gap-3 border-b border-border bg-card px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/admin"
            className="flex h-11 items-center gap-1 rounded-lg px-2 text-base font-medium text-primary hover:bg-muted"
          >
            <ChevronLeft className="size-5" />
            {t.common.back}
          </Link>
          <h1 className="flex-1 truncate text-center text-base font-semibold text-foreground">
            {t.teachers.title}
          </h1>
          <Button asChild size="sm" className="h-11 gap-1.5 px-3 text-base">
            <Link href="/admin/teachers/new">
              <Plus className="size-4" />
              {t.teachers.addTeacher}
            </Link>
          </Button>
        </div>
      </div>

      <div className="flex-1 px-4 py-4">
        <TeacherList teachers={(rows ?? []) as ProfileRow[]} />
      </div>
    </div>
  );
}
