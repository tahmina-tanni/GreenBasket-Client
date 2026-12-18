import type { Metadata } from "next";
import { Suspense } from "react";
import { Leaf } from "lucide-react";
import { ProductGridSkeleton } from "@/components/product/ProductCard";
import { ShopView } from "@/components/shop/ShopView";

export const metadata: Metadata = {
  title: "Shop groceries",
  description:
    "Browse fresh groceries from local GreenBasket stores. Search, filter by category, price and availability, and find today's offers.",
};

export default function ShopPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <div
          aria-hidden
          className="absolute -right-24 -top-24 size-80 rounded-full bg-brand-100/70 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
            <Leaf aria-hidden className="size-4" /> Fresh from local stores
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-brand-950 sm:text-5xl">Shop groceries</h1>
          <p className="mt-3 max-w-2xl text-muted">
            Fruits, vegetables, dairy, bakery and pantry staples from trusted neighbourhood stores.
            Search by name, narrow down by category and price, and spot the best deals.
          </p>
        </div>
      </section>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="h-12 animate-pulse rounded-full bg-brand-100/60" />
            <ProductGridSkeleton
              count={6}
              className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            />
          </div>
        }
      >
        <ShopView />
      </Suspense>
    </>
  );
}
