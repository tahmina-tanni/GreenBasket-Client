import type { Metadata } from "next";
import { RoleGate } from "@/components/dashboard/RoleGate";
import { ProductFormPage } from "@/components/dashboard/manager/ProductForm";

export const metadata: Metadata = { title: "Add product" };

export default function Page() {
  return (
    <RoleGate role="manager">
      <ProductFormPage />
    </RoleGate>
  );
}
