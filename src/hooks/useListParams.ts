"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { parsePage, updateQuery, type QueryValue } from "@/lib/query";

/** List filters and page number kept in the URL, so a list can be shared and reloaded. */
export function useListParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  return {
    get: (name: string) => params.get(name) ?? "",
    page: parsePage(params.get("page")),
    setParams: (changes: Record<string, QueryValue>) =>
      router.replace(`${pathname}${updateQuery(params.entries(), changes)}`, { scroll: false }),
    clear: () => router.replace(pathname, { scroll: false }),
    hrefFor: (page: number) => `${pathname}${updateQuery(params.entries(), { page })}`,
  };
}
