import type { Metadata } from "next";
import { ProductFormPage } from "@/components/dashboard/manager/ProductForm";
import { RoleGate } from "@/components/dashboard/RoleGate";

export const metadata: Metadata = { title: "Edit product" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RoleGate role="manager">
      <ProductFormPage id={id} />
    </RoleGate>
  );
}
