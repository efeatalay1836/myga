"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createTeacher, updateTeacherProfile, type TeacherFormState } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { t } from "@/lib/i18n/tr";

const SELECT_CLASS =
  "h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export type TeacherEditData = {
  id: string;
  fullName: string;
  phone: string | null;
  role: string;
};

type TeacherFormProps = { mode: "create" } | { mode: "edit"; teacher: TeacherEditData };

export function TeacherForm(props: TeacherFormProps) {
  const { mode } = props;
  const action = mode === "edit" ? updateTeacherProfile : createTeacher;
  const [state, formAction, pending] = useActionState<TeacherFormState, FormData>(
    action,
    undefined
  );

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle className="text-xl">
          {mode === "edit" ? t.teacherForm.editTitle : t.teacherForm.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex flex-col gap-4">
          {mode === "edit" && <input type="hidden" name="id" value={props.teacher.id} />}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="fullName">{t.teacherForm.fullName}</Label>
            <Input
              id="fullName"
              name="fullName"
              type="text"
              required
              defaultValue={mode === "edit" ? props.teacher.fullName : undefined}
              className="h-11 text-base"
            />
          </div>

          {mode === "create" && (
            <>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">{t.teacherForm.email}</Label>
                <Input id="email" name="email" type="email" required className="h-11 text-base" />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="password">{t.teacherForm.tempPassword}</Label>
                <Input
                  id="password"
                  name="password"
                  type="text"
                  required
                  minLength={6}
                  className="h-11 text-base"
                />
                <p className="text-sm text-muted-foreground">{t.teacherForm.tempPasswordHint}</p>
              </div>
            </>
          )}

          {mode === "edit" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="phone">{t.teacherForm.phone}</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                defaultValue={props.teacher.phone ?? ""}
                className="h-11 text-base"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="role">{t.teacherForm.role}</Label>
            <select
              id="role"
              name="role"
              required
              defaultValue={mode === "edit" ? props.teacher.role : "teacher"}
              className={SELECT_CLASS}
            >
              {Object.entries(t.enums.role).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {state?.error && <p className="text-base text-destructive">{state.error}</p>}

          <div className="flex gap-2">
            <Button asChild variant="outline" className="h-11 flex-1 text-base">
              <Link href="/admin/teachers">{t.common.cancel}</Link>
            </Button>
            <Button type="submit" disabled={pending} className="h-11 flex-1 text-base">
              {pending ? t.common.saving : t.common.save}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
