import type { Metadata } from "next";
import { ProductDetails } from "@/components/product/ProductDetails";

export const metadata: Metadata = {
  title: "Product details",
  robots: { index: false },
};

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductDetails id={id} />;
}
