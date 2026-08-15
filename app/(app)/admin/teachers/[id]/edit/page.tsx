import Link from "next/link";
import { requireAdminProfile } from "@/lib/supabase/dal";
import { createClient } from "@/lib/supabase/server";
import { TeacherForm } from "../../teacher-form";
import { t } from "@/lib/i18n/tr";

export default async function EditTeacherPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminProfile();
  const { id } = await params;

  const supabase = await createClient();
  const { data: row } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role")
    .eq("id", id)
    .maybeSingle();

  if (!row) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-6">
        <p className="text-base text-muted-foreground">{t.teacherActions.notFound}</p>
        <Link
          href="/admin/teachers"
          className="flex h-11 items-center rounded-lg px-3 text-base font-medium text-primary hover:bg-muted"
        >
          {t.common.back}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 items-start justify-center px-4 py-6">
      <TeacherForm
        mode="edit"
        teacher={{ id: row.id, fullName: row.full_name, phone: row.phone, role: row.role }}
      />
    </div>
  );
}
