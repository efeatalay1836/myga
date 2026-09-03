import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SegmentedNav } from "@/components/segmented-nav";
import { DateJumpForm } from "@/components/date-jump-form";
import {
  addDays,
  formatDateParam,
  getViewRange,
  isSameYMD,
  shiftAnchor,
  startOfWeek,
  todayYMD,
  ymdFromInstant,
  ymdToInstant,
  type ScheduleView as ScheduleViewType,
  type YMD,
} from "@/lib/schedule/date-range";
import { formatInSchoolTz } from "@/lib/schedule/timezone";
import { t } from "@/lib/i18n/tr";
import { LessonCard, type Lesson } from "./lesson-card";

const VIEWS: { value: ScheduleViewType; label: string }[] = [
  { value: "day", label: t.schedule.day },
  { value: "week", label: t.schedule.week },
  { value: "month", label: t.schedule.month },
];

function hrefFor(
  basePath: string,
  extraParams: Record<string, string>,
  view: ScheduleViewType,
  date: YMD
): string {
  const params = new URLSearchParams({
    ...extraParams,
    view,
    date: formatDateParam(date),
  });
  return `${basePath}?${params.toString()}`;
}

function rangeLabel(view: ScheduleViewType, anchor: YMD, start: YMD): string {
  if (view === "day") {
    return formatInSchoolTz(ymdToInstant(anchor), {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }
  if (view === "week") {
    const lastDay = addDays(start, 6);
    const sameMonth = start.month === lastDay.month;
    const startLabel = formatInSchoolTz(ymdToInstant(start), {
      month: "short",
      day: "numeric",
    });
    const endLabel = formatInSchoolTz(
      ymdToInstant(lastDay),
      sameMonth ? { day: "numeric" } : { month: "short", day: "numeric" }
    );
    const endYear = formatInSchoolTz(ymdToInstant(lastDay), { year: "numeric" });
    return `${startLabel} – ${endLabel}, ${endYear}`;
  }
  return formatInSchoolTz(ymdToInstant(anchor), { month: "long", year: "numeric" });
}

export function ScheduleView({
  view,
  anchor,
  lessons,
  basePath = "/schedule",
  extraParams = {},
  editable = false,
  addLessonHref,
  teacherId,
}: {
  view: ScheduleViewType;
  anchor: YMD;
  lessons: Lesson[];
  basePath?: string;
  extraParams?: Record<string, string>;
  // Only ever set by the admin one-teacher view - a teacher's own schedule
  // is read-only, so its lesson cards never become edit links.
  editable?: boolean;
  // Only ever set on a teacher's own /schedule - lets them add their own
  // lessons without going through the admin area.
  addLessonHref?: string;
  // Only ever set by the admin one-teacher view - the teacher being viewed,
  // used to badge lessons that teacher added themselves (created_by ===
  // teacherId) rather than an admin scheduling for them.
  teacherId?: string;
}) {
  const { start, end } = getViewRange(view, anchor);

  const inRange = lessons.filter((lesson) => {
    const t = new Date(lesson.startsAt);
    return t >= ymdToInstant(start) && t < ymdToInstant(end);
  });

  const href = (v: ScheduleViewType, date: YMD) => hrefFor(basePath, extraParams, v, date);
  const prevHref = href(view, shiftAnchor(anchor, view, -1));
  const nextHref = href(view, shiftAnchor(anchor, view, 1));
  const todayHref = href(view, todayYMD());

  const lessonHref = editable
    ? (lessonId: string) => {
        const params = new URLSearchParams({ ...extraParams, view, date: formatDateParam(anchor) });
        return `/admin/lessons/${lessonId}/edit?${params.toString()}`;
      }
    : undefined;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-col gap-3 border-b border-border bg-card px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <Link
              href={prevHref}
              aria-label={t.schedule.previousAria}
              className="flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-muted"
            >
              <ChevronLeft className="size-5" />
            </Link>
            <Link
              href={nextHref}
              aria-label={t.schedule.nextAria}
              className="flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-muted"
            >
              <ChevronRight className="size-5" />
            </Link>
          </div>
          <h1 className="flex-1 truncate text-center text-base font-semibold text-foreground">
            {rangeLabel(view, anchor, start)}
          </h1>
          <Link
            href={todayHref}
            className="flex h-11 items-center rounded-lg px-3 text-base font-medium text-primary hover:bg-muted"
          >
            {t.common.today}
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1">
            <SegmentedNav
              ariaLabel={t.schedule.viewNavAriaLabel}
              options={VIEWS.map((v) => ({
                href: href(v.value, anchor),
                label: v.label,
                active: v.value === view,
              }))}
            />
          </div>
          {addLessonHref && (
            <Button asChild size="sm" className="h-11 shrink-0 gap-1.5 px-3 text-base">
              <Link href={addLessonHref}>
                <Plus className="size-4" />
                {t.admin.addLesson}
              </Link>
            </Button>
          )}
        </div>

        <DateJumpForm
          action={basePath}
          anchor={anchor}
          hiddenParams={{ ...extraParams, view }}
        />
      </div>

      <div className="flex-1 px-4 py-4">
        {view === "month" ? (
          <MonthGrid
            anchor={anchor}
            lessons={inRange}
            basePath={basePath}
            extraParams={extraParams}
          />
        ) : view === "week" ? (
          <WeekAgenda start={start} lessons={inRange} lessonHref={lessonHref} teacherId={teacherId} />
        ) : (
          <DayAgenda lessons={inRange} lessonHref={lessonHref} teacherId={teacherId} />
        )}
      </div>
    </div>
  );
}

function DayAgenda({
  lessons,
  lessonHref,
  teacherId,
}: {
  lessons: Lesson[];
  lessonHref?: (lessonId: string) => string;
  teacherId?: string;
}) {
  if (lessons.length === 0) {
    return <p className="text-base text-muted-foreground">{t.schedule.noLessonsDay}</p>;
  }
  return (
    <ul className="flex flex-col gap-2">
      {lessons.map((lesson) => (
        <LessonCard
          key={lesson.id}
          lesson={lesson}
          href={lessonHref?.(lesson.id)}
          addedByTeacher={teacherId !== undefined && lesson.createdBy === teacherId}
        />
      ))}
    </ul>
  );
}

function WeekAgenda({
  start,
  lessons,
  lessonHref,
  teacherId,
}: {
  start: YMD;
  lessons: Lesson[];
  lessonHref?: (lessonId: string) => string;
  teacherId?: string;
}) {
  const today = todayYMD();
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));

  return (
    <div className="flex flex-col gap-5">
      {days.map((day) => {
        const dayLessons = lessons.filter((lesson) =>
          isSameYMD(ymdFromInstant(lesson.startsAt), day)
        );
        const isToday = isSameYMD(day, today);

        return (
          <div key={formatDateParam(day)}>
            <div className="mb-2 flex items-center gap-2">
              <span
                className={
                  "text-sm font-semibold " +
                  (isToday ? "text-primary" : "text-foreground")
                }
              >
                {formatInSchoolTz(ymdToInstant(day), {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </span>
              {isToday && <Badge>{t.common.today}</Badge>}
            </div>
            {dayLessons.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t.schedule.noLessons}</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {dayLessons.map((lesson) => (
                  <LessonCard
                    key={lesson.id}
                    lesson={lesson}
                    href={lessonHref?.(lesson.id)}
                    addedByTeacher={teacherId !== undefined && lesson.createdBy === teacherId}
                  />
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

function MonthGrid({
  anchor,
  lessons,
  basePath,
  extraParams,
}: {
  anchor: YMD;
  lessons: Lesson[];
  basePath: string;
  extraParams: Record<string, string>;
}) {
  const monthStart: YMD = { year: anchor.year, month: anchor.month, day: 1 };
  const gridStart = startOfWeek(monthStart);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));

  const today = todayYMD();

  return (
    <div>
      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
        {t.schedule.weekdayShort.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day) => {
          const inMonth = day.month === anchor.month;
          const hasLessons = lessons.some((lesson) =>
            isSameYMD(ymdFromInstant(lesson.startsAt), day)
          );
          const isToday = isSameYMD(day, today);

          return (
            <Link
              key={formatDateParam(day)}
              href={hrefFor(basePath, extraParams, "day", day)}
              className={
                "flex aspect-square min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg text-sm " +
                (inMonth ? "text-foreground" : "text-muted-foreground/50") +
                (isToday
                  ? " bg-primary/10 font-semibold text-primary"
                  : " hover:bg-muted")
              }
            >
              <span>{day.day}</span>
              {hasLessons && (
                <span
                  className="size-1.5 rounded-full bg-accent-foreground"
                  aria-hidden
                />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
