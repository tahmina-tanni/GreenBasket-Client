import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "My Cart | GreenBasket",
  description: "Review your GreenBasket cart and proceed to checkout.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <main className="mx-auto min-h-[65vh] max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <CartView />
    </main>
  );
}
