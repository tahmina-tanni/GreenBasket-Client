import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

/** Page numbers to show, with null for a gap: 1 … 4 5 6 … 12. */
export const pageWindow = (current: number, total: number): (number | null)[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (current >= total - 2) [total - 1, total - 2, total - 3].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return sorted.flatMap((page, i) => (i > 0 && page - sorted[i - 1] > 1 ? [null, page] : [page]));
};

const itemBase =
  "inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold transition";

export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const edge = (target: number, label: string, icon: React.ReactNode, disabled: boolean) =>
    disabled ? (
      <span aria-disabled className={cn(itemBase, "cursor-not-allowed text-muted/50")}>
        {icon}
        <span className="hidden sm:inline">{label}</span>
      </span>
    ) : (
      <Link
        href={hrefFor(target)}
        className={cn(itemBase, "text-ink hover:bg-brand-50")}
        aria-label={`${label} page`}
      >
        {icon}
        <span className="hidden sm:inline">{label}</span>
      </Link>
    );

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1">
      {edge(page - 1, "Previous", <ChevronLeft aria-hidden className="size-4" />, page <= 1)}
      <ul className="flex items-center gap-1">
        {pageWindow(page, totalPages).map((item, index) =>
          item === null ? (
            <li key={`gap-${index}`} aria-hidden className="px-1 text-muted">
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={hrefFor(item)}
                aria-current={item === page ? "page" : undefined}
                aria-label={`Page ${item}`}
                className={cn(
                  itemBase,
                  item === page
                    ? "bg-brand-700 text-white shadow-sm"
                    : "text-ink hover:bg-brand-50",
                )}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ul>
      {edge(page + 1, "Next", <ChevronRight aria-hidden className="size-4" />, page >= totalPages)}
    </nav>
  );
}
