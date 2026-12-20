import type { Metadata } from "next";
import { OrderDetailsView } from "@/components/orders/OrderDetailsView";

export const metadata: Metadata = {
  title: "Order Details | GreenBasket",
  robots: { index: false, follow: false },
};

export default async function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="mx-auto min-h-[65vh] max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <OrderDetailsView id={id} />
    </main>
  );
}
