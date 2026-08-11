"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { createLesson, type LessonFormState } from "../actions";
import { TeacherField } from "./teacher-field";
import { StudentField } from "./student-field";
import { TimeFields } from "./time-fields";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePickerField } from "@/components/date-picker-field";
import { parseDateParam, spellOutDate } from "@/lib/schedule/date-range";
import { t } from "@/lib/i18n/tr";

const SELECT_CLASS =
  "h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function LessonForm({
  teachers,
  students,
  defaultDate,
  defaultTeacherId,
}: {
  teachers: { id: string; full_name: string }[];
  students: { id: string; full_name: string }[];
  defaultDate?: string;
  defaultTeacherId?: string;
}) {
  const [state, action, pending] = useActionState<LessonFormState, FormData>(
    createLesson,
    undefined
  );
  const [dateValue, setDateValue] = useState(defaultDate ?? "");
  const parsedDate = parseDateParam(dateValue);
  const [lessonType, setLessonType] = useState("private");

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle className="text-xl">{t.lessonForm.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={action} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>{t.lessonForm.teacher}</Label>
            <TeacherField teachers={teachers} defaultTeacherId={defaultTeacherId} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>{t.lessonForm.date}</Label>
            <DatePickerField name="date" value={dateValue} onChange={setDateValue} />
          </div>

          <TimeFields />

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="lessonType">{t.lessonForm.lessonType}</Label>
            <select
              id="lessonType"
              name="lessonType"
              required
              value={lessonType}
              onChange={(e) => setLessonType(e.target.value)}
              className={SELECT_CLASS}
            >
              {Object.entries(t.enums.lessonType).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {lessonType === "group" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="groupCategory">{t.lessonForm.groupCategory}</Label>
              <select
                id="groupCategory"
                name="groupCategory"
                required
                defaultValue=""
                className={SELECT_CLASS}
              >
                <option value="" disabled>
                  {t.lessonForm.chooseGroupCategory}
                </option>
                {Object.entries(t.enums.groupCategory).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {lessonType === "private" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="skillLevel">{t.lessonForm.skillLevel}</Label>
              <select
                id="skillLevel"
                name="skillLevel"
                required
                defaultValue="beginner"
                className={SELECT_CLASS}
              >
                {Object.entries(t.enums.skillLevel).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label>{t.lessonForm.students}</Label>
            <StudentField students={students} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="notes">{t.lessonForm.notes}</Label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              className="rounded-lg border border-input bg-transparent px-2.5 py-2 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          {state?.error && <p className="text-base text-destructive">{state.error}</p>}

          {state?.clashWarning && (
            <div className="flex flex-col gap-1 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2">
              <p className="text-base text-destructive">{state.clashWarning}</p>
              <p className="text-sm text-destructive">
                {parsedDate && t.lessonForm.savingForDate(spellOutDate(parsedDate))}
                {t.lessonForm.clashConfirmHint}
              </p>
              <input type="hidden" name="confirmClash" value="1" />
            </div>
          )}

          <div className="flex gap-2">
            <Button asChild variant="outline" className="h-11 flex-1 text-base">
              <Link href="/admin">{t.common.cancel}</Link>
            </Button>
            <Button type="submit" disabled={pending} className="h-11 flex-1 text-base">
              {pending
                ? t.common.saving
                : state?.pendingConfirm
                  ? t.lessonForm.saveAnyway
                  : t.common.save}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
