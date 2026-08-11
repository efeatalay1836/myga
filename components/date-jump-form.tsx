"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DatePickerField } from "@/components/date-picker-field";
import { formatDateParam, type YMD } from "@/lib/schedule/date-range";
import { t } from "@/lib/i18n/tr";

// A GET form so jumping to a date works without JS for the navigation
// itself - only the date field's calendar popover needs client JS.
export function DateJumpForm({
  action,
  anchor,
  hiddenParams = {},
}: {
  action: string;
  anchor: YMD;
  hiddenParams?: Record<string, string>;
}) {
  const [value, setValue] = useState(formatDateParam(anchor));

  return (
    <form action={action} method="get" className="flex items-center gap-2">
      {Object.entries(hiddenParams).map(([name, hiddenValue]) => (
        <input key={name} type="hidden" name={name} value={hiddenValue} />
      ))}
      <div className="flex-1">
        <DatePickerField name="date" value={value} onChange={setValue} />
      </div>
      <Button
        type="submit"
        variant="outline"
        size="sm"
        className="h-11 shrink-0 px-3 text-base"
      >
        {t.datePicker.go}
      </Button>
    </form>
  );
}
