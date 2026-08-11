import { requireAdminProfile } from "@/lib/supabase/dal";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Blocks the initial visit to /admin. The page itself re-checks this too,
  // since query-param navigation within /admin re-renders the page without
  // necessarily re-rendering this layout.
  await requireAdminProfile();
  return <>{children}</>;
}
