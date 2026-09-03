import Link from "next/link";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DateJumpForm } from "@/components/date-jump-form";
import {
  formatDateParam,
  getViewRange,
  shiftAnchor,
  todayYMD,
  ymdToInstant,
  type YMD,
} from "@/lib/schedule/date-range";
import { formatInSchoolTz } from "@/lib/schedule/timezone";
import {
  LESSON_SELECT,
  findOverlappingIds,
  mapLessonRow,
  type Lesson,
  type LessonRow,
} from "@/lib/schedule/lessons";
import { LessonCard } from "../schedule/lesson-card";
import { t } from "@/lib/i18n/tr";

type TeacherRow = { id: string; full_name: string };
type LessonRowWithTeacher = LessonRow & { teacher_id: string };

function hrefFor(anchor: YMD, hideEmpty: boolean): string {
  const params = new URLSearchParams({ mode: "all", date: formatDateParam(anchor) });
  if (hideEmpty) params.set("hideEmpty", "1");
  return `/admin?${params.toString()}`;
}

function editHrefFor(lessonId: string, anchor: YMD): string {
  const params = new URLSearchParams({ mode: "all", date: formatDateParam(anchor) });
  return `/admin/lessons/${lessonId}/edit?${params.toString()}`;
}

export async function AllTeachersDay({
  anchor,
  hideEmpty,
}: {
  anchor: YMD;
  hideEmpty: boolean;
}) {
  const supabase = await createClient();
  const { start, end } = getViewRange("day", anchor);
  const startInstant = ymdToInstant(start);
  const endInstant = ymdToInstant(end);

  const [{ data: teacherRows }, { data: lessonRows }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "teacher")
      .eq("is_active", true)
      .order("full_name"),
    supabase
      .from("lessons")
      .select(`teacher_id, ${LESSON_SELECT}`)
      .gte("starts_at", startInstant.toISOString())
      .lt("starts_at", endInstant.toISOString())
      .order("starts_at", { ascending: true }),
  ]);

  // See the comment in schedule/page.tsx: casting through `unknown` because
  // Supabase's select-string type inference can't specialize a non-literal string.
  const lessonsByTeacher = new Map<string, Lesson[]>();
  for (const row of (lessonRows ?? []) as unknown as LessonRowWithTeacher[]) {
    const list = lessonsByTeacher.get(row.teacher_id) ?? [];
    list.push(mapLessonRow(row));
    lessonsByTeacher.set(row.teacher_id, list);
  }

  const teachers = (teacherRows ?? []) as TeacherRow[];
  const visibleTeachers = hideEmpty
    ? teachers.filter((t) => (lessonsByTeacher.get(t.id)?.length ?? 0) > 0)
    : teachers;

  const prevHref = hrefFor(shiftAnchor(anchor, "day", -1), hideEmpty);
  const nextHref = hrefFor(shiftAnchor(anchor, "day", 1), hideEmpty);
  const todayHref = hrefFor(todayYMD(), hideEmpty);
  const hideEmptyHref = hrefFor(anchor, !hideEmpty);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-col gap-3 border-b border-border bg-card px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <Link
              href={prevHref}
              aria-label={t.admin.previousDayAria}
              className="flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-muted"
            >
              <ChevronLeft className="size-5" />
            </Link>
            <Link
              href={nextHref}
              aria-label={t.admin.nextDayAria}
              className="flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-muted"
            >
              <ChevronRight className="size-5" />
            </Link>
          </div>
          <h1 className="flex-1 truncate text-center text-base font-semibold text-foreground">
            {formatInSchoolTz(startInstant, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </h1>
          <Link
            href={todayHref}
            className="flex h-11 items-center rounded-lg px-3 text-base font-medium text-primary hover:bg-muted"
          >
            {t.common.today}
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <DateJumpForm
            action="/admin"
            anchor={anchor}
            hiddenParams={hideEmpty ? { mode: "all", hideEmpty: "1" } : { mode: "all" }}
          />
          <Link
            href={hideEmptyHref}
            className="flex h-11 items-center gap-2 rounded-lg border border-border px-3 text-base text-foreground hover:bg-muted"
          >
            <span
              className={
                "flex size-5 shrink-0 items-center justify-center rounded border " +
                (hideEmpty
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input")
              }
              aria-hidden
            >
              {hideEmpty && <Check className="size-3.5" />}
            </span>
            {t.admin.hideEmptyTeachers}
          </Link>
        </div>
      </div>

      <div className="flex-1 px-4 py-4">
        {visibleTeachers.length === 0 ? (
          <p className="text-base text-muted-foreground">
            {teachers.length === 0
              ? t.admin.noActiveTeachers
              : t.admin.noTeachersWithLessons}
          </p>
        ) : (
          <div className="flex flex-col gap-6">
            {visibleTeachers.map((teacher) => {
              const teacherLessons = lessonsByTeacher.get(teacher.id) ?? [];
              const overlapping = findOverlappingIds(teacherLessons);
              return (
                <div key={teacher.id}>
                  <h2 className="mb-2 text-base font-semibold text-foreground">
                    {teacher.full_name}
                  </h2>
                  {teacherLessons.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t.schedule.noLessons}</p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {teacherLessons.map((lesson) => (
                        <LessonCard
                          key={lesson.id}
                          lesson={lesson}
                          overlapping={overlapping.has(lesson.id)}
                          href={editHrefFor(lesson.id, anchor)}
                          addedByTeacher={lesson.createdBy === teacher.id}
                        />
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
