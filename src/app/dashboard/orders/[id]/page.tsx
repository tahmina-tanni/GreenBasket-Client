import type { Metadata } from "next";
import { StoreOrderPage } from "@/components/dashboard/manager/StoreOrders";
import { RoleGate } from "@/components/dashboard/RoleGate";

export const metadata: Metadata = { title: "Order details" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RoleGate role="manager">
      <StoreOrderPage key={id} id={id} />
    </RoleGate>
  );
}
