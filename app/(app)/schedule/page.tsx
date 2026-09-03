import { createClient } from "@/lib/supabase/server";
import { getAuthedUser } from "@/lib/supabase/dal";
import {
  formatDateParam,
  getViewRange,
  isScheduleView,
  parseDateParam,
  todayYMD,
  ymdToInstant,
  type ScheduleView,
} from "@/lib/schedule/date-range";
import { LESSON_SELECT, mapLessonRow, type Lesson, type LessonRow } from "@/lib/schedule/lessons";
import { ScheduleView as ScheduleViewComponent } from "./schedule-view";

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
        .select(LESSON_SELECT)
        .eq("teacher_id", user.id)
        .gte("starts_at", startInstant.toISOString())
        .lt("starts_at", endInstant.toISOString())
        .order("starts_at", { ascending: true })
    : { data: [] as LessonRow[] };

  // Supabase infers a type from the select string, but LESSON_SELECT is a
  // plain `string` variable (not a literal), so without a generated
  // Database schema it can't specialize the row shape. Casting through
  // `unknown` overrides that with our own verified-correct LessonRow shape.
  const lessons: Lesson[] = ((rows ?? []) as unknown as LessonRow[]).map(mapLessonRow);

  return (
    <ScheduleViewComponent
      view={view}
      anchor={anchor}
      lessons={lessons}
      addLessonHref={`/schedule/new?date=${formatDateParam(anchor)}`}
    />
  );
}
