"use server";

import { redirect } from "next/navigation";
import { getAuthedUser } from "@/lib/supabase/dal";
import { createClient } from "@/lib/supabase/server";
import { spellOutDate } from "@/lib/schedule/date-range";
import { parseLessonForm, findClashingLessonIds } from "@/lib/schedule/lesson-form-shared";
import type { LessonFormState } from "../admin/lessons/actions";
import { t } from "@/lib/i18n/tr";

export type { LessonFormState };

// Self-service lesson creation for a teacher's own schedule. The DB policy
// only allows an INSERT where teacher_id = created_by = the caller's own id
// (teachers have no update/delete permission on lessons at all) - this
// mirrors that exactly, and any rejection surfaces as a friendly message
// rather than an uncaught exception.
export async function createOwnLesson(
  _prevState: LessonFormState,
  formData: FormData
): Promise<LessonFormState> {
  const user = await getAuthedUser();
  if (!user) redirect("/login");

  const parsed = parseLessonForm(formData);
  if ("error" in parsed) return parsed;

  // The teacher picker is removed from this form and the field is locked to
  // the caller's own id client-side, but this guards against a tampered
  // teacherId regardless of what was actually submitted.
  if (parsed.teacherId !== user.id) {
    return { error: t.lessonActions.generic };
  }

  let shouldRedirect = false;
  try {
    const supabase = await createClient();

    if (!parsed.confirmClash) {
      const clashes = await findClashingLessonIds(
        supabase,
        parsed.teacherId,
        parsed.startsAt,
        parsed.endsAt
      );
      if (clashes.length > 0) {
        const spelledDate = spellOutDate({ year: parsed.year, month: parsed.month, day: parsed.day });
        return {
          clashWarning:
            clashes.length === 1
              ? t.lessonActions.clashSingle(spelledDate)
              : t.lessonActions.clashMultiple(clashes.length, spelledDate),
          pendingConfirm: true,
        };
      }
    }

    const { error: insertError } = await supabase.from("lessons").insert({
      teacher_id: parsed.teacherId,
      starts_at: parsed.startsAt.toISOString(),
      ends_at: parsed.endsAt.toISOString(),
      lesson_type: parsed.lessonType,
      skill_level: parsed.skillLevel,
      group_category: parsed.groupCategory,
      status: "scheduled",
      notes: parsed.notes || null,
      student_name: parsed.studentName,
      student_phone: parsed.studentPhone,
      created_by: user.id,
    });

    if (insertError) {
      console.error("createOwnLesson: insert failed", insertError);
      return { error: t.lessonActions.saveFailed };
    }

    shouldRedirect = true;
  } catch (err) {
    console.error("createOwnLesson: unexpected error", err);
    return { error: t.lessonActions.generic };
  }

  if (shouldRedirect) {
    redirect(`/schedule?date=${parsed.date}`);
  }
}
