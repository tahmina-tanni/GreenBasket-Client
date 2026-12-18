import { AlertTriangle, PackageSearch, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/** Friendly empty state, e.g. "No products yet" or "No search results". */
export function EmptyState({
  title,
  description,
  action,
  icon: Icon = PackageSearch,
  className,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-3xl border border-dashed border-brand-200 bg-white/70 px-6 py-14 text-center",
        className,
      )}
    >
      <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <Icon aria-hidden className="size-7" />
      </span>
      <h3 className="mt-5 text-xl font-semibold text-brand-950">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

/** API failure message with a retry button. */
export function ErrorState({
  title = "We couldn't load this right now",
  message,
  onRetry,
  className,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center rounded-3xl border border-red-200 bg-red-50/60 px-6 py-12 text-center",
        className,
      )}
    >
      <span className="flex size-14 items-center justify-center rounded-2xl bg-white text-red-600">
        <AlertTriangle aria-hidden className="size-7" />
      </span>
      <h3 className="mt-5 text-xl font-semibold text-red-900">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-red-800">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-6" onClick={onRetry}>
          <RefreshCw aria-hidden className="size-4" /> Try again
        </Button>
      )}
    </div>
  );
}
