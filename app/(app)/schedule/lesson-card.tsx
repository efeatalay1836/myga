import { Badge } from "@/components/ui/badge";
import { DEFAULT_LESSON_TYPE_STYLE, LESSON_TYPE_STYLE } from "@/lib/schedule/labels";
import { formatInSchoolTz } from "@/lib/schedule/timezone";
import { t } from "@/lib/i18n/tr";
import type { Lesson } from "@/lib/schedule/lessons";

export type { Lesson };

function formatTime(iso: string): string {
  // 24-hour, e.g. "09:00" / "14:00" - the convention used in Turkey, and
  // consistent with the time dropdowns on the add-lesson form.
  return formatInSchoolTz(iso, { hour: "2-digit", minute: "2-digit", hour12: false });
}

export function LessonCard({
  lesson,
  overlapping = false,
}: {
  lesson: Lesson;
  // Only ever set by the admin all-teachers view - a teacher's own
  // schedule never flags this.
  overlapping?: boolean;
}) {
  const cancelled = lesson.status === "cancelled";
  const style = LESSON_TYPE_STYLE[lesson.lessonType] ?? DEFAULT_LESSON_TYPE_STYLE;

  return (
    <li
      className={
        "flex gap-3 rounded-lg border border-border bg-card px-3 py-3" +
        (overlapping ? " ring-2 ring-destructive" : "")
      }
      style={{ borderInlineStartWidth: 4, borderInlineStartColor: style.barColor }}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <span
            className={
              "text-base font-medium text-foreground" +
              (cancelled ? " text-muted-foreground line-through" : "")
            }
          >
            {formatTime(lesson.startsAt)} – {formatTime(lesson.endsAt)}
          </span>
          <div className="flex shrink-0 gap-1.5">
            {overlapping && <Badge variant="destructive">{t.lessonCard.clash}</Badge>}
            {cancelled && (
              <Badge variant="destructive">{t.enums.status.cancelled}</Badge>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline" className={style.badgeClassName}>
            {t.enums.lessonType[lesson.lessonType] ?? lesson.lessonType}
          </Badge>
          {lesson.groupCategory && (
            <Badge variant="secondary">
              {t.enums.groupCategory[lesson.groupCategory] ?? lesson.groupCategory}
            </Badge>
          )}
          {lesson.skillLevel && (
            <Badge variant="secondary">
              {t.enums.skillLevel[lesson.skillLevel] ?? lesson.skillLevel}
            </Badge>
          )}
        </div>

        <p className="truncate text-base text-foreground">
          {lesson.studentNames.length > 0
            ? lesson.studentNames.join(", ")
            : t.lessonCard.noStudents}
        </p>

        {lesson.notes && (
          <p className="truncate text-sm text-muted-foreground">{lesson.notes}</p>
        )}
      </div>
    </li>
  );
}
