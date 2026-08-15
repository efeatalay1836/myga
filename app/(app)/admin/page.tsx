import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { requireAdminProfile } from "@/lib/supabase/dal";
import {
  formatDateParam,
  isScheduleView,
  parseDateParam,
  todayYMD,
  type ScheduleView,
} from "@/lib/schedule/date-range";
import { SegmentedNav } from "@/components/segmented-nav";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/tr";
import { AllTeachersDay } from "./all-teachers-view";
import { OneTeacherView } from "./one-teacher-view";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{
    mode?: string;
    date?: string;
    teacherId?: string;
    view?: string;
    hideEmpty?: string;
  }>;
}) {
  // Re-checked here (not just in the layout) so it's re-verified on every
  // mode/date/teacher navigation within /admin, not only the first visit.
  await requireAdminProfile();

  const params = await searchParams;
  const mode = params.mode === "teacher" ? "teacher" : "all";
  const anchor = parseDateParam(params.date) ?? todayYMD();
  const view: ScheduleView = isScheduleView(params.view) ? params.view : "day";
  const hideEmpty = params.hideEmpty === "1";
  const dateStr = formatDateParam(anchor);

  const allHref = `/admin?mode=all&date=${dateStr}`;
  const teacherHref = params.teacherId
    ? `/admin?mode=teacher&date=${dateStr}&teacherId=${params.teacherId}`
    : `/admin?mode=teacher&date=${dateStr}`;
  const addLessonHref =
    mode === "teacher" && params.teacherId
      ? `/admin/lessons/new?date=${dateStr}&teacherId=${params.teacherId}`
      : `/admin/lessons/new?date=${dateStr}`;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-col gap-3 border-b border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <SegmentedNav
              ariaLabel={t.admin.modeNavAriaLabel}
              options={[
                { href: allHref, label: t.admin.allTeachers, active: mode === "all" },
                { href: teacherHref, label: t.admin.oneTeacher, active: mode === "teacher" },
              ]}
            />
          </div>
          <Link
            href="/admin/teachers"
            aria-label={t.admin.manageTeachers}
            className="flex size-11 shrink-0 items-center justify-center rounded-lg text-foreground hover:bg-muted"
          >
            <Users className="size-5" />
          </Link>
          <Button asChild size="sm" className="h-11 gap-1.5 px-3 text-base">
            <Link href={addLessonHref}>
              <Plus className="size-4" />
              {t.admin.addLesson}
            </Link>
          </Button>
        </div>
      </div>

      {mode === "all" ? (
        <AllTeachersDay anchor={anchor} hideEmpty={hideEmpty} />
      ) : (
        <OneTeacherView teacherId={params.teacherId} view={view} anchor={anchor} />
      )}
    </div>
  );
}
