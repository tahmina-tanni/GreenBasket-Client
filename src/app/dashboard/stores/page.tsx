import type { Metadata } from "next";
import { RoleGate } from "@/components/dashboard/RoleGate";
import { StoresPage } from "@/components/dashboard/admin/StoresPage";

export const metadata: Metadata = { title: "Stores" };

export default function Page() {
  return (
    <RoleGate role="admin">
      <StoresPage />
    </RoleGate>
  );
}
