"use server";

import { redirect } from "next/navigation";
import { requireAdminProfile } from "@/lib/supabase/dal";
import { createClient } from "@/lib/supabase/server";
import { zonedToInstant } from "@/lib/schedule/timezone";
import { spellOutDate } from "@/lib/schedule/date-range";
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

const TIME_RE = /^\d{2}:\d{2}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

type ParsedLessonForm = {
  teacherId: string;
  date: string;
  year: number;
  month: number;
  day: number;
  startsAt: Date;
  endsAt: Date;
  lessonType: string;
  skillLevel: string | null;
  groupCategory: string | null;
  status: string;
  studentName: string | null;
  studentPhone: string | null;
  notes: string;
  confirmClash: boolean;
};

// Shared by create and update - both forms submit the same fields (update
// additionally submits `status`, which create leaves unset and defaults to
// "scheduled" here).
function parseLessonForm(formData: FormData): ParsedLessonForm | { error: string } {
  const teacherId = String(formData.get("teacherId") ?? "").trim();
  const date = String(formData.get("date") ?? "").trim();
  const startTime = String(formData.get("startTime") ?? "").trim();
  const endTime = String(formData.get("endTime") ?? "").trim();
  const lessonType = String(formData.get("lessonType") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const status = String(formData.get("status") ?? "scheduled").trim();
  const confirmClash = formData.get("confirmClash") === "1";

  if (!teacherId) return { error: t.lessonActions.chooseTeacher };
  if (!DATE_RE.test(date)) return { error: t.lessonActions.chooseDate };
  if (!TIME_RE.test(startTime) || !TIME_RE.test(endTime)) {
    return { error: t.lessonActions.enterTimes };
  }
  if (!(lessonType in t.enums.lessonType)) {
    return { error: t.lessonActions.chooseLessonType };
  }
  if (!(status in t.enums.status)) {
    return { error: t.lessonActions.chooseStatus };
  }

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

  // Both optional. Phone follows the same "force null unless matching
  // type" pattern as skill level/group category above, but - unlike those -
  // isn't required even when the type matches (the database constraint only
  // forbids it outside private lessons, it doesn't require it within them).
  const studentName = String(formData.get("studentName") ?? "").trim() || null;
  const rawStudentPhone = String(formData.get("studentPhone") ?? "").trim();
  const studentPhone = lessonType === "private" ? rawStudentPhone || null : null;

  const [year, month, day] = date.split("-").map(Number);
  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);

  // Every entered time is Europe/Istanbul wall-clock time, same as display.
  const startsAt = zonedToInstant(year, month, day, startHour, startMinute);
  const endsAt = zonedToInstant(year, month, day, endHour, endMinute);

  if (endsAt <= startsAt) return { error: t.lessonActions.endAfterStart };

  return {
    teacherId,
    date,
    year,
    month,
    day,
    startsAt,
    endsAt,
    lessonType,
    skillLevel,
    groupCategory,
    status,
    studentName,
    studentPhone,
    notes,
    confirmClash,
  };
}

async function findClashingLessonIds(
  supabase: Awaited<ReturnType<typeof createClient>>,
  teacherId: string,
  startsAt: Date,
  endsAt: Date,
  excludeLessonId?: string
): Promise<string[]> {
  let query = supabase
    .from("lessons")
    .select("id")
    .eq("teacher_id", teacherId)
    .neq("status", "cancelled")
    .lt("starts_at", endsAt.toISOString())
    .gt("ends_at", startsAt.toISOString());
  if (excludeLessonId) query = query.neq("id", excludeLessonId);

  const { data } = await query;
  return (data ?? []).map((row) => row.id);
}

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
