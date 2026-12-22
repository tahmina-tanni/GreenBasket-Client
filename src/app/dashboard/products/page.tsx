import type { Metadata } from "next";
import { RoleGate } from "@/components/dashboard/RoleGate";
import { ProductsPage } from "@/components/dashboard/admin/ProductsPage";

export const metadata: Metadata = { title: "Products" };

export default function Page() {
  return (
    <RoleGate role="admin">
      <ProductsPage />
    </RoleGate>
  );
}
