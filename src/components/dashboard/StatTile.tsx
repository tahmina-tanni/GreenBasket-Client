import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export function StatTile({
  label,
  value,
  detail,
  Icon,
  href,
}: {
  label: string;
  value: string | number;
  detail?: string;
  Icon: LucideIcon;
  href?: string;
}) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-muted">{label}</p>
        <Icon aria-hidden className="size-5 shrink-0 text-brand-600" />
      </div>
      <p className="mt-2 text-2xl font-bold text-ink [overflow-wrap:anywhere] sm:text-3xl">
        {typeof value === "number" ? value.toLocaleString("en") : value}
      </p>
      {detail && <p className="mt-1 text-xs leading-5 text-muted">{detail}</p>}
    </>
  );
  const classes = "block h-full rounded-3xl border border-line bg-white p-4 shadow-card sm:p-5";
  return href ? (
    <Link
      href={href}
      className={`${classes} transition hover:border-brand-300 hover:bg-brand-50/40`}
    >
      {content}
    </Link>
  ) : (
    <div className={classes}>{content}</div>
  );
}
