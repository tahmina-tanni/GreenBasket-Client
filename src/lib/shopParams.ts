import {
  PRODUCT_SORTS,
  type AvailabilityFilter,
  type ProductFilters,
  type ProductSort,
} from "@/types/catalog";

export const SHOP_PAGE_SIZE = 12;

const SORT_VALUES = new Set<string>(PRODUCT_SORTS.map((sort) => sort.value));
const AVAILABILITY_VALUES = new Set<string>(["available", "in_stock", "low_stock", "out_of_stock"]);

const toPrice = (value: string | null) => {
  if (value === null || value.trim() === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 && number <= 1_000_000 ? number : undefined;
};

/**
 * Reads shop filters from the URL. Unknown or malformed values are ignored rather than
 * sent to the API, so a hand-edited link still shows a sensible page.
 */
export const parseShopParams = (params: URLSearchParams): ProductFilters => {
  const page = Number(params.get("page"));
  const search = params.get("search")?.trim().slice(0, 100);
  const category = params.get("category")?.trim().toLowerCase();
  const sort = params.get("sort");
  const availability = params.get("availability");
  let minPrice = toPrice(params.get("minPrice"));
  let maxPrice = toPrice(params.get("maxPrice"));
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  return {
    search: search || undefined,
    category: category && /^[a-z0-9-]{1,90}$/.test(category) ? category : undefined,
    minPrice,
    maxPrice,
    availability:
      availability && AVAILABILITY_VALUES.has(availability)
        ? (availability as AvailabilityFilter)
        : undefined,
    discounted: params.get("discounted") === "true" || undefined,
    featured: params.get("featured") === "true" || undefined,
    sort: sort && SORT_VALUES.has(sort) ? (sort as ProductSort) : undefined,
    page: Number.isInteger(page) && page > 1 && page <= 10_000 ? page : undefined,
  };
};

/** Builds the shop URL for a set of filters (default values are left out). */
export const shopHref = (filters: ProductFilters) => {
  const params = new URLSearchParams();
  const entries: [string, unknown][] = [
    ["search", filters.search],
    ["category", filters.category],
    ["minPrice", filters.minPrice],
    ["maxPrice", filters.maxPrice],
    ["availability", filters.availability],
    ["discounted", filters.discounted ? "true" : undefined],
    ["featured", filters.featured ? "true" : undefined],
    ["sort", filters.sort && filters.sort !== "newest" ? filters.sort : undefined],
    ["page", filters.page && filters.page > 1 ? filters.page : undefined],
  ];
  for (const [key, value] of entries) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `/shop?${query}` : "/shop";
};

export const countActiveFilters = (filters: ProductFilters) =>
  [
    filters.search,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.availability,
    filters.discounted,
    filters.featured,
  ].filter((value) => value !== undefined).length;
