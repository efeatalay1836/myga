import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getProfile } from "@/lib/supabase/dal";
import { signOut } from "./actions";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4">
        <span className="truncate font-heading text-base font-semibold text-foreground">
          MYGA
        </span>
        <div className="flex items-center gap-3">
          {profile?.full_name && (
            <span className="hidden max-w-32 truncate text-sm text-muted-foreground sm:inline">
              {profile.full_name}
            </span>
          )}
          <form action={signOut}>
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="h-11 gap-1.5 px-3 text-base"
            >
              <LogOut className="size-4" />
              Sign out
            </Button>
          </form>
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
