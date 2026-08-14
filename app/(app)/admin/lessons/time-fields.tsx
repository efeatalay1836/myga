"use client";

import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { t } from "@/lib/i18n/tr";

const SELECT_CLASS =
  "h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

// 24-hour, e.g. "09:00" / "14:00" - the convention used in Turkey, matching
// the lesson cards. This is also exactly the "HH:MM" format the server
// expects, so it doubles as both the option label and its value.
function toHHMM(totalMinutes: number): string {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const hour = Math.floor(wrapped / 60);
  const minute = wrapped % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function parseHHMM(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

// Every 15 minutes across a full day.
const TIME_OPTIONS = Array.from({ length: 96 }, (_, i) => toHHMM(i * 15));

// Picks the duration dropdown value that reproduces the given start/end
// pair, or "custom" if the gap doesn't match any of the presets - used to
// prefill an existing lesson, which may have a non-standard length.
function matchingDuration(startTime: string, endTime: string): string {
  const start = parseHHMM(startTime);
  const end = parseHHMM(endTime);
  if (start === null || end === null) return "custom";
  const diff = end - start;
  const preset = t.lessonForm.durationOptions.find(
    (o) => o.value !== "custom" && Number(o.value) === diff
  );
  return preset ? preset.value : "custom";
}

export function TimeFields({
  defaultStartTime = "09:00",
  defaultEndTime,
}: {
  defaultStartTime?: string;
  // Omit for a new lesson (defaults to a 1-hour slot); pass the existing
  // end time when prefilling an edit so the duration dropdown can match it.
  defaultEndTime?: string;
}) {
  const [startTime, setStartTime] = useState(defaultStartTime);
  const initialEndTime =
    defaultEndTime ?? toHHMM((parseHHMM(defaultStartTime) ?? 0) + 60);
  const [duration, setDuration] = useState(() =>
    matchingDuration(defaultStartTime, initialEndTime)
  );
  const [customEndTime, setCustomEndTime] = useState(initialEndTime);

  const isCustom = duration === "custom";
  const startMinutes = parseHHMM(startTime) ?? 0;

  const computedEndTime = useMemo(() => {
    if (isCustom) return customEndTime;
    return toHHMM(startMinutes + Number(duration));
  }, [isCustom, customEndTime, startMinutes, duration]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="startTime">{t.lessonForm.startTime}</Label>
          <select
            id="startTime"
            name="startTime"
            required
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className={SELECT_CLASS}
          >
            {TIME_OPTIONS.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="duration">{t.lessonForm.duration}</Label>
          <select
            id="duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className={SELECT_CLASS}
          >
            {t.lessonForm.durationOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isCustom ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="endTime">{t.lessonForm.endTime}</Label>
          <select
            id="endTime"
            name="endTime"
            required
            value={customEndTime}
            onChange={(e) => setCustomEndTime(e.target.value)}
            className={SELECT_CLASS}
          >
            {TIME_OPTIONS.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-lg border border-border bg-muted px-3 py-2.5">
          <span className="text-base text-foreground">{t.lessonForm.endsAt}</span>
          <span className="text-base font-semibold text-foreground">{computedEndTime}</span>
          <input type="hidden" name="endTime" value={computedEndTime} />
        </div>
      )}
    </div>
  );
}
