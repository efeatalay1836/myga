import { createClient } from "@/lib/supabase/server";
import { zonedToInstant } from "@/lib/schedule/timezone";
import { t } from "@/lib/i18n/tr";

// Shared between the admin lesson form actions and a teacher's own
// self-service create action - both submit the same fields (admin's update
// additionally submits `status`, which create leaves unset and defaults to
// "scheduled" here). Kept in a plain module (not a "use server" file)
// because every export of a "use server" file is treated as a Server
// Action, which these helpers aren't.

const TIME_RE = /^\d{2}:\d{2}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type ParsedLessonForm = {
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

export function parseLessonForm(formData: FormData): ParsedLessonForm | { error: string } {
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

export async function findClashingLessonIds(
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
