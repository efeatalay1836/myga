import Link from "next/link";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getProfile } from "@/lib/supabase/dal";
import { signOut } from "./actions";
import { t } from "@/lib/i18n/tr";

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
          {t.brand.name}
        </span>
        <div className="flex items-center gap-3">
          {profile?.role === "admin" && (
            <Link
              href="/admin"
              className="flex h-11 items-center rounded-lg px-3 text-base font-medium text-primary hover:bg-muted"
            >
              {t.nav.admin}
            </Link>
          )}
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
              {t.nav.signOut}
            </Button>
          </form>
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
