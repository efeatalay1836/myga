"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { t } from "@/lib/i18n/tr";
import { TeacherRow } from "./teacher-row";

export type ProfileRow = {
  id: string;
  full_name: string;
  phone: string | null;
  role: string;
  is_active: boolean;
};

// Filters entirely client-side - same tradeoff as the teacher picker used
// elsewhere in admin: with ~20 profiles the full list is cheap to ship, and
// it avoids a server round trip per keystroke.
export function TeacherList({ teachers }: { teachers: ProfileRow[] }) {
  const [query, setQuery] = useState("");

  // Turkish-locale-aware casing: plain toLowerCase() turns "İ" into "i̇"
  // (with a combining dot), which wouldn't match a plain "i" typed by
  // someone searching for e.g. "İrem".
  const normalized = query.trim().toLocaleLowerCase("tr");
  const filtered = normalized
    ? teachers.filter((p) => p.full_name.toLocaleLowerCase("tr").includes(normalized))
    : teachers;

  return (
    <div className="flex flex-col gap-3">
      <Input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t.teachers.search}
        aria-label={t.teachers.search}
        className="h-11 text-base"
      />
      {teachers.length === 0 ? (
        <p className="text-base text-muted-foreground">{t.teachers.noProfiles}</p>
      ) : filtered.length === 0 ? (
        <p className="text-base text-muted-foreground">{t.teachers.noMatch(query)}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {filtered.map((profile) => (
            <TeacherRow key={profile.id} profile={profile} />
          ))}
        </ul>
      )}
    </div>
  );
}
