import type { Metadata } from "next";
import { RoleGate } from "@/components/dashboard/RoleGate";
import { CategoriesPage } from "@/components/dashboard/admin/CategoriesPage";

export const metadata: Metadata = { title: "Categories" };

export default function Page() {
  return (
    <RoleGate role="admin">
      <CategoriesPage />
    </RoleGate>
  );
}
