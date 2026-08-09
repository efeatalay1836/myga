import { createClient } from "@/lib/supabase/server";
import { getAuthedUser } from "@/lib/supabase/dal";
import {
  getViewRange,
  isScheduleView,
  parseDateParam,
  todayYMD,
  ymdToInstant,
  type ScheduleView,
} from "@/lib/schedule/date-range";
import { ScheduleView as ScheduleViewComponent } from "./schedule-view";
import type { Lesson } from "./lesson-card";

type LessonRow = {
  id: string;
  starts_at: string;
  ends_at: string;
  lesson_type: string;
  skill_level: string;
  status: string;
  notes: string | null;
  lesson_students: { students: { id: string; full_name: string } | null }[] | null;
};

export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; date?: string }>;
}) {
  const params = await searchParams;
  const view: ScheduleView = isScheduleView(params.view) ? params.view : "day";

  // "today" and day/week/month boundaries are resolved against the fixed
  // school timezone (lib/schedule/timezone.ts), not wherever this server
  // happens to run - so this anchor is already the correct, final answer
  // for every viewer. No client-side re-resolution or query padding needed.
  const anchor = parseDateParam(params.date) ?? todayYMD();
  const { start, end } = getViewRange(view, anchor);
  const startInstant = ymdToInstant(start);
  const endInstant = ymdToInstant(end);

  const user = await getAuthedUser();
  const supabase = await createClient();

  const { data: rows } = user
    ? await supabase
        .from("lessons")
        .select(
          "id, starts_at, ends_at, lesson_type, skill_level, status, notes, lesson_students(students(id, full_name))"
        )
        .eq("teacher_id", user.id)
        .gte("starts_at", startInstant.toISOString())
        .lt("starts_at", endInstant.toISOString())
        .order("starts_at", { ascending: true })
    : { data: [] as LessonRow[] };

  const lessons: Lesson[] = ((rows ?? []) as LessonRow[]).map((row) => ({
    id: row.id,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    lessonType: row.lesson_type,
    skillLevel: row.skill_level,
    status: row.status,
    notes: row.notes,
    studentNames: (row.lesson_students ?? [])
      .map((ls) => ls.students?.full_name)
      .filter((name): name is string => Boolean(name)),
  }));

  return <ScheduleViewComponent view={view} anchor={anchor} lessons={lessons} />;
}
