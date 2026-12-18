import { api } from "@/lib/api/client";
import type { Category, Product, ProductFilters, Store } from "@/types/catalog";

/** Turns filters into a query string, leaving out empty values. */
export const toQueryString = (filters: ProductFilters) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
};

type Options = { signal?: AbortSignal };

/** Public marketplace catalogue (no sign-in required). */
export const catalogService = {
  listProducts: (filters: ProductFilters, { signal }: Options = {}) =>
    api.get<{ products: Product[] }>(`/products${toQueryString(filters)}`, { signal }),

  getProduct: (id: string, { signal }: Options = {}) =>
    api.get<{ product: Product }>(`/products/${encodeURIComponent(id)}`, { signal }),

  featuredProducts: (limit = 8, { signal }: Options = {}) =>
    api.get<{ products: Product[] }>(`/products/featured?limit=${limit}`, { signal }),

  offerProducts: (limit = 8, { signal }: Options = {}) =>
    api.get<{ products: Product[] }>(`/products/offers?limit=${limit}`, { signal }),

  listCategories: ({ signal }: Options = {}) =>
    api.get<{ categories: Category[] }>("/categories", { signal }),

  listStores: (limit = 12, { signal }: Options = {}) =>
    api.get<{ stores: Store[] }>(`/stores?limit=${limit}`, { signal }),
};
