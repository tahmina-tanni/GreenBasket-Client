import { ProductImage } from "@/components/product/ProductImage";
import { AvailabilityBadge } from "@/components/product/ProductMeta";
import { formatPrice, formatUnit } from "@/lib/format";
import type { ManagedProduct } from "@/types/catalog";
import type { Column } from "./DataTable";
import { Badge } from "./StatusBadge";

export const AVAILABILITY_OPTIONS = [
  { value: "available", label: "Available" },
  { value: "low_stock", label: "Low stock" },
  { value: "out_of_stock", label: "Out of stock" },
];
export const ACTIVE_OPTIONS = [
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

export const productColumns: Column<ManagedProduct>[] = [
  {
    header: "Product",
    cell: (product) => (
      <div className="flex items-center justify-end gap-3 lg:justify-start">
        <span className="relative order-last size-12 shrink-0 overflow-hidden rounded-xl border border-line bg-cream lg:order-first">
          <ProductImage src={product.image} alt="" sizes="3rem" />
        </span>
        <span className="min-w-0">
          <span className="block font-semibold">{product.name}</span>
          <span className="block text-xs text-muted">{formatUnit(product)}</span>
        </span>
      </div>
    ),
  },
  { header: "Category", cell: (product) => product.category?.name ?? "—" },
  {
    header: "Price",
    cell: (product) => (
      <span className="tabular-nums">
        <span className="font-semibold">{formatPrice(product.finalPrice)}</span>{" "}
        {product.hasDiscount && (
          <del className="text-xs text-muted">{formatPrice(product.price)}</del>
        )}
      </span>
    ),
  },
  {
    header: "Stock",
    cell: (product) => (
      <span className="inline-flex flex-col items-end gap-1 lg:items-start">
        <AvailabilityBadge availability={product.availability} className="whitespace-nowrap" />
        <span className="text-xs tabular-nums text-muted">{product.stock} left</span>
      </span>
    ),
  },
  {
    header: "Visibility",
    cell: (product) => (
      <Badge tone={product.isVisible ? "good" : "neutral"}>
        {product.isVisible
          ? "In the shop"
          : product.isActive
            ? "Hidden (store or category)"
            : "Inactive"}
      </Badge>
    ),
  },
];
