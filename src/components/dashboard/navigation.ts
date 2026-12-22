import {
  FolderTree,
  LayoutDashboard,
  Package,
  PackagePlus,
  ReceiptText,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  UserCog,
  UserRound,
  type LucideIcon,
} from "lucide-react";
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

/** Sidebar entries per role. Only pages that exist are listed. */
export const DASHBOARD_NAV: Record<UserRole, DashboardNavItem[]> = {
  admin: [
    OVERVIEW,
    { href: "/dashboard/stores", label: "Stores", Icon: Store },
    { href: "/dashboard/managers", label: "Store Managers", Icon: UserCog },
    { href: "/dashboard/categories", label: "Categories", Icon: FolderTree },
    { href: "/dashboard/products", label: "Products", Icon: Package },
    { href: "/dashboard/orders", label: "Orders", Icon: ShoppingBag },
    { href: "/dashboard/transactions", label: "Transactions", Icon: ReceiptText },
    PROFILE,
  ],
  manager: [
    OVERVIEW,
    { href: "/dashboard/my-store", label: "My Store", Icon: Store },
    { href: "/dashboard/orders", label: "Orders", Icon: ShoppingBag },
    { href: "/dashboard/products/new", label: "Add Product", Icon: PackagePlus },
    PROFILE,
  ],
  customer: [
    OVERVIEW,
    { href: "/cart", label: "My Cart", Icon: ShoppingCart },
    { href: "/orders", label: "My Orders", Icon: Package },
    { href: "/assistant", label: "Grocery Assistant", Icon: Sparkles },
    PROFILE,
  ],
};
