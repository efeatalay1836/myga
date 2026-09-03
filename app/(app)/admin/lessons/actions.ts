"use server";

import { redirect } from "next/navigation";
import { requireAdminProfile } from "@/lib/supabase/dal";
import { createClient } from "@/lib/supabase/server";
import { spellOutDate } from "@/lib/schedule/date-range";
import { parseLessonForm, findClashingLessonIds } from "@/lib/schedule/lesson-form-shared";
import { buildReturnUrl } from "./return-url";
import { t } from "@/lib/i18n/tr";

export type LessonFormState =
  | {
      error?: string;
      clashWarning?: string;
      pendingConfirm?: boolean;
    }
  | undefined;

export type DeleteLessonState = { error?: string } | undefined;

function readReturnContext(formData: FormData) {
  return {
    mode: String(formData.get("returnMode") ?? "").trim(),
    date: String(formData.get("returnDate") ?? "").trim(),
    view: String(formData.get("returnView") ?? "").trim() || undefined,
    teacherId: String(formData.get("returnTeacherId") ?? "").trim() || undefined,
  };
}

export async function createLesson(
  _prevState: LessonFormState,
  formData: FormData
): Promise<LessonFormState> {
  const admin = await requireAdminProfile();

  const parsed = parseLessonForm(formData);
  if ("error" in parsed) return parsed;

  // Everything below can fail (network hiccup, RLS denial, etc). None of it
  // should bubble up as an uncaught exception - redirect() is the only
  // thing allowed to throw, and it's called outside this block.
  let shouldRedirect = false;
  try {
    const supabase = await createClient();

    const { data: teacher } = await supabase
      .from("profiles")
      .select("id, role, is_active")
      .eq("id", parsed.teacherId)
      .single();

    if (!teacher || teacher.role !== "teacher" || !teacher.is_active) {
      return { error: t.lessonActions.chooseActiveTeacher };
    }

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
      created_by: admin.id,
    });

    if (insertError) {
      return { error: t.lessonActions.saveFailed };
    }

    shouldRedirect = true;
  } catch {
    return { error: t.lessonActions.generic };
  }

  if (shouldRedirect) {
    redirect(`/admin?mode=teacher&teacherId=${parsed.teacherId}&date=${parsed.date}`);
  }
}

export async function updateLesson(
  _prevState: LessonFormState,
  formData: FormData
): Promise<LessonFormState> {
  await requireAdminProfile();

  const lessonId = String(formData.get("lessonId") ?? "").trim();
  if (!lessonId) return { error: t.lessonActions.generic };

  const parsed = parseLessonForm(formData);
  if ("error" in parsed) return parsed;

  const returnContext = readReturnContext(formData);

  let shouldRedirect = false;
  try {
    const supabase = await createClient();

    const { data: teacher } = await supabase
      .from("profiles")
      .select("id, role, is_active")
      .eq("id", parsed.teacherId)
      .single();

    if (!teacher || teacher.role !== "teacher" || !teacher.is_active) {
      return { error: t.lessonActions.chooseActiveTeacher };
    }

    if (!parsed.confirmClash) {
      const clashes = await findClashingLessonIds(
        supabase,
        parsed.teacherId,
        parsed.startsAt,
        parsed.endsAt,
        lessonId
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

    const { error: updateError } = await supabase
      .from("lessons")
      .update({
        teacher_id: parsed.teacherId,
        starts_at: parsed.startsAt.toISOString(),
        ends_at: parsed.endsAt.toISOString(),
        lesson_type: parsed.lessonType,
        skill_level: parsed.skillLevel,
        group_category: parsed.groupCategory,
        status: parsed.status,
        notes: parsed.notes || null,
        student_name: parsed.studentName,
        student_phone: parsed.studentPhone,
      })
      .eq("id", lessonId);

    if (updateError) {
      return { error: t.lessonActions.saveFailed };
    }

    shouldRedirect = true;
  } catch {
    return { error: t.lessonActions.generic };
  }

  if (shouldRedirect) {
    redirect(buildReturnUrl(returnContext));
  }
}

export async function deleteLesson(
  _prevState: DeleteLessonState,
  formData: FormData
): Promise<DeleteLessonState> {
  await requireAdminProfile();

  const lessonId = String(formData.get("lessonId") ?? "").trim();
  if (!lessonId) return { error: t.lessonActions.generic };

  const returnContext = readReturnContext(formData);

  let shouldRedirect = false;
  try {
    const supabase = await createClient();

    const { error } = await supabase.from("lessons").delete().eq("id", lessonId);

    if (error) return { error: t.lessonActions.deleteFailed };

    shouldRedirect = true;
  } catch {
    return { error: t.lessonActions.generic };
  }

  if (shouldRedirect) {
    redirect(buildReturnUrl(returnContext));
  }
}
