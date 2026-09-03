"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { createLesson, updateLesson, type LessonFormState } from "./actions";
import { createOwnLesson } from "../../schedule/actions";
import { TeacherField } from "./teacher-field";
import { TimeFields } from "./time-fields";
import { DeleteLessonButton } from "./delete-lesson-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePickerField } from "@/components/date-picker-field";
import { parseDateParam, spellOutDate } from "@/lib/schedule/date-range";
import { buildReturnUrl, type ReturnContext } from "./return-url";
import { t } from "@/lib/i18n/tr";

const SELECT_CLASS =
  "h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

type TeacherOption = { id: string; full_name: string };

export type LessonEditData = {
  id: string;
  teacherId: string;
  date: string; // YYYY-MM-DD, school timezone
  startTime: string; // HH:MM, school timezone
  endTime: string; // HH:MM, school timezone
  lessonType: string;
  skillLevel: string | null;
  groupCategory: string | null;
  status: string;
  notes: string;
  studentName: string | null;
  studentPhone: string | null;
};

type LessonFormProps =
  | {
      mode: "create";
      teachers: TeacherOption[];
      defaultDate?: string;
      defaultTeacherId?: string;
    }
  | {
      // Self-service creation from a teacher's own /schedule: no teacher
      // picker, the lesson is always theirs.
      mode: "create-own";
      teacherId: string;
      defaultDate?: string;
    }
  | {
      mode: "edit";
      teachers: TeacherOption[];
      lesson: LessonEditData;
      returnContext: ReturnContext;
    };

export function LessonForm(props: LessonFormProps) {
  const { mode } = props;
  const teachers = mode === "create-own" ? [] : props.teachers;
  const action = mode === "edit" ? updateLesson : mode === "create-own" ? createOwnLesson : createLesson;
  const [state, formAction, pending] = useActionState<LessonFormState, FormData>(
    action,
    undefined
  );

  const [dateValue, setDateValue] = useState(
    mode === "edit" ? props.lesson.date : props.defaultDate ?? ""
  );
  const parsedDate = parseDateParam(dateValue);
  const [lessonType, setLessonType] = useState(
    mode === "edit" ? props.lesson.lessonType : "private"
  );

  const cancelHref =
    mode === "edit" ? buildReturnUrl(props.returnContext) : mode === "create-own" ? "/schedule" : "/admin";

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle className="text-xl">
          {mode === "edit" ? t.lessonForm.editTitle : t.lessonForm.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <form action={formAction} className="flex flex-col gap-4">
          {mode === "edit" && (
            <>
              <input type="hidden" name="lessonId" value={props.lesson.id} />
              <input type="hidden" name="returnMode" value={props.returnContext.mode} />
              <input type="hidden" name="returnDate" value={props.returnContext.date} />
              {props.returnContext.view && (
                <input type="hidden" name="returnView" value={props.returnContext.view} />
              )}
              {props.returnContext.teacherId && (
                <input
                  type="hidden"
                  name="returnTeacherId"
                  value={props.returnContext.teacherId}
                />
              )}
            </>
          )}

          {mode === "create-own" ? (
            <input type="hidden" name="teacherId" value={props.teacherId} />
          ) : (
            <div className="flex flex-col gap-1.5">
              <Label>{t.lessonForm.teacher}</Label>
              <TeacherField
                teachers={teachers}
                defaultTeacherId={mode === "edit" ? props.lesson.teacherId : props.defaultTeacherId}
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label>{t.lessonForm.date}</Label>
            <DatePickerField name="date" value={dateValue} onChange={setDateValue} />
          </div>

          <TimeFields
            defaultStartTime={mode === "edit" ? props.lesson.startTime : undefined}
            defaultEndTime={mode === "edit" ? props.lesson.endTime : undefined}
          />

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
                defaultValue={mode === "edit" ? props.lesson.groupCategory ?? "" : ""}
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
                defaultValue={mode === "edit" ? props.lesson.skillLevel ?? "beginner" : "beginner"}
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
            <Label htmlFor="studentName">{t.lessonForm.studentName}</Label>
            <Input
              id="studentName"
              name="studentName"
              type="text"
              defaultValue={mode === "edit" ? props.lesson.studentName ?? "" : undefined}
              className="h-11 text-base"
            />
          </div>

          {lessonType === "private" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="studentPhone">{t.lessonForm.studentPhone}</Label>
              <Input
                id="studentPhone"
                name="studentPhone"
                type="tel"
                defaultValue={mode === "edit" ? props.lesson.studentPhone ?? "" : undefined}
                className="h-11 text-base"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="notes">{t.lessonForm.notes}</Label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              defaultValue={mode === "edit" ? props.lesson.notes : undefined}
              className="rounded-lg border border-input bg-transparent px-2.5 py-2 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          {mode === "edit" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="status">{t.lessonForm.status}</Label>
              <select
                id="status"
                name="status"
                required
                defaultValue={props.lesson.status}
                className={SELECT_CLASS}
              >
                {Object.entries(t.enums.status).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          )}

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
              <Link href={cancelHref}>{t.common.cancel}</Link>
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

        {mode === "edit" && (
          <DeleteLessonButton lessonId={props.lesson.id} returnContext={props.returnContext} />
        )}
      </CardContent>
    </Card>
  );
}
