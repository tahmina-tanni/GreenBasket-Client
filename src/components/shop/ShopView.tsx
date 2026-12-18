"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search, SearchX, SlidersHorizontal, Store, X } from "lucide-react";
import { ProductCard, ProductGridSkeleton } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/StateMessage";
import { useApiQuery } from "@/hooks/useApiQuery";
import { formatPrice } from "@/lib/format";
import { countActiveFilters, parseShopParams, SHOP_PAGE_SIZE, shopHref } from "@/lib/shopParams";
import { catalogService, toQueryString } from "@/services/catalog.service";
import { PRODUCT_SORTS, type ProductFilters, type ProductSort } from "@/types/catalog";
import { Pagination } from "./Pagination";
import { ShopFilters } from "./ShopFilters";

/** Two columns beside the filter sidebar on laptops, three on wide screens. */
const RESULTS_GRID = "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3";

const AVAILABILITY_CHIP: Record<string, string> = {
  available: "In stock now",
  in_stock: "In stock",
  low_stock: "Low stock",
  out_of_stock: "Out of stock",
};

/** Search box that commits to the URL 400 ms after the shopper stops typing. */
function SearchBox({ initial, onSearch }: { initial: string; onSearch: (value: string) => void }) {
  const [value, setValue] = useState(initial);

  useEffect(() => {
    if (value.trim() === initial) return;
    const timer = window.setTimeout(() => onSearch(value.trim()), 400);
    return () => window.clearTimeout(timer);
  }, [value, initial, onSearch]);

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(value.trim());
      }}
      className="relative flex-1"
    >
      <label htmlFor="shop-search" className="sr-only">
        Search products
      </label>
      <Search
        aria-hidden
        className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
      />
      <input
        id="shop-search"
        type="search"
        value={value}
        maxLength={100}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search fruits, vegetables, dairy…"
        className="h-12 w-full rounded-full border border-line bg-white pl-12 pr-4 text-sm text-ink shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
      />
    </form>
  );
}

export function ShopView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filters = useMemo(
    () => parseShopParams(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );
  const page = filters.page ?? 1;
  const activeCount = countActiveFilters(filters);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const apiFilters: ProductFilters = { ...filters, page, limit: SHOP_PAGE_SIZE };
  const productsKey = toQueryString(apiFilters);
  const products = useApiQuery(productsKey, (signal) =>
    catalogService.listProducts(apiFilters, { signal }),
  );
  const categories = useApiQuery("categories", (signal) =>
    catalogService.listCategories({ signal }),
  );
  const categoryList = categories.data?.data.categories ?? [];

  const navigate = useCallback(
    (next: ProductFilters) => router.push(shopHref(next), { scroll: false }),
    [router],
  );

  /** Any filter change returns to page 1. */
  const update = useCallback(
    (changes: Partial<ProductFilters>) => navigate({ ...filters, ...changes, page: undefined }),
    [filters, navigate],
  );
  const onSearch = useCallback(
    (search: string) => update({ search: search || undefined }),
    [update],
  );
  const clearAll = () => navigate({ sort: filters.sort });

  const result = products.data;
  const list = result?.data.products ?? [];
  const meta = result?.meta;
  const from = meta && meta.total > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const to = meta ? Math.min(meta.page * meta.limit, meta.total) : 0;

  const categoryName =
    categoryList.find((c) => c.slug === filters.category || c.id === filters.category)?.name ??
    filters.category;

  const chips: { label: string; clear: Partial<ProductFilters> }[] = [
    ...(filters.search ? [{ label: `“${filters.search}”`, clear: { search: undefined } }] : []),
    ...(filters.category ? [{ label: categoryName ?? "", clear: { category: undefined } }] : []),
    ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
      ? [
          {
            label: `${filters.minPrice !== undefined ? formatPrice(filters.minPrice) : "৳0"} – ${
              filters.maxPrice !== undefined ? formatPrice(filters.maxPrice) : "any"
            }`,
            clear: { minPrice: undefined, maxPrice: undefined },
          },
        ]
      : []),
    ...(filters.availability
      ? [{ label: AVAILABILITY_CHIP[filters.availability], clear: { availability: undefined } }]
      : []),
    ...(filters.discounted ? [{ label: "On sale", clear: { discounted: undefined } }] : []),
    ...(filters.featured ? [{ label: "Featured", clear: { featured: undefined } }] : []),
  ];

  const filterPanel = (
    <ShopFilters
      filters={filters}
      categories={categoryList}
      categoriesLoading={categories.loading}
      onChange={(changes) => {
        update(changes);
        setFiltersOpen(false);
      }}
      onClear={() => {
        clearAll();
        setFiltersOpen(false);
      }}
      activeCount={activeCount}
    />
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBox key={filters.search ?? ""} initial={filters.search ?? ""} onSearch={onSearch} />
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="lg:hidden"
            onClick={() => setFiltersOpen(true)}
            aria-expanded={filtersOpen}
            aria-controls="shop-filters-panel"
          >
            <SlidersHorizontal aria-hidden className="size-4" />
            Filters
            {activeCount > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-brand-700 text-xs text-white">
                {activeCount}
              </span>
            )}
          </Button>
          <label className="sr-only" htmlFor="shop-sort">
            Sort products
          </label>
          <select
            id="shop-sort"
            value={filters.sort ?? "newest"}
            onChange={(event) => update({ sort: event.target.value as ProductSort })}
            className="h-11 min-w-0 flex-1 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200 sm:h-12 sm:flex-none"
          >
            {PRODUCT_SORTS.map((sort) => (
              <option key={sort.value} value={sort.value}>
                {sort.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside
          aria-label="Product filters"
          className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
        >
          <div className="rounded-3xl border border-line bg-white p-5 shadow-card">
            {filterPanel}
          </div>
        </aside>

        <section aria-labelledby="shop-results-heading" aria-busy={products.loading}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="shop-results-heading"
              aria-live="polite"
              className="font-sans text-sm font-semibold text-muted"
            >
              {products.loading
                ? "Loading products…"
                : meta && meta.total > 0
                  ? `Showing ${from}–${to} of ${meta.total} product${meta.total === 1 ? "" : "s"}`
                  : "No products to show"}
            </h2>
            {chips.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label="Active filters">
                {chips.map((chip) => (
                  <li key={chip.label}>
                    <button
                      type="button"
                      onClick={() => update(chip.clear)}
                      className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-800 hover:bg-brand-200"
                      aria-label={`Remove filter ${chip.label}`}
                    >
                      {chip.label} <X aria-hidden className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-5">
            {products.loading ? (
              <ProductGridSkeleton count={6} className={RESULTS_GRID} />
            ) : products.error ? (
              <ErrorState message={products.error} onRetry={products.retry} />
            ) : list.length === 0 ? (
              activeCount > 0 ? (
                <EmptyState
                  icon={SearchX}
                  title="No products match your search"
                  description="Try a different keyword, widen the price range or remove a filter."
                  action={
                    <Button variant="outline" onClick={clearAll}>
                      Clear all filters
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  icon={Store}
                  title="No products available yet"
                  description="Our partner stores are stocking their shelves. Please check back soon."
                />
              )
            ) : (
              <div className={RESULTS_GRID}>
                {list.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.04 }}
                  >
                    <ProductCard product={product} priority={index < 3} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {meta && !products.loading && !products.error && (
            <div className="mt-10">
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                hrefFor={(target) => shopHref({ ...filters, page: target })}
              />
            </div>
          )}
        </section>
      </div>

      <AnimatePresence>
        {filtersOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden"
            role="dialog"
            aria-modal
            aria-label="Filters"
          >
            <motion.button
              type="button"
              aria-label="Close filters"
              className="absolute inset-0 bg-brand-950/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFiltersOpen(false)}
            />
            <motion.div
              id="shop-filters-panel"
              className="absolute inset-y-0 right-0 w-[min(22rem,90vw)] overflow-y-auto bg-cream p-5 shadow-2xl"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
            >
              <div className="mb-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className="inline-flex size-10 items-center justify-center rounded-full hover:bg-brand-50"
                  aria-label="Close filters"
                >
                  <X aria-hidden className="size-5" />
                </button>
              </div>
              {filterPanel}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
