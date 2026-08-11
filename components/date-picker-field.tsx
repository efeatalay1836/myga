"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { tr as trLocale } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  formatDateParam,
  parseDateParam,
  spellOutDate,
  todayYMD,
  type YMD,
} from "@/lib/schedule/date-range";
import { t } from "@/lib/i18n/tr";

// react-day-picker's own Date objects are only ever used here as an opaque
// "which calendar cell" carrier for the widget - always built from local
// Y/M/D components, never from parsing an ISO string, so the browser's own
// timezone can't skew which day they represent. The value that actually
// leaves this component is still the plain YYYY-MM-DD string, resolved
// through the existing Istanbul helpers exactly as before.
function ymdToLocalDate(ymd: YMD): Date {
  return new Date(ymd.year, ymd.month - 1, ymd.day);
}

function localDateToYmd(date: Date): YMD {
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

export function DatePickerField({
  name,
  value,
  onChange,
  placeholder = t.datePicker.choosePlaceholder,
}: {
  name: string;
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const parsed = parseDateParam(value);
  const today = todayYMD();
  const todayLocalDate = ymdToLocalDate(today);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <input type="hidden" name={name} value={value} />
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex h-11 w-full items-center gap-2 rounded-lg border border-input bg-transparent px-3 text-left text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
          <span className={parsed ? "" : "text-muted-foreground"}>
            {parsed ? spellOutDate(parsed, { includeWeekday: false }) : placeholder}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          locale={trLocale}
          selected={parsed ? ymdToLocalDate(parsed) : undefined}
          defaultMonth={parsed ? ymdToLocalDate(parsed) : todayLocalDate}
          today={todayLocalDate}
          captionLayout="dropdown"
          startMonth={new Date(today.year - 2, 0, 1)}
          endMonth={new Date(today.year + 3, 11, 1)}
          // Overrides the shadcn template's default, which formats the
          // month dropdown via `toLocaleString`. Explicit "tr-TR" here
          // (not the locale object's own `.code`) keeps this consistent
          // with how every other date/time string in the app is produced.
          formatters={{
            formatMonthDropdown: (date) =>
              new Intl.DateTimeFormat("tr-TR", { month: "long" }).format(date),
          }}
          onSelect={(date) => {
            if (!date) return;
            onChange(formatDateParam(localDateToYmd(date)));
            setOpen(false);
          }}
          className="[--cell-size:2.75rem]"
        />
      </PopoverContent>
    </Popover>
  );
}
