// Every lesson time and every day/week/month boundary in the schedule is
// resolved against this single timezone, for every viewer, regardless of
// their device's timezone. Change it here to change it everywhere.
export const SCHOOL_TIMEZONE = "Europe/Istanbul";

type ZonedParts = {
  year: number;
  month: number; // 1-12
  day: number;
  hour: number;
  minute: number;
  second: number;
};

const partsFormatter = new Intl.DateTimeFormat("tr-TR", {
  timeZone: SCHOOL_TIMEZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

// The wall-clock date/time as observed in SCHOOL_TIMEZONE for a given
// instant. This is what "which day does this lesson fall on" is based on -
// never the runtime's (server or browser) local timezone.
export function getZonedParts(instant: Date): ZonedParts {
  const map: Record<string, string> = {};
  for (const { type, value } of partsFormatter.formatToParts(instant)) {
    map[type] = value;
  }
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
  };
}

// SCHOOL_TIMEZONE's offset from UTC at a given instant, derived by asking
// Intl what wall-clock time that instant is in the zone - not a hardcoded
// hour offset - so this stays correct even if SCHOOL_TIMEZONE is later
// changed to a zone that observes DST.
function zoneOffsetMs(instant: Date): number {
  const p = getZonedParts(instant);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - instant.getTime();
}

// Converts a wall-clock date/time meant as "local time in SCHOOL_TIMEZONE"
// into the absolute instant (UTC) it represents.
export function zonedToInstant(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0
): Date {
  const guessMs = Date.UTC(year, month - 1, day, hour, minute, second);
  const offset = zoneOffsetMs(new Date(guessMs));
  let instantMs = guessMs - offset;

  // Re-derive the offset from the corrected instant and adjust once more
  // if it changed - covers the rare case where the guess landed on the
  // other side of a DST transition from the real answer.
  const offset2 = zoneOffsetMs(new Date(instantMs));
  if (offset2 !== offset) {
    instantMs = guessMs - offset2;
  }
  return new Date(instantMs);
}

// Every user-facing date/time string in the schedule should go through
// this, so SCHOOL_TIMEZONE is the one and only source of truth for what
// "now", "today", and lesson times mean - it can't be silently overridden
// by a caller since it's applied last. Locale is explicitly fixed to
// "tr-TR" (not detected from the browser) so month/weekday names are always
// Turkish and always spelled the same way, regardless of viewer settings.
export function formatInSchoolTz(
  instant: Date | string,
  options: Intl.DateTimeFormatOptions
): string {
  const date = typeof instant === "string" ? new Date(instant) : instant;
  return new Intl.DateTimeFormat("tr-TR", {
    ...options,
    timeZone: SCHOOL_TIMEZONE,
  }).format(date);
}
