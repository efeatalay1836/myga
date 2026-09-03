import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDateParam, getViewRange, ymdToInstant, type ScheduleView as ScheduleViewType, type YMD } from "@/lib/schedule/date-range";
import { LESSON_SELECT, mapLessonRow, type Lesson, type LessonRow } from "@/lib/schedule/lessons";
import { ScheduleView } from "../schedule/schedule-view";
import { TeacherPicker } from "./teacher-picker";
import { t } from "@/lib/i18n/tr";

type TeacherRow = { id: string; full_name: string };

export async function OneTeacherView({
  teacherId,
  view,
  anchor,
}: {
  teacherId: string | undefined;
  view: ScheduleViewType;
  anchor: YMD;
}) {
  const supabase = await createClient();

  const { data: teacherRows } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("role", "teacher")
    .eq("is_active", true)
    .order("full_name");
  const teachers = (teacherRows ?? []) as TeacherRow[];

  const selected = teacherId ? teachers.find((t) => t.id === teacherId) : undefined;

  if (!selected) {
    return (
      <div className="flex-1 px-4 py-4">
        <TeacherPicker
          teachers={teachers}
          basePath="/admin"
          extraParams={{ mode: "teacher", date: formatDateParam(anchor) }}
        />
      </div>
    );
  }

  const { start, end } = getViewRange(view, anchor);
  const { data: rows } = await supabase
    .from("lessons")
    .select(LESSON_SELECT)
    .eq("teacher_id", selected.id)
    .gte("starts_at", ymdToInstant(start).toISOString())
    .lt("starts_at", ymdToInstant(end).toISOString())
    .order("starts_at", { ascending: true });

  // See the comment in schedule/page.tsx: casting through `unknown` because
  // Supabase's select-string type inference can't specialize a non-literal string.
  const lessons: Lesson[] = ((rows ?? []) as unknown as LessonRow[]).map(mapLessonRow);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-3">
        <span className="truncate text-base font-semibold text-foreground">
          {selected.full_name}
        </span>
        <Link
          href={`/admin?mode=teacher&date=${formatDateParam(anchor)}`}
          className="flex h-11 items-center rounded-lg px-3 text-base font-medium text-primary hover:bg-muted"
        >
          {t.admin.changeTeacher}
        </Link>
      </div>
      <ScheduleView
        view={view}
        anchor={anchor}
        lessons={lessons}
        basePath="/admin"
        extraParams={{ mode: "teacher", teacherId: selected.id }}
        editable
        teacherId={selected.id}
      />
    </div>
  );
}
