import Link from "next/link";
import { requireAdminProfile } from "@/lib/supabase/dal";
import { createClient } from "@/lib/supabase/server";
import { formatDateParam, ymdFromInstant, todayYMD } from "@/lib/schedule/date-range";
import { formatInSchoolTz } from "@/lib/schedule/timezone";
import { LessonForm, type LessonEditData } from "../../lesson-form";
import { buildReturnUrl, type ReturnContext } from "../../return-url";
import { t } from "@/lib/i18n/tr";

type LessonEditRow = {
  id: string;
  teacher_id: string;
  starts_at: string;
  ends_at: string;
  lesson_type: string;
  skill_level: string | null;
  group_category: string | null;
  status: string;
  notes: string | null;
  student_name: string | null;
  student_phone: string | null;
};

export default async function EditLessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string; date?: string; view?: string; teacherId?: string }>;
}) {
  await requireAdminProfile();
  const { id } = await params;
  const query = await searchParams;

  const returnContext: ReturnContext = {
    mode: query.mode === "teacher" ? "teacher" : "all",
    date: query.date ?? formatDateParam(todayYMD()),
    view: query.view,
    teacherId: query.teacherId,
  };

  const supabase = await createClient();

  const [{ data: row }, { data: teacherRows }] = await Promise.all([
    supabase
      .from("lessons")
      .select(
        "id, teacher_id, starts_at, ends_at, lesson_type, skill_level, group_category, status, notes, student_name, student_phone"
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "teacher")
      .eq("is_active", true)
      .order("full_name"),
  ]);

  if (!row) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-6">
        <p className="text-base text-muted-foreground">{t.lessonActions.notFound}</p>
        <Link
          href={buildReturnUrl(returnContext)}
          className="flex h-11 items-center rounded-lg px-3 text-base font-medium text-primary hover:bg-muted"
        >
          {t.common.back}
        </Link>
      </div>
    );
  }

  // See the comment in schedule/page.tsx: casting through `unknown` because
  // Supabase's select-string type inference doesn't specialize from a
  // non-literal select string without a generated Database schema.
  const lessonRow = row as unknown as LessonEditRow;

  const lesson: LessonEditData = {
    id: lessonRow.id,
    teacherId: lessonRow.teacher_id,
    date: formatDateParam(ymdFromInstant(lessonRow.starts_at)),
    startTime: formatInSchoolTz(lessonRow.starts_at, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
    endTime: formatInSchoolTz(lessonRow.ends_at, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
    lessonType: lessonRow.lesson_type,
    skillLevel: lessonRow.skill_level,
    groupCategory: lessonRow.group_category,
    status: lessonRow.status,
    notes: lessonRow.notes ?? "",
    studentName: lessonRow.student_name,
    studentPhone: lessonRow.student_phone,
  };

  return (
    <div className="flex flex-1 items-start justify-center px-4 py-6">
      <LessonForm
        mode="edit"
        lesson={lesson}
        teachers={teacherRows ?? []}
        returnContext={returnContext}
      />
    </div>
  );
}
