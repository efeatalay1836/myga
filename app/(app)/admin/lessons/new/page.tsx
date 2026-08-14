import { requireAdminProfile } from "@/lib/supabase/dal";
import { createClient } from "@/lib/supabase/server";
import { LessonForm } from "../lesson-form";

export default async function NewLessonPage({
  searchParams,
}: {
  searchParams: Promise<{ teacherId?: string; date?: string }>;
}) {
  await requireAdminProfile();
  const params = await searchParams;
  const supabase = await createClient();

  const { data: teacherRows } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("role", "teacher")
    .eq("is_active", true)
    .order("full_name");

  return (
    <div className="flex flex-1 items-start justify-center px-4 py-6">
      <LessonForm
        mode="create"
        teachers={teacherRows ?? []}
        defaultDate={params.date}
        defaultTeacherId={params.teacherId}
      />
    </div>
  );
}
