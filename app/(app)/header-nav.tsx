"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { t } from "@/lib/i18n/tr";

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={
        "flex h-11 items-center rounded-lg px-3 text-base font-medium hover:bg-muted " +
        (active ? "text-foreground" : "text-primary")
      }
    >
      {label}
    </Link>
  );
}

// Admin-only nav: always offers a way back to /admin (there was previously
// no link back from /schedule, a dead end), plus /schedule when it has
// anything in it for this admin.
export function HeaderNav({ showSchedule }: { showSchedule: boolean }) {
  const pathname = usePathname();

  return (
    <>
      <NavLink href="/admin" label={t.nav.admin} active={pathname.startsWith("/admin")} />
      {showSchedule && (
        <NavLink href="/schedule" label={t.nav.schedule} active={pathname.startsWith("/schedule")} />
      )}
    </>
  );
}
