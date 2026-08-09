import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import { LessonCard, type Lesson } from "./lesson-card";

const VIEWS: { value: ScheduleViewType; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

function hrefFor(view: ScheduleViewType, date: YMD): string {
  return `/schedule?view=${view}&date=${formatDateParam(date)}`;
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
}: {
  view: ScheduleViewType;
  anchor: YMD;
  lessons: Lesson[];
}) {
  const { start, end } = getViewRange(view, anchor);

  const inRange = lessons.filter((lesson) => {
    const t = new Date(lesson.startsAt);
    return t >= ymdToInstant(start) && t < ymdToInstant(end);
  });

  const prevHref = hrefFor(view, shiftAnchor(anchor, view, -1));
  const nextHref = hrefFor(view, shiftAnchor(anchor, view, 1));
  const todayHref = hrefFor(view, todayYMD());

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-col gap-3 border-b border-border bg-card px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <Link
              href={prevHref}
              aria-label="Previous"
              className="flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-muted"
            >
              <ChevronLeft className="size-5" />
            </Link>
            <Link
              href={nextHref}
              aria-label="Next"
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
            Today
          </Link>
        </div>

        <nav
          aria-label="Schedule view"
          className="flex gap-1 rounded-lg bg-muted p-1"
        >
          {VIEWS.map((v) => (
            <Link
              key={v.value}
              href={hrefFor(v.value, anchor)}
              aria-current={v.value === view ? "page" : undefined}
              className={
                "flex h-11 flex-1 items-center justify-center rounded-md text-base font-medium transition-colors " +
                (v.value === view
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground")
              }
            >
              {v.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex-1 px-4 py-4">
        {view === "month" ? (
          <MonthGrid anchor={anchor} lessons={inRange} />
        ) : view === "week" ? (
          <WeekAgenda start={start} lessons={inRange} />
        ) : (
          <DayAgenda lessons={inRange} />
        )}
      </div>
    </div>
  );
}

function DayAgenda({ lessons }: { lessons: Lesson[] }) {
  if (lessons.length === 0) {
    return (
      <p className="text-base text-muted-foreground">
        No lessons scheduled for this day.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {lessons.map((lesson) => (
        <LessonCard key={lesson.id} lesson={lesson} />
      ))}
    </ul>
  );
}

function WeekAgenda({ start, lessons }: { start: YMD; lessons: Lesson[] }) {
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
              {isToday && <Badge>Today</Badge>}
            </div>
            {dayLessons.length === 0 ? (
              <p className="text-sm text-muted-foreground">No lessons</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {dayLessons.map((lesson) => (
                  <LessonCard key={lesson.id} lesson={lesson} />
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function MonthGrid({ anchor, lessons }: { anchor: YMD; lessons: Lesson[] }) {
  const monthStart: YMD = { year: anchor.year, month: anchor.month, day: 1 };
  const gridStart = startOfWeek(monthStart);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));

  const today = todayYMD();

  return (
    <div>
      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
        {WEEKDAY_LABELS.map((w) => (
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
              href={hrefFor("day", day)}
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
