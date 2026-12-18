import { AVAILABILITY_LABEL, formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Product, ProductAvailability } from "@/types/catalog";

const AVAILABILITY_STYLE: Record<ProductAvailability, string> = {
  in_stock: "bg-brand-50 text-brand-800 ring-brand-200",
  low_stock: "bg-citrus-100 text-citrus-700 ring-citrus-300",
  out_of_stock: "bg-red-50 text-red-700 ring-red-200",
};

const DOT_STYLE: Record<ProductAvailability, string> = {
  in_stock: "bg-brand-500",
  low_stock: "bg-citrus-500",
  out_of_stock: "bg-red-500",
};

export function AvailabilityBadge({
  availability,
  stock,
  showCount = false,
  className,
}: {
  availability: ProductAvailability;
  stock?: number;
  showCount?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        AVAILABILITY_STYLE[availability],
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", DOT_STYLE[availability])} />
      {AVAILABILITY_LABEL[availability]}
      {showCount && availability !== "out_of_stock" && stock !== undefined && ` · ${stock} left`}
    </span>
  );
}

export function DiscountBadge({ percent, className }: { percent: number; className?: string }) {
  if (percent <= 0) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-citrus-400 px-2.5 py-1 text-xs font-bold text-brand-950 shadow-sm",
        className,
      )}
    >
      -{percent}%
    </span>
  );
}

/** Sale price with the regular price struck through, or the regular price alone. */
export function PriceTag({
  product,
  size = "md",
}: {
  product: Pick<Product, "price" | "finalPrice" | "hasDiscount">;
  size?: "md" | "lg";
}) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className="sr-only">{product.hasDiscount ? "Sale price" : "Price"}</span>
      <span
        className={cn(
          "font-bold text-brand-900",
          size === "lg" ? "text-3xl sm:text-4xl" : "text-lg",
        )}
      >
        {formatPrice(product.finalPrice)}
      </span>
      {product.hasDiscount && (
        <>
          <span className="sr-only">Regular price</span>
          <del className={cn("text-muted", size === "lg" ? "text-lg" : "text-sm")}>
            {formatPrice(product.price)}
          </del>
        </>
      )}
    </p>
  );
}
