import { LayoutDashboard, Package, ShoppingCart, UserRound, type LucideIcon } from "lucide-react";
import type { UserRole } from "@/types/user";

export interface DashboardNavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
}

const OVERVIEW: DashboardNavItem = { href: "/dashboard", label: "Overview", Icon: LayoutDashboard };
const PROFILE: DashboardNavItem = {
  href: "/dashboard/profile",
  label: "My Profile",
  Icon: UserRound,
};
const MY_CART: DashboardNavItem = { href: "/cart", label: "My Cart", Icon: ShoppingCart };
const MY_ORDERS: DashboardNavItem = { href: "/orders", label: "My Orders", Icon: Package };

/**
 * Sidebar entries per role. Only pages that exist are listed; each role's own sections
 * (manage store managers, my store, my cart, …) are added here as they are built.
 */
export const DASHBOARD_NAV: Record<UserRole, DashboardNavItem[]> = {
  admin: [OVERVIEW, PROFILE],
  manager: [OVERVIEW, PROFILE],
  customer: [OVERVIEW, MY_CART, MY_ORDERS, PROFILE],
};
