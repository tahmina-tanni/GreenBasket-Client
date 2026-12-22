import type { Metadata } from "next";
import { RoleGate } from "@/components/dashboard/RoleGate";
import { TransactionsPage } from "@/components/dashboard/admin/SalesPages";

export const metadata: Metadata = { title: "Transactions" };

export default function Page() {
  return (
    <RoleGate role="admin">
      <TransactionsPage />
    </RoleGate>
  );
}
