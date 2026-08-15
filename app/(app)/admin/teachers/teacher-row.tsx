"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toggleTeacherActive, type ToggleActiveState } from "./actions";
import { t } from "@/lib/i18n/tr";
import type { ProfileRow } from "./teacher-list";

export function TeacherRow({ profile }: { profile: ProfileRow }) {
  const [state, action, pending] = useActionState<ToggleActiveState, FormData>(
    toggleTeacherActive,
    undefined
  );

  return (
    <li
      className={
        "flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card px-3 py-3" +
        (!profile.is_active ? " opacity-60" : "")
      }
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="truncate text-base font-medium text-foreground">
            {profile.full_name}
          </span>
          <Badge variant="outline">{t.enums.role[profile.role] ?? profile.role}</Badge>
          {!profile.is_active && <Badge variant="destructive">{t.teachers.inactive}</Badge>}
        </div>
        {profile.phone && (
          <span className="truncate text-sm text-muted-foreground">{profile.phone}</span>
        )}
        {state?.error && <span className="text-sm text-destructive">{state.error}</span>}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Link
          href={`/admin/teachers/${profile.id}/edit`}
          className="flex h-11 items-center rounded-lg px-3 text-base font-medium text-primary hover:bg-muted"
        >
          {t.common.edit}
        </Link>
        <form action={action}>
          <input type="hidden" name="id" value={profile.id} />
          <input type="hidden" name="nextActive" value={profile.is_active ? "0" : "1"} />
          <Button
            type="submit"
            variant="outline"
            size="sm"
            disabled={pending}
            className="h-11 px-3 text-base"
          >
            {pending
              ? t.common.saving
              : profile.is_active
                ? t.teachers.deactivate
                : t.teachers.activate}
          </Button>
        </form>
      </div>
    </li>
  );
}
