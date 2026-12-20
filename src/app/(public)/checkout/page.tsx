import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout | GreenBasket",
  description: "Complete your GreenBasket order with delivery details and a payment method.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <main className="mx-auto min-h-[65vh] max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <CheckoutView />
    </main>
  );
}
