"use server";

import { redirect } from "next/navigation";
import { requireAdminProfile } from "@/lib/supabase/dal";
import { createClient } from "@/lib/supabase/server";
import { zonedToInstant } from "@/lib/schedule/timezone";
import { spellOutDate } from "@/lib/schedule/date-range";
import { t } from "@/lib/i18n/tr";

export type LessonFormState =
  | {
      error?: string;
      clashWarning?: string;
      pendingConfirm?: boolean;
    }
  | undefined;

const TIME_RE = /^\d{2}:\d{2}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function createLesson(
  _prevState: LessonFormState,
  formData: FormData
): Promise<LessonFormState> {
  const admin = await requireAdminProfile();

  const teacherId = String(formData.get("teacherId") ?? "").trim();
  const date = String(formData.get("date") ?? "").trim();
  const startTime = String(formData.get("startTime") ?? "").trim();
  const endTime = String(formData.get("endTime") ?? "").trim();
  const lessonType = String(formData.get("lessonType") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const studentIds = formData
    .getAll("studentIds")
    .map((v) => String(v).trim())
    .filter(Boolean);
  const confirmClash = formData.get("confirmClash") === "1";

  if (!teacherId) return { error: t.lessonActions.chooseTeacher };
  if (!DATE_RE.test(date)) return { error: t.lessonActions.chooseDate };
  if (!TIME_RE.test(startTime) || !TIME_RE.test(endTime)) {
    return { error: t.lessonActions.enterTimes };
  }
  if (!(lessonType in t.enums.lessonType)) {
    return { error: t.lessonActions.chooseLessonType };
  }
  if (studentIds.length === 0) return { error: t.lessonActions.pickStudent };

  // The database only allows these to be set for their matching lesson
  // type (and requires them there) - forcing the other one to null here
  // means a stale value from the form can't ever violate either
  // constraint, regardless of what was actually submitted.
  const rawSkillLevel = String(formData.get("skillLevel") ?? "").trim();
  const skillLevel = lessonType === "private" ? rawSkillLevel : null;
  if (lessonType === "private" && !(skillLevel && skillLevel in t.enums.skillLevel)) {
    return { error: t.lessonActions.chooseSkillLevel };
  }

  const rawGroupCategory = String(formData.get("groupCategory") ?? "").trim();
  const groupCategory = lessonType === "group" ? rawGroupCategory : null;
  if (lessonType === "group" && !(groupCategory && groupCategory in t.enums.groupCategory)) {
    return { error: t.lessonActions.chooseGroupCategory };
  }

  const [year, month, day] = date.split("-").map(Number);
  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);

  // Every entered time is Europe/Istanbul wall-clock time, same as display.
  const startsAt = zonedToInstant(year, month, day, startHour, startMinute);
  const endsAt = zonedToInstant(year, month, day, endHour, endMinute);

  if (endsAt <= startsAt) return { error: t.lessonActions.endAfterStart };

  // Everything below can fail (network hiccup, RLS denial, etc). None of it
  // should bubble up as an uncaught exception - redirect() is the only
  // thing allowed to throw, and it's called outside this block.
  let shouldRedirect = false;
  try {
    const supabase = await createClient();

    const { data: teacher } = await supabase
      .from("profiles")
      .select("id, role, is_active")
      .eq("id", teacherId)
      .single();

    if (!teacher || teacher.role !== "teacher" || !teacher.is_active) {
      return { error: t.lessonActions.chooseActiveTeacher };
    }

    if (!confirmClash) {
      const { data: clashes } = await supabase
        .from("lessons")
        .select("id")
        .eq("teacher_id", teacherId)
        .neq("status", "cancelled")
        .lt("starts_at", endsAt.toISOString())
        .gt("ends_at", startsAt.toISOString());

      if (clashes && clashes.length > 0) {
        const spelledDate = spellOutDate({ year, month, day });
        return {
          clashWarning:
            clashes.length === 1
              ? t.lessonActions.clashSingle(spelledDate)
              : t.lessonActions.clashMultiple(clashes.length, spelledDate),
          pendingConfirm: true,
        };
      }
    }

    const { data: lesson, error: insertError } = await supabase
      .from("lessons")
      .insert({
        teacher_id: teacherId,
        starts_at: startsAt.toISOString(),
        ends_at: endsAt.toISOString(),
        lesson_type: lessonType,
        skill_level: skillLevel,
        group_category: groupCategory,
        status: "scheduled",
        notes: notes || null,
        created_by: admin.id,
      })
      .select("id")
      .single();

    if (insertError || !lesson) {
      return { error: t.lessonActions.saveFailed };
    }

    const { error: linkError } = await supabase
      .from("lesson_students")
      .insert(studentIds.map((student_id) => ({ lesson_id: lesson.id, student_id })));

    if (linkError) {
      return { error: t.lessonActions.linkFailed };
    }

    shouldRedirect = true;
  } catch {
    return { error: t.lessonActions.generic };
  }

  if (shouldRedirect) {
    redirect(`/admin?mode=teacher&teacherId=${teacherId}&date=${date}`);
  }
}

export async function createStudent(
  fullName: string
): Promise<{ id: string; full_name: string } | { error: string }> {
  await requireAdminProfile();

  const trimmed = fullName.trim();
  if (!trimmed) return { error: t.lessonActions.enterName };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("students")
      .insert({ full_name: trimmed })
      .select("id, full_name")
      .single();

    if (error || !data) return { error: t.lessonActions.addStudentFailed };
    return data;
  } catch {
    return { error: t.lessonActions.generic };
  }
}
