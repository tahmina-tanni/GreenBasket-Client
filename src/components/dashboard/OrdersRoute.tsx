"use client";

import { useAuth } from "@/providers/AuthProvider";
import { OrdersPage } from "./admin/SalesPages";
import { StoreOrdersPage } from "./manager/StoreOrders";
import { RoleGate } from "./RoleGate";

/** One address for both roles: every order for an administrator, own orders for a manager. */
export function OrdersRoute() {
  const { user } = useAuth();
  return user?.role === "manager" ? (
    <RoleGate role="manager">
      <StoreOrdersPage />
    </RoleGate>
  ) : (
    <RoleGate role="admin">
      <OrdersPage />
    </RoleGate>
  );
}
