// Where an edit/delete should send the admin back to - the admin view they
// opened the lesson from, on the same date they were looking at. Shared
// between the edit form's Cancel link (client) and the update/delete server
// actions' post-save redirect, so the two can never disagree about the URL
// shape.
export type ReturnContext = {
  mode: string; // "all" | "teacher"
  date: string; // YYYY-MM-DD
  view?: string;
  teacherId?: string;
};

export function buildReturnUrl(ctx: ReturnContext): string {
  if (ctx.mode === "teacher" && ctx.teacherId) {
    const params = new URLSearchParams({
      mode: "teacher",
      date: ctx.date,
      teacherId: ctx.teacherId,
    });
    if (ctx.view) params.set("view", ctx.view);
    return `/admin?${params.toString()}`;
  }
  const params = new URLSearchParams({ mode: "all", date: ctx.date });
  return `/admin?${params.toString()}`;
}
