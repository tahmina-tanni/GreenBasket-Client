"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  Apple,
  Beef,
  Carrot,
  Coffee,
  Cookie,
  Croissant,
  CupSoda,
  Egg,
  Fish,
  type LucideIcon,
  MapPin,
  Milk,
  ShoppingBasket,
  SprayCan,
  Store as StoreIcon,
  Truck,
  Wheat,
} from "lucide-react";
import { EmptyState, ErrorState } from "@/components/ui/StateMessage";
import { useApiQuery } from "@/hooks/useApiQuery";
import { formatPrice } from "@/lib/format";
import { catalogService } from "@/services/catalog.service";
import { Reveal, SectionHeading } from "./Reveal";

const CATEGORY_ICONS: [RegExp, LucideIcon][] = [
  [/fruit/, Apple],
  [/veg|green|salad/, Carrot],
  [/dairy|milk|cheese/, Milk],
  [/egg/, Egg],
  [/bak|bread/, Croissant],
  [/fish|sea/, Fish],
  [/meat|beef|chicken|poultry/, Beef],
  [/drink|beverage|juice/, CupSoda],
  [/tea|coffee/, Coffee],
  [/snack|biscuit|sweet/, Cookie],
  [/rice|grain|flour|pantry|staple/, Wheat],
  [/clean|house|home/, SprayCan],
];

const iconFor = (slug: string) =>
  CATEGORY_ICONS.find(([pattern]) => pattern.test(slug))?.[1] ?? ShoppingBasket;

/** Additional section: dynamic "Shop by category" tiles with live product counts. */
export function CategoryShowcase() {
  const query = useApiQuery("home:categories", (signal) =>
    catalogService.listCategories({ signal }),
  );
  const categories = (query.data?.data.categories ?? []).slice(0, 8);

  return (
    <section aria-labelledby="categories-heading" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="categories-heading"
          eyebrow="Shop by category"
          title="Everything for your weekly shop"
          link={{ href: "/shop", label: "Browse all products" }}
        />
        <div className="mt-10">
          {query.loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" aria-hidden>
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="h-32 animate-pulse rounded-3xl bg-brand-100/60" />
              ))}
            </div>
          ) : query.error ? (
            <ErrorState message={query.error} onRetry={query.retry} />
          ) : categories.length === 0 ? (
            <EmptyState
              title="Categories are on their way"
              description="Our team is organising the catalogue. Please check back shortly."
            />
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {categories.map((category, index) => {
                const Icon = iconFor(category.slug);
                return (
                  <li key={category.id}>
                    <Reveal delay={Math.min(index, 6) * 0.05} className="h-full">
                      <motion.div whileHover={{ y: -4 }} className="h-full">
                        <Link
                          href={`/shop?category=${category.slug}`}
                          className="group flex h-full flex-col items-start gap-4 rounded-3xl border border-line bg-white p-5 shadow-card transition hover:border-brand-300"
                        >
                          <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                            <Icon aria-hidden className="size-6" />
                          </span>
                          <span>
                            <span className="block font-sans text-base font-bold text-ink">
                              {category.name}
                            </span>
                            <span className="mt-0.5 block text-sm text-muted">
                              {category.productCount ?? 0} product
                              {category.productCount === 1 ? "" : "s"}
                            </span>
                          </span>
                        </Link>
                      </motion.div>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

/** Additional section: the real, active partner stores. */
export function PartnerStores() {
  const query = useApiQuery("home:stores", (signal) => catalogService.listStores(6, { signal }));
  const stores = query.data?.data.stores ?? [];

  // Without stores this section has nothing useful to say, so it is left out.
  if (!query.loading && (query.error || stores.length === 0)) return null;

  return (
    <section aria-labelledby="stores-heading" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="stores-heading"
          eyebrow="Our partner stores"
          title="Local grocers you already know"
          description="Every store on GreenBasket is reviewed by our team and managed by its own Store Manager."
        />
        <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {query.loading
            ? Array.from({ length: 3 }, (_, i) => (
                <li
                  key={i}
                  aria-hidden
                  className="h-36 animate-pulse rounded-3xl bg-brand-100/60"
                />
              ))
            : stores.map((store, index) => (
                <li key={store.id}>
                  <Reveal delay={Math.min(index, 5) * 0.06} className="h-full">
                    <div className="flex h-full gap-4 rounded-3xl border border-line bg-cream p-5 transition hover:-translate-y-1 hover:shadow-card">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-700 text-white">
                        <StoreIcon aria-hidden className="size-6" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate font-sans text-base font-bold text-ink">
                          {store.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                          <MapPin aria-hidden className="size-4 shrink-0" />
                          <span className="truncate">{store.city}</span>
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                          <Truck aria-hidden className="size-4 shrink-0" />
                          {store.deliveryCharge > 0
                            ? `${formatPrice(store.deliveryCharge)} delivery`
                            : "Free delivery"}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}
