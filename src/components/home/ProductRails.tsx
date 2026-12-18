"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, BadgePercent, Sparkles } from "lucide-react";
import { ProductCard, PRODUCT_GRID, ProductGridSkeleton } from "@/components/product/ProductCard";
import { DiscountBadge } from "@/components/product/ProductMeta";
import { ProductImage } from "@/components/product/ProductImage";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/StateMessage";
import { useApiQuery } from "@/hooks/useApiQuery";
import { formatPrice, formatUnit } from "@/lib/format";
import { catalogService } from "@/services/catalog.service";
import type { Product } from "@/types/catalog";
import { Reveal, SectionHeading } from "./Reveal";

/** Dynamic featured products (flagged by store managers), newest first. */
export function FeaturedProducts() {
  const query = useApiQuery("home:featured", (signal) =>
    catalogService.featuredProducts(8, { signal }),
  );
  const products = query.data?.data.products ?? [];

  return (
    <section aria-labelledby="featured-heading" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="featured-heading"
          eyebrow="Featured products"
          title="Handpicked from our partner stores"
          description="Popular groceries chosen by the stores themselves, updated as their shelves change."
          link={{ href: "/shop?featured=true", label: "View all featured" }}
        />
        <div className="mt-10">
          {query.loading ? (
            <ProductGridSkeleton count={4} />
          ) : query.error ? (
            <ErrorState message={query.error} onRetry={query.retry} />
          ) : products.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No featured products yet"
              description="Stores haven't highlighted any products yet. Browse the full shop in the meantime."
              action={
                <Link href="/shop" className={buttonClasses({ variant: "outline" })}>
                  Browse the shop
                </Link>
              }
            />
          ) : (
            <div className={PRODUCT_GRID}>
              {products.map((product, index) => (
                <Reveal key={product.id} delay={Math.min(index, 4) * 0.06} className="h-full">
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function OfferCard({ product }: { product: Product }) {
  const href = `/products/${product.id}`;
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-card sm:flex-row"
    >
      <div className="relative aspect-[4/3] shrink-0 bg-brand-50 sm:aspect-auto sm:w-44">
        <ProductImage
          src={product.image}
          alt={product.name}
          sizes="(min-width: 640px) 11rem, 100vw"
        />
        <DiscountBadge percent={product.discountPercent} className="absolute left-3 top-3" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-citrus-700">
          {product.discountPercent}% off · Save {formatPrice(product.price - product.finalPrice)}
        </p>
        <h3 className="mt-2 line-clamp-2 font-sans text-base font-bold text-ink">{product.name}</h3>
        <p className="mt-1 text-sm text-muted">
          {formatUnit(product)}
          {product.store ? ` · ${product.store.name}` : ""}
        </p>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="sr-only">Offer price</span>
          <span className="text-xl font-bold text-brand-900">
            {formatPrice(product.finalPrice)}
          </span>
          <span className="sr-only">Original price</span>
          <del className="text-sm text-muted">{formatPrice(product.price)}</del>
        </p>
        <Link
          href={href}
          className={buttonClasses({ size: "sm", className: "mt-auto self-start" })}
          aria-label={`Shop now: ${product.name}`}
        >
          Shop now <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </motion.article>
  );
}

/** Dynamic special offers: products with an active discount, biggest saving first. */
export function SpecialOffers() {
  const query = useApiQuery("home:offers", (signal) => catalogService.offerProducts(6, { signal }));
  const products = query.data?.data.products ?? [];

  return (
    <section
      aria-labelledby="offers-heading"
      className="relative overflow-hidden bg-gradient-to-br from-citrus-100 via-cream to-brand-50 py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="offers-heading"
          eyebrow="Special offers"
          title="This week's best deals"
          description="Every price here is a real discount set by the store, with the original price shown for comparison."
          link={{ href: "/shop?discounted=true&sort=discount_desc", label: "See all offers" }}
        />
        <div className="mt-10">
          {query.loading ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" aria-hidden>
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="h-64 animate-pulse rounded-3xl bg-white/70 sm:h-48" />
              ))}
            </div>
          ) : query.error ? (
            <ErrorState message={query.error} onRetry={query.retry} />
          ) : products.length === 0 ? (
            <EmptyState
              icon={BadgePercent}
              title="No offers running right now"
              description="Stores add new discounts regularly. Check back soon or browse everyday prices in the shop."
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {products.map((product, index) => (
                <Reveal key={product.id} delay={Math.min(index, 4) * 0.06} className="h-full">
                  <OfferCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
