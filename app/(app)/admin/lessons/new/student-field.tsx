"use client";

import { useState, useTransition } from "react";
import { Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createStudent } from "../actions";
import { t } from "@/lib/i18n/tr";

type StudentOption = { id: string; full_name: string };

export function StudentField({ students }: { students: StudentOption[] }) {
  const [allStudents, setAllStudents] = useState(students);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [newName, setNewName] = useState("");
  const [creating, startCreating] = useTransition();
  const [createError, setCreateError] = useState<string | null>(null);

  // Turkish-locale-aware casing: plain toLowerCase() turns "İ" into "i̇"
  // (with a combining dot), which wouldn't match a plain "i" typed by
  // someone searching for e.g. "İrem".
  const normalized = query.trim().toLocaleLowerCase("tr");
  const filtered = normalized
    ? allStudents.filter((s) => s.full_name.toLocaleLowerCase("tr").includes(normalized))
    : allStudents;
  const selected = allStudents.filter((s) => selectedIds.includes(s.id));

  function toggle(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleCreate() {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setCreateError(null);
    startCreating(async () => {
      const result = await createStudent(trimmed);
      if ("error" in result) {
        setCreateError(result.error);
        return;
      }
      setAllStudents((prev) => [...prev, result]);
      setSelectedIds((prev) => [...prev, result.id]);
      setNewName("");
      setQuery("");
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {selectedIds.map((id) => (
        <input key={id} type="hidden" name="studentIds" value={id} />
      ))}

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map((s) => (
            <span
              key={s.id}
              className="flex items-center gap-1.5 rounded-full bg-secondary py-1 pr-2 pl-3 text-sm text-secondary-foreground"
            >
              {s.full_name}
              <button
                type="button"
                onClick={() => toggle(s.id)}
                aria-label={t.lessonForm.removeStudent(s.full_name)}
                className="flex size-5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      <Input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t.lessonForm.searchStudents}
        aria-label={t.lessonForm.searchStudents}
        className="h-11 text-base"
      />
      <ul className="flex max-h-40 flex-col gap-1 overflow-y-auto rounded-lg border border-border p-1">
        {filtered.length === 0 ? (
          <li className="px-3 py-2 text-base text-muted-foreground">
            {t.lessonForm.noStudentsMatch}
          </li>
        ) : (
          filtered.map((s) => {
            const isSelected = selectedIds.includes(s.id);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => toggle(s.id)}
                  className={
                    "flex h-11 w-full items-center justify-between rounded-md px-3 text-left text-base " +
                    (isSelected
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-muted")
                  }
                >
                  {s.full_name}
                  {isSelected && <Check className="size-4" />}
                </button>
              </li>
            );
          })
        )}
      </ul>

      <div className="flex items-center gap-2 border-t border-border pt-2">
        <Input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={t.lessonForm.newStudentName}
          aria-label={t.lessonForm.newStudentName}
          className="h-11 flex-1 text-base"
        />
        <Button
          type="button"
          variant="outline"
          onClick={handleCreate}
          disabled={creating || !newName.trim()}
          className="h-11 shrink-0 px-3 text-base"
        >
          {creating ? t.common.adding : t.common.add}
        </Button>
      </div>
      {createError && <p className="text-sm text-destructive">{createError}</p>}
    </div>
  );
}
