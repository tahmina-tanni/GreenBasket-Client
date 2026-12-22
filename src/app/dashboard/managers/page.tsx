import type { Metadata } from "next";
import { RoleGate } from "@/components/dashboard/RoleGate";
import { ManagersPage } from "@/components/dashboard/admin/ManagersPage";

export const metadata: Metadata = { title: "Store managers" };

export default function Page() {
  return (
    <RoleGate role="admin">
      <ManagersPage />
    </RoleGate>
  );
}
