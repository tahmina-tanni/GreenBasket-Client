"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Store } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { formatUnit } from "@/lib/format";
import type { Product } from "@/types/catalog";
import { AddToCartButton } from "./AddToCartButton";
import { AvailabilityBadge, DiscountBadge, PriceTag } from "./ProductMeta";
import { ProductImage } from "./ProductImage";

/** Equal-height product card used on the home page and in the shop grid. */
export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const href = `/products/${product.id}`;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition-shadow hover:shadow-lg"
    >
      <Link
        href={href}
        className="relative block aspect-[4/3] overflow-hidden bg-brand-50"
        tabIndex={-1}
        aria-hidden
      >
        <ProductImage
          src={product.image}
          alt=""
          priority={priority}
          sizes="(min-width: 1280px) 22rem, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {product.category ? (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-brand-800 backdrop-blur">
              {product.category.name}
            </span>
          ) : (
            <span />
          )}
          <DiscountBadge percent={product.discountPercent} />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {product.store && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
            <Store aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{product.store.name}</span>
          </p>
        )}
        <h3 className="mt-1.5 line-clamp-2 min-h-[3rem] font-sans text-base font-bold leading-6 text-ink">
          <Link href={href} className="hover:text-brand-700 focus-visible:text-brand-700">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">Per {formatUnit(product)}</p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <PriceTag product={product} />
          <AvailabilityBadge availability={product.availability} />
        </div>

        <div className="mt-auto flex items-center gap-2 pt-5">
          <Link
            href={href}
            className={buttonClasses({ variant: "outline", size: "sm", className: "flex-1" })}
          >
            View details <ArrowRight aria-hidden className="size-4" />
          </Link>
          <AddToCartButton product={product} compact />
        </div>
      </div>
    </motion.article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card"
    >
      <div className="aspect-[4/3] animate-pulse bg-brand-100/60" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="h-3 w-24 animate-pulse rounded-full bg-brand-100/70" />
        <div className="h-5 w-4/5 animate-pulse rounded-full bg-brand-100/70" />
        <div className="h-4 w-20 animate-pulse rounded-full bg-brand-100/70" />
        <div className="mt-2 flex justify-between">
          <div className="h-6 w-20 animate-pulse rounded-full bg-brand-100/70" />
          <div className="h-6 w-20 animate-pulse rounded-full bg-brand-100/70" />
        </div>
        <div className="mt-auto flex gap-2 pt-3">
          <div className="h-9 flex-1 animate-pulse rounded-full bg-brand-100/70" />
          <div className="size-10 animate-pulse rounded-full bg-brand-100/70" />
        </div>
      </div>
    </div>
  );
}

export const PRODUCT_GRID = "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

/** Loading placeholder grid with the same layout as the real one. */
export function ProductGridSkeleton({
  count = 8,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div role="status" aria-label="Loading products" className={className ?? PRODUCT_GRID}>
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
