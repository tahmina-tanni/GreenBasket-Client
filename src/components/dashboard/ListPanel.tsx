"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Pagination } from "@/components/shop/Pagination";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/StateMessage";
import type { useListParams } from "@/hooks/useListParams";
import type { PaginationMeta } from "@/types/api";

type ListParams = ReturnType<typeof useListParams>;

export interface ListFilter {
  name: string;
  label: string;
  options: { value: string; label: string }[];
}

const controlClasses =
  "h-11 w-full rounded-xl border border-line bg-white text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100";

function SearchBox({
  params,
  initial,
  placeholder,
}: {
  params: ListParams;
  initial: string;
  placeholder: string;
}) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="relative min-w-0 flex-1 basis-56">
      <Search
        aria-hidden
        className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        maxLength={60}
        defaultValue={initial}
        onChange={(event) => {
          const { value } = event.target;
          clearTimeout(timer.current);
          timer.current = setTimeout(() => params.setParams({ search: value.trim() }), 350);
        }}
        className={`${controlClasses} pl-11 pr-4`}
      />
    </div>
  );
}

/** Search, filters, pagination and the loading, empty and error states around any list. */
export function ListPanel({
  params,
  searchPlaceholder,
  filters = [],
  query,
  count,
  meta,
  empty,
  children,
}: {
  params: ListParams;
  searchPlaceholder: string;
  filters?: ListFilter[];
  query: { loading: boolean; error?: string; retry: () => void };
  count: number;
  meta?: PaginationMeta;
  empty: { title: string; description: string; action?: React.ReactNode };
  children: React.ReactNode;
}) {
  const filtered = ["search", ...filters.map((filter) => filter.name)].some((name) =>
    params.get(name),
  );

  // Remounts the search box when the filters are cleared, so it empties too.
  const [resets, setResets] = useState(0);
  const clear = () => {
    setResets((value) => value + 1);
    params.clear();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBox
          key={resets}
          params={params}
          // Right after clearing, the URL still holds the old text.
          initial={resets === 0 ? params.get("search") : ""}
          placeholder={searchPlaceholder}
        />
        {filters.map((filter) => (
          <select
            key={filter.name}
            aria-label={filter.label}
            value={params.get(filter.name)}
            onChange={(event) => params.setParams({ [filter.name]: event.target.value })}
            className={`${controlClasses} w-[calc(50%-0.375rem)]! px-3 sm:w-auto!`}
          >
            <option value="">{filter.label}: all</option>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ))}
        {filtered && (
          <Button variant="ghost" size="sm" onClick={clear}>
            <X aria-hidden className="size-4" /> Clear
          </Button>
        )}
      </div>

      {query.loading ? (
        <div role="status" aria-label="Loading" className="space-y-3">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-16 animate-pulse rounded-2xl bg-brand-100/50" />
          ))}
        </div>
      ) : query.error ? (
        <ErrorState message={query.error} onRetry={query.retry} />
      ) : count === 0 ? (
        filtered || params.page > 1 ? (
          <EmptyState
            title="Nothing matches"
            description="Try a different search or remove a filter."
            action={
              <Button variant="outline" onClick={clear}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState {...empty} />
        )
      ) : (
        <>
          <div className="rounded-3xl border border-line bg-white p-4 shadow-card sm:p-6">
            {children}
          </div>
          {meta && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">{meta.total.toLocaleString("en")} in total</p>
              <Pagination page={meta.page} totalPages={meta.totalPages} hrefFor={params.hrefFor} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
