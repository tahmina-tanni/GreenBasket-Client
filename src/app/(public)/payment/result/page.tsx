import { Suspense } from "react";
import type { Metadata } from "next";
import { PaymentResultView } from "@/components/orders/PaymentResultView";

export const metadata: Metadata = {
  title: "Payment Result | GreenBasket",
  robots: { index: false, follow: false },
};

export default function PaymentResultPage() {
  return (
    <main className="mx-auto min-h-[65vh] max-w-3xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Suspense fallback={<div className="h-72 animate-pulse rounded-3xl bg-brand-100/50" />}>
        <PaymentResultView />
      </Suspense>
    </main>
  );
}
