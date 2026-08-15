import { requireAdminProfile } from "@/lib/supabase/dal";
import { TeacherForm } from "../teacher-form";

export default async function NewTeacherPage() {
  await requireAdminProfile();

  return (
    <div className="flex flex-1 items-start justify-center px-4 py-6">
      <TeacherForm mode="create" />
    </div>
  );
}
