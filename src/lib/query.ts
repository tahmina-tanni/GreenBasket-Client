export type QueryValue = string | number | boolean | null | undefined;

/** Builds "?a=1&b=2", leaving out empty values; "" when nothing is set. */
export const toQuery = (values: object): string => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values) as [string, QueryValue][]) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
};

/** A page number from the URL; anything invalid is page 1. */
export const parsePage = (value: string | null | undefined): number => {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 && page <= 10_000 ? page : 1;
};

/** A page size from the URL; anything invalid or out of range falls back to `fallback`. */
export const parseLimit = (value: string | null | undefined, fallback = 10, max = 50): number => {
  const limit = Number(value);
  return Number.isInteger(limit) && limit >= 1 && limit <= max ? limit : fallback;
};

/**
 * The query string after changing some list filters. Any filter change returns to page 1,
 * because the current page may not exist in the new result.
 */
export const updateQuery = (
  current: Iterable<[string, string]>,
  changes: Record<string, QueryValue>,
): string => {
  const next: Record<string, QueryValue> = { ...Object.fromEntries(current), ...changes };
  if (!("page" in changes) || Number(changes.page) <= 1) delete next.page;
  return toQuery(next);
};
