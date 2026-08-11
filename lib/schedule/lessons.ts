export type Lesson = {
  id: string;
  startsAt: string; // ISO timestamp
  endsAt: string; // ISO timestamp
  lessonType: string;
  skillLevel: string | null; // only set when lessonType === "private"
  groupCategory: string | null; // only set when lessonType === "group"
  status: string;
  notes: string | null;
  studentNames: string[];
};

// Shared shape for every lessons query in the app (teacher's own schedule,
// admin all-teachers, admin one-teacher) so the select string and row
// mapping only exist once.
export const LESSON_SELECT =
  "id, starts_at, ends_at, lesson_type, skill_level, group_category, status, notes, lesson_students(students(id, full_name))";

export type LessonRow = {
  id: string;
  starts_at: string;
  ends_at: string;
  lesson_type: string;
  skill_level: string | null;
  group_category: string | null;
  status: string;
  notes: string | null;
  lesson_students: { students: { id: string; full_name: string } | null }[] | null;
};

export function mapLessonRow(row: LessonRow): Lesson {
  return {
    id: row.id,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    lessonType: row.lesson_type,
    skillLevel: row.skill_level,
    groupCategory: row.group_category,
    status: row.status,
    notes: row.notes,
    studentNames: (row.lesson_students ?? [])
      .map((ls) => ls.students?.full_name)
      .filter((name): name is string => Boolean(name)),
  };
}

// Two lessons "clash" if their time ranges intersect. Cancelled lessons
// aren't actually happening, so they're excluded from consideration.
export function findOverlappingIds(lessons: Lesson[]): Set<string> {
  const active = lessons.filter((l) => l.status !== "cancelled");
  const overlapping = new Set<string>();

  for (let i = 0; i < active.length; i++) {
    const a = active[i];
    const aStart = new Date(a.startsAt).getTime();
    const aEnd = new Date(a.endsAt).getTime();
    for (let j = i + 1; j < active.length; j++) {
      const b = active[j];
      const bStart = new Date(b.startsAt).getTime();
      const bEnd = new Date(b.endsAt).getTime();
      if (aStart < bEnd && bStart < aEnd) {
        overlapping.add(a.id);
        overlapping.add(b.id);
      }
    }
  }

  return overlapping;
}
