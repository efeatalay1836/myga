"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { t } from "@/lib/i18n/tr";

type TeacherOption = { id: string; full_name: string };

// Filters entirely client-side - with ~20 teachers the full list is cheap
// to ship, and it avoids a server round trip per keystroke.
export function TeacherPicker({
  teachers,
  basePath,
  extraParams,
}: {
  teachers: TeacherOption[];
  basePath: string;
  extraParams: Record<string, string>;
}) {
  const [query, setQuery] = useState("");

  // Turkish-locale-aware casing: plain toLowerCase() turns "İ" into "i̇"
  // (with a combining dot), which wouldn't match a plain "i" typed by
  // someone searching for e.g. "İrem".
  const normalized = query.trim().toLocaleLowerCase("tr");
  const filtered = normalized
    ? teachers.filter((teacher) =>
        teacher.full_name.toLocaleLowerCase("tr").includes(normalized)
      )
    : teachers;

  function hrefFor(teacherId: string): string {
    const params = new URLSearchParams({ ...extraParams, teacherId });
    return `${basePath}?${params.toString()}`;
  }

  return (
    <div className="flex flex-col gap-3">
      <Input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t.admin.searchTeachers}
        aria-label={t.admin.searchTeachers}
        className="h-11 text-base"
      />
      {filtered.length === 0 ? (
        <p className="text-base text-muted-foreground">{t.admin.noTeachersMatch(query)}</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {filtered.map((teacher) => (
            <li key={teacher.id}>
              <Link
                href={hrefFor(teacher.id)}
                className="flex h-11 items-center rounded-lg px-3 text-base text-foreground hover:bg-muted"
              >
                {teacher.full_name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
