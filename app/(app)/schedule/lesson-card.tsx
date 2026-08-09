import { Badge } from "@/components/ui/badge";
import {
  DEFAULT_LESSON_TYPE_STYLE,
  LESSON_TYPE_LABEL,
  LESSON_TYPE_STYLE,
  SKILL_LEVEL_LABEL,
} from "@/lib/schedule/labels";
import { formatInSchoolTz } from "@/lib/schedule/timezone";

export type Lesson = {
  id: string;
  startsAt: string; // ISO timestamp
  endsAt: string; // ISO timestamp
  lessonType: string;
  skillLevel: string;
  status: string;
  notes: string | null;
  studentNames: string[];
};

function formatTime(iso: string): string {
  return formatInSchoolTz(iso, { hour: "numeric", minute: "2-digit" });
}

export function LessonCard({ lesson }: { lesson: Lesson }) {
  const cancelled = lesson.status === "cancelled";
  const style = LESSON_TYPE_STYLE[lesson.lessonType] ?? DEFAULT_LESSON_TYPE_STYLE;

  return (
    <li
      className="flex gap-3 rounded-lg border border-border bg-card px-3 py-3"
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
          {cancelled && (
            <Badge variant="destructive" className="shrink-0">
              Cancelled
            </Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline" className={style.badgeClassName}>
            {LESSON_TYPE_LABEL[lesson.lessonType] ?? lesson.lessonType}
          </Badge>
          <Badge variant="secondary">
            {SKILL_LEVEL_LABEL[lesson.skillLevel] ?? lesson.skillLevel}
          </Badge>
        </div>

        <p className="truncate text-base text-foreground">
          {lesson.studentNames.length > 0
            ? lesson.studentNames.join(", ")
            : "No students listed"}
        </p>

        {lesson.notes && (
          <p className="truncate text-sm text-muted-foreground">{lesson.notes}</p>
        )}
      </div>
    </li>
  );
}
