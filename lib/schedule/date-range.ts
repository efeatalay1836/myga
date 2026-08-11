import { formatInSchoolTz, getZonedParts, zonedToInstant } from "./timezone";

export type ScheduleView = "day" | "week" | "month";

export type YMD = { year: number; month: number; day: number }; // month is 1-12

const DATE_PARAM_RE = /^\d{4}-\d{2}-\d{2}$/;

// "Today" in the school's timezone - the same answer for every viewer,
// wherever the code runs.
export function todayYMD(): YMD {
  const p = getZonedParts(new Date());
  return { year: p.year, month: p.month, day: p.day };
}

// Which school-timezone calendar day an instant falls on.
export function ymdFromInstant(instant: Date | string): YMD {
  const date = typeof instant === "string" ? new Date(instant) : instant;
  const p = getZonedParts(date);
  return { year: p.year, month: p.month, day: p.day };
}

// The instant that is 00:00 in the school timezone on this calendar day.
export function ymdToInstant(ymd: YMD): Date {
  return zonedToInstant(ymd.year, ymd.month, ymd.day, 0, 0, 0);
}

export function parseDateParam(param: string | undefined): YMD | null {
  if (!param || !DATE_PARAM_RE.test(param)) return null;
  const [year, month, day] = param.split("-").map(Number);
  return { year, month, day };
}

export function formatDateParam({ year, month, day }: YMD): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function isScheduleView(value: string | undefined): value is ScheduleView {
  return value === "day" || value === "week" || value === "month";
}

export function isSameYMD(a: YMD, b: YMD): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

// Pure calendar-day bookkeeping (adding N days to a Y-M-D date) rather than
// a real timezone conversion, so a neutral UTC-anchored Date is fine here -
// there's no wall-clock/instant ambiguity to resolve.
export function addDays(ymd: YMD, days: number): YMD {
  const d = new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day + days));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

function addMonths(ymd: YMD, months: number): YMD {
  const d = new Date(Date.UTC(ymd.year, ymd.month - 1 + months, ymd.day));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

export function weekdayOf(ymd: YMD): number {
  // 0 = Sunday ... 6 = Saturday. Day-of-week for a calendar date is
  // timezone-independent once the date itself is resolved, so UTC math is
  // fine here too.
  return new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day)).getUTCDay();
}

// Spells a calendar date out in full, e.g. "12 Ağustos 2026", with the
// month named so there's no numeric day/month order for anyone to misread.
// Uses Intl with the locale explicitly fixed to "tr-TR" (via
// formatInSchoolTz) - not detected from the browser - so it can't drift
// from what's shown everywhere else, and produces the natural Turkish word
// order (weekday last: "12 Ağustos 2026 Çarşamba") rather than an
// English-style hand-built string.
export function spellOutDate(
  ymd: YMD,
  { includeWeekday = true }: { includeWeekday?: boolean } = {}
): string {
  return formatInSchoolTz(
    ymdToInstant(ymd),
    includeWeekday
      ? { weekday: "long", day: "numeric", month: "long", year: "numeric" }
      : { day: "numeric", month: "long", year: "numeric" }
  );
}

// Monday-start week.
export function startOfWeek(ymd: YMD): YMD {
  const mondayOffset = (weekdayOf(ymd) + 6) % 7; // Sun=0 -> 6, Mon=1 -> 0, ...
  return addDays(ymd, -mondayOffset);
}

// Half-open [start, end) range of calendar days covering the given view.
export function getViewRange(
  view: ScheduleView,
  anchor: YMD
): { start: YMD; end: YMD } {
  if (view === "day") {
    return { start: anchor, end: addDays(anchor, 1) };
  }
  if (view === "week") {
    const start = startOfWeek(anchor);
    return { start, end: addDays(start, 7) };
  }
  const start: YMD = { year: anchor.year, month: anchor.month, day: 1 };
  return { start, end: addMonths(start, 1) };
}

export function shiftAnchor(
  anchor: YMD,
  view: ScheduleView,
  direction: 1 | -1
): YMD {
  if (view === "day") return addDays(anchor, direction);
  if (view === "week") return addDays(anchor, direction * 7);
  // Force day 1 before shifting months so e.g. Jan 31 -> next month can't
  // overflow into March.
  return addMonths({ year: anchor.year, month: anchor.month, day: 1 }, direction);
}
