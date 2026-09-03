import { redirect } from "next/navigation";
import { getAuthedUser } from "@/lib/supabase/dal";
import { LessonForm } from "../../admin/lessons/lesson-form";

export default async function NewOwnLessonPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const user = await getAuthedUser();
  if (!user) redirect("/login");

  const params = await searchParams;

  return (
    <div className="flex flex-1 items-start justify-center px-4 py-6">
      <LessonForm mode="create-own" teacherId={user.id} defaultDate={params.date} />
    </div>
  );
}
