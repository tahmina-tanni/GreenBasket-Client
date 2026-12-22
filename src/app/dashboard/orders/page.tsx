import type { Metadata } from "next";
import { OrdersRoute } from "@/components/dashboard/OrdersRoute";

export const metadata: Metadata = { title: "Orders" };

export default function Page() {
  return <OrdersRoute />;
}
