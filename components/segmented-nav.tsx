import Link from "next/link";

export function SegmentedNav({
  ariaLabel,
  options,
}: {
  ariaLabel: string;
  options: { href: string; label: string; active: boolean }[];
}) {
  return (
    <nav aria-label={ariaLabel} className="flex gap-1 rounded-lg bg-muted p-1">
      {options.map((o) => (
        <Link
          key={o.href}
          href={o.href}
          aria-current={o.active ? "page" : undefined}
          className={
            "flex h-11 flex-1 items-center justify-center rounded-md text-base font-medium transition-colors " +
            (o.active
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground")
          }
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}
