"use client";

import { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteLesson, type DeleteLessonState } from "./actions";
import type { ReturnContext } from "./return-url";
import { t } from "@/lib/i18n/tr";

// Deliberately controlled (not left to AlertDialogAction's built-in
// close-on-click) so a failed delete keeps the dialog open with the error
// visible, instead of closing before the server has even responded.
export function DeleteLessonButton({
  lessonId,
  returnContext,
}: {
  lessonId: string;
  returnContext: ReturnContext;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<DeleteLessonState, FormData>(
    deleteLesson,
    undefined
  );

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="destructive"
          className="h-11 w-full gap-1.5 text-base"
        >
          <Trash2 className="size-4" />
          {t.common.delete}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="lessonId" value={lessonId} />
          <input type="hidden" name="returnMode" value={returnContext.mode} />
          <input type="hidden" name="returnDate" value={returnContext.date} />
          {returnContext.view && (
            <input type="hidden" name="returnView" value={returnContext.view} />
          )}
          {returnContext.teacherId && (
            <input type="hidden" name="returnTeacherId" value={returnContext.teacherId} />
          )}

          <AlertDialogHeader>
            <AlertDialogTitle>{t.lessonActions.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.lessonActions.deleteDescription}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={pending} className="h-11 text-base">
              {t.common.cancel}
            </AlertDialogCancel>
            <Button
              type="submit"
              variant="destructive"
              disabled={pending}
              className="h-11 text-base"
            >
              {pending ? t.common.deleting : t.common.delete}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
