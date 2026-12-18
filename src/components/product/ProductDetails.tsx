"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ChevronRight,
  MapPin,
  PackageX,
  Phone,
  ShieldCheck,
  Store as StoreIcon,
  Truck,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/StateMessage";
import { useApiQuery } from "@/hooks/useApiQuery";
import { loginPathWithRedirect } from "@/lib/auth/redirect";
import { cn } from "@/lib/cn";
import { formatPrice, formatUnit } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import { catalogService } from "@/services/catalog.service";
import type { Product } from "@/types/catalog";
import { AddToCartButton } from "./AddToCartButton";
import { ProductCard, ProductCardSkeleton } from "./ProductCard";
import { AvailabilityBadge, DiscountBadge, PriceTag } from "./ProductMeta";
import { ProductImage } from "./ProductImage";

function DetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading product"
      className="grid grid-cols-1 gap-10 lg:grid-cols-2"
    >
      <div className="aspect-square animate-pulse rounded-3xl bg-brand-100/60" />
      <div className="space-y-4">
        <div className="h-6 w-28 animate-pulse rounded-full bg-brand-100/70" />
        <div className="h-10 w-4/5 animate-pulse rounded-full bg-brand-100/70" />
        <div className="h-5 w-32 animate-pulse rounded-full bg-brand-100/70" />
        <div className="h-12 w-48 animate-pulse rounded-full bg-brand-100/70" />
        <div className="h-24 animate-pulse rounded-3xl bg-brand-100/50" />
        <div className="h-12 w-56 animate-pulse rounded-full bg-brand-100/70" />
        <div className="h-36 animate-pulse rounded-3xl bg-brand-100/50" />
      </div>
    </div>
  );
}

function Gallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const images = product.images.length > 0 ? product.images : [null];
  const current = images[Math.min(active, images.length - 1)];

  return (
    <div className="lg:sticky lg:top-24 lg:self-start">
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-line bg-white shadow-card">
        <ProductImage
          src={current}
          alt={product.name}
          priority
          sizes="(min-width: 1024px) 40rem, 100vw"
        />
        <DiscountBadge
          percent={product.discountPercent}
          className="absolute left-4 top-4 px-3 py-1.5 text-sm"
        />
      </div>
      {images.length > 1 && (
        <ul className="mt-4 grid grid-cols-5 gap-3" aria-label="Product images">
          {images.map((src, index) => (
            <li key={src ?? index}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show image ${index + 1} of ${images.length}`}
                aria-pressed={index === active}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden rounded-2xl border-2 bg-white transition",
                  index === active
                    ? "border-brand-600"
                    : "border-transparent hover:border-brand-200",
                )}
              >
                <ProductImage src={src} alt="" sizes="6rem" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StoreCard({ product }: { product: Product }) {
  const store = product.store;
  if (!store) return null;
  return (
    <section
      aria-labelledby="store-heading"
      className="rounded-3xl border border-line bg-white p-6 shadow-card"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-700 text-white">
          <StoreIcon aria-hidden className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Sold by</p>
          <h2 id="store-heading" className="truncate font-sans text-lg font-bold text-ink">
            {store.name}
          </h2>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div className="flex gap-2">
          <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
          <div>
            <dt className="sr-only">Address</dt>
            <dd className="text-ink">
              {store.address}, {store.city}
            </dd>
          </div>
        </div>
        <div className="flex gap-2">
          <Truck aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
          <div>
            <dt className="sr-only">Delivery charge</dt>
            <dd className="text-ink">
              {store.deliveryCharge > 0
                ? `${formatPrice(store.deliveryCharge)} delivery charge`
                : "Free delivery"}
            </dd>
          </div>
        </div>
        {store.phone && (
          <div className="flex gap-2">
            <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
            <div>
              <dt className="sr-only">Phone</dt>
              <dd>
                <a
                  href={`tel:${store.phone.replace(/[^\d+]/g, "")}`}
                  className="text-ink hover:text-brand-700"
                >
                  {store.phone}
                </a>
              </dd>
            </div>
          </div>
        )}
      </dl>
    </section>
  );
}

function RelatedProducts({ product }: { product: Product }) {
  const category = product.category?.slug;
  const related = useApiQuery(`related:${product.id}:${category}`, (signal) =>
    catalogService.listProducts({ category, limit: 5, sort: "newest" }, { signal }),
  );
  const items = (related.data?.data.products ?? [])
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  if (!category || related.error || (!related.loading && items.length === 0)) return null;

  return (
    <section aria-labelledby="related-heading" className="mt-20">
      <h2 id="related-heading" className="text-2xl font-semibold text-brand-950 sm:text-3xl">
        More in {product.category?.name}
      </h2>
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {related.loading
          ? Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)
          : items.map((item) => <ProductCard key={item.id} product={item} />)}
      </div>
    </section>
  );
}

function ProductInfo({ product }: { product: Product }) {
  const saving = product.hasDiscount ? product.price - product.finalPrice : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div>
        {product.category && (
          <Link
            href={`/shop?category=${product.category.slug}`}
            className="inline-flex rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-800 hover:bg-brand-200"
          >
            {product.category.name}
          </Link>
        )}
        <h1 className="mt-4 text-3xl font-semibold leading-tight text-brand-950 sm:text-4xl">
          {product.name}
        </h1>
        <p className="mt-2 text-muted">Sold per {formatUnit(product)}</p>
      </div>

      <div className="rounded-3xl border border-line bg-white p-6 shadow-card">
        <PriceTag product={product} size="lg" />
        {product.hasDiscount && (
          <p className="mt-2 text-sm font-semibold text-citrus-700">
            You save {formatPrice(saving)} ({product.discountPercent}% off)
          </p>
        )}
        <div className="mt-4">
          <AvailabilityBadge
            availability={product.availability}
            stock={product.stock}
            showCount={product.availability === "low_stock"}
          />
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <AddToCartButton product={product} size="lg" fullWidth />
        </div>
        <p className="mt-4 flex items-center gap-2 text-xs text-muted">
          <ShieldCheck aria-hidden className="size-4 text-brand-600" />
          Prices and stock are confirmed by the store when you place your order.
        </p>
      </div>

      <section aria-labelledby="description-heading">
        <h2 id="description-heading" className="font-sans text-lg font-bold text-ink">
          About this product
        </h2>
        <p className="mt-2 whitespace-pre-line leading-7 text-muted">{product.description}</p>
      </section>

      <StoreCard product={product} />
    </motion.div>
  );
}

/**
 * Product details are for signed-in shoppers. proxy.ts already redirects visitors without
 * a session cookie; this guard also covers expired sessions, keeping the product URL so
 * the shopper returns here after signing in.
 */
export function ProductDetails({ id }: { id: string }) {
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const query = useApiQuery(`product:${id}`, (signal) => catalogService.getProduct(id, { signal }));

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(loginPathWithRedirect(pathname));
    }
  }, [status, router, pathname]);

  const product = query.data?.data.product;
  const crumbs: { label: string; href?: string }[] = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    ...(product?.category
      ? [{ label: product.category.name, href: `/shop?category=${product.category.slug}` }]
      : []),
    ...(product ? [{ label: product.name }] : []),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="mb-8">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
          {crumbs.map((crumb, index) => (
            <li key={crumb.label} className="flex min-w-0 items-center gap-1">
              {index > 0 && <ChevronRight aria-hidden className="size-4 shrink-0" />}
              {crumb.href ? (
                <Link href={crumb.href} className="hover:text-brand-700">
                  {crumb.label}
                </Link>
              ) : (
                <span aria-current="page" className="max-w-[16rem] truncate font-semibold text-ink">
                  {crumb.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {status !== "authenticated" || query.loading ? (
        <DetailsSkeleton />
      ) : query.errorStatus === 404 || query.errorStatus === 400 ? (
        <EmptyState
          icon={PackageX}
          title="This product isn't available"
          description="It may have been removed or is no longer sold. Explore other fresh groceries in the shop."
          action={
            <ButtonLink href="/shop">
              <ArrowLeft aria-hidden className="size-4" /> Back to shop
            </ButtonLink>
          }
        />
      ) : query.error || !product ? (
        <ErrorState message={query.error ?? "Product could not be loaded."} onRetry={query.retry} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
            <Gallery product={product} />
            <ProductInfo product={product} />
          </div>
          <RelatedProducts product={product} />
        </>
      )}
    </div>
  );
}
