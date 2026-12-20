import { Suspense } from "react";
import type { Metadata } from "next";
import { OrdersView } from "@/components/orders/OrdersView";

export const metadata: Metadata = {
  title: "My Orders | GreenBasket",
  description: "View and manage your GreenBasket orders.",
  robots: { index: false, follow: false },
};

export default function OrdersPage() {
  return (
    <main className="mx-auto min-h-[65vh] max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-brand-100/50" />}>
        <OrdersView />
      </Suspense>
    </main>
  );
}
