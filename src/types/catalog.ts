/** Catalogue types mirroring the GreenBasket API (server `toProduct`, `toPublicStore`, ...). */

export const PRODUCT_UNITS = ["kg", "g", "litre", "ml", "piece", "pack", "dozen", "bunch"] as const;
export type ProductUnit = (typeof PRODUCT_UNITS)[number];

export type ProductAvailability = "in_stock" | "low_stock" | "out_of_stock";

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
}

export interface Category extends CategorySummary {
  description: string | null;
  image: string | null;
  isActive: boolean;
  productCount?: number;
}

export interface ProductStore {
  id: string;
  name: string;
  slug: string;
  city: string;
  address: string;
  phone: string | null;
  logo: string | null;
  deliveryCharge: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  images: string[];
  image: string | null;
  unit: ProductUnit;
  unitQuantity: number;
  price: number;
  discountPrice: number | null;
  finalPrice: number;
  discountPercent: number;
  hasDiscount: boolean;
  stock: number;
  availability: ProductAvailability;
  isFeatured: boolean;
  category: CategorySummary | null;
  store: ProductStore | null;
  createdAt: string;
  updatedAt: string;
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  coverImage: string | null;
  phone: string | null;
  email: string | null;
  address: string;
  city: string;
  deliveryCharge: number;
  status: "active" | "inactive";
}

/** A product as its store's manager and administrators see it. */
export interface ManagedProduct extends Product {
  isActive: boolean;
  lowStockThreshold: number;
  /** False while the product, its store or its category is inactive. */
  isVisible: boolean;
}

/** A store as administrators and its own manager see it. */
export interface ManagedStore extends Store {
  manager: { id: string; name: string; email: string } | null;
}

export const PRODUCT_SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "discount_desc", label: "Biggest discount" },
  { value: "name_asc", label: "Name: A to Z" },
  { value: "name_desc", label: "Name: Z to A" },
] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number]["value"];

export type AvailabilityFilter = "available" | "in_stock" | "low_stock" | "out_of_stock";

/** Shop filters as they appear in the URL query string. */
export interface ProductFilters {
  search?: string;
  category?: string;
  store?: string;
  minPrice?: number;
  maxPrice?: number;
  availability?: AvailabilityFilter;
  discounted?: boolean;
  featured?: boolean;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}
