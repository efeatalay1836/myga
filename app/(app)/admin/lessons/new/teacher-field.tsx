"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { t } from "@/lib/i18n/tr";

type TeacherOption = { id: string; full_name: string };

export function TeacherField({
  teachers,
  defaultTeacherId,
}: {
  teachers: TeacherOption[];
  defaultTeacherId?: string;
}) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(defaultTeacherId ?? null);

  const selected = teachers.find((teacher) => teacher.id === selectedId);
  // Turkish-locale-aware casing: plain toLowerCase() turns "İ" into "i̇"
  // (with a combining dot), which wouldn't match a plain "i" typed by
  // someone searching for e.g. "İrem".
  const normalized = query.trim().toLocaleLowerCase("tr");
  const filtered = normalized
    ? teachers.filter((teacher) =>
        teacher.full_name.toLocaleLowerCase("tr").includes(normalized)
      )
    : teachers;

  return (
    <div className="flex flex-col gap-1.5">
      <input type="hidden" name="teacherId" value={selectedId ?? ""} />

      {selected ? (
        <div className="flex h-11 items-center justify-between gap-2 rounded-lg border border-input px-3">
          <span className="truncate text-base text-foreground">{selected.full_name}</span>
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="shrink-0 text-base font-medium text-primary"
          >
            {t.common.change}
          </button>
        </div>
      ) : (
        <>
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.lessonForm.searchTeachers}
            aria-label={t.lessonForm.searchTeachers}
            className="h-11 text-base"
          />
          <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto rounded-lg border border-border p-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-base text-muted-foreground">
                {t.lessonForm.noTeachersMatch}
              </li>
            ) : (
              filtered.map((teacher) => (
                <li key={teacher.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(teacher.id);
                      setQuery("");
                    }}
                    className="flex h-11 w-full items-center rounded-md px-3 text-left text-base text-foreground hover:bg-muted"
                  >
                    {teacher.full_name}
                  </button>
                </li>
              ))
            )}
          </ul>
        </>
      )}
    </div>
  );
}
