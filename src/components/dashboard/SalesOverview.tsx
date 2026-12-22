"use client";

import Link from "next/link";
import {
  Banknote,
  CircleCheck,
  CircleX,
  Clock,
  FolderTree,
  Package,
  PackageCheck,
  PackageMinus,
  ShoppingBag,
  Store,
  UserCog,
  Users,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/StateMessage";
import { useApiQuery } from "@/hooks/useApiQuery";
import { formatMoney } from "@/lib/format";
import { adminService, managerService } from "@/services/dashboard.service";
import type { OrderStatus } from "@/types/commerce";
import type { SalesOverview } from "@/types/dashboard";
import { RevenueChart, StatusBreakdown } from "./Charts";
import { Panel } from "./PageHeader";
import { OrdersTable, TransactionsTable } from "./SalesTables";
import { storeOrderPath } from "./manager/StoreOrders";
import { StatTile } from "./StatTile";
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "./StatusBadge";

const TILES = "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4";

const orderCount = (overview: SalesOverview, status: OrderStatus) =>
  overview.orders.byStatus.find((row) => row.status === status)?.count ?? 0;

const revenueText = (overview: SalesOverview) =>
  overview.revenue.totals.map((row) => formatMoney(row.amount, row.currency)).join(" + ") ||
  formatMoney(0);

function OverviewSkeleton() {
  return (
    <div role="status" aria-label="Loading statistics" className="space-y-6">
      <div className={TILES}>
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="h-32 animate-pulse rounded-3xl bg-brand-100/50" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-3xl bg-brand-100/50" />
    </div>
  );
}

/** Charts and recent sales, identical for the platform and for one store. */
function SalesSections({
  overview,
  showStore,
  links,
  orderHref,
}: {
  overview: SalesOverview;
  showStore: boolean;
  links: { orders: string; transactions?: string };
  orderHref?: (id: string) => string;
}) {
  const { daily } = overview.revenue;
  const viewAll = (href: string | undefined) =>
    href && (
      <Link href={href} className="text-sm font-semibold text-brand-700 hover:underline">
        View all
      </Link>
    );
  return (
    <>
      <Panel title={`Revenue, last ${daily.days.length} days`}>
        <RevenueChart currency={daily.currency} days={daily.days} />
      </Panel>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Orders by status">
          <StatusBreakdown
            rows={overview.orders.byStatus.map((row) => ({
              label: ORDER_STATUS_LABEL[row.status],
              count: row.count,
            }))}
          />
        </Panel>
        <Panel title="Payments by status">
          <StatusBreakdown
            rows={overview.payments.byStatus.map((row) => ({
              label: PAYMENT_STATUS_LABEL[row.status],
              count: row.count,
            }))}
          />
        </Panel>
      </div>
      <Panel title="Recent orders" action={viewAll(links.orders)}>
        {overview.recentOrders.length > 0 ? (
          <OrdersTable rows={overview.recentOrders} showStore={showStore} hrefFor={orderHref} />
        ) : (
          <p className="text-sm text-muted">No orders yet.</p>
        )}
      </Panel>
      <Panel title="Recent transactions" action={viewAll(links.transactions)}>
        {overview.recentTransactions.length > 0 ? (
          <TransactionsTable rows={overview.recentTransactions} showStore={showStore} />
        ) : (
          <p className="text-sm text-muted">No transactions yet.</p>
        )}
      </Panel>
    </>
  );
}

export function AdminOverview() {
  const query = useApiQuery("admin:overview", (signal) => adminService.overview(signal));
  const overview = query.data?.data.overview;
  if (query.loading) return <OverviewSkeleton />;
  if (!overview) {
    return <ErrorState message={query.error ?? "Please try again."} onRetry={query.retry} />;
  }

  const { users, stores, categories, products } = overview;
  return (
    <div className="space-y-6">
      <div className={TILES}>
        <StatTile
          label="Total revenue"
          value={revenueText(overview)}
          detail="Successful payments only"
          Icon={Banknote}
          href="/dashboard/transactions?status=paid"
        />
        <StatTile
          label="Total orders"
          value={overview.orders.total}
          Icon={ShoppingBag}
          href="/dashboard/orders"
        />
        <StatTile
          label="Pending orders"
          value={orderCount(overview, "pending")}
          Icon={Clock}
          href="/dashboard/orders?status=pending"
        />
        <StatTile
          label="Delivered orders"
          value={orderCount(overview, "delivered")}
          Icon={CircleCheck}
          href="/dashboard/orders?status=delivered"
        />
        <StatTile
          label="Customers"
          value={users.customers}
          detail={`${users.total} users in total`}
          Icon={Users}
        />
        <StatTile
          label="Store managers"
          value={users.managers}
          Icon={UserCog}
          href="/dashboard/managers"
        />
        <StatTile
          label="Stores"
          value={stores.total}
          detail={`${stores.active} active · ${stores.unassigned} without a manager`}
          Icon={Store}
          href="/dashboard/stores"
        />
        <StatTile
          label="Categories"
          value={categories.total}
          detail={`${categories.active} active`}
          Icon={FolderTree}
          href="/dashboard/categories"
        />
        <StatTile
          label="Products"
          value={products.total}
          detail={`${products.active} active`}
          Icon={Package}
          href="/dashboard/products"
        />
        <StatTile
          label="Low stock"
          value={products.lowStock}
          Icon={PackageMinus}
          href="/dashboard/products?availability=low_stock&isActive=true"
        />
        <StatTile
          label="Out of stock"
          value={products.outOfStock}
          Icon={CircleX}
          href="/dashboard/products?availability=out_of_stock&isActive=true"
        />
        <StatTile
          label="Cancelled orders"
          value={orderCount(overview, "cancelled")}
          Icon={CircleX}
          href="/dashboard/orders?status=cancelled"
        />
      </div>
      <SalesSections
        overview={overview}
        showStore
        links={{ orders: "/dashboard/orders", transactions: "/dashboard/transactions" }}
      />
    </div>
  );
}

export function ManagerOverview() {
  const query = useApiQuery("manager:overview", (signal) => managerService.overview(signal));
  const overview = query.data?.data.overview;
  if (query.loading) return <OverviewSkeleton />;
  if (query.errorStatus === 403) {
    return (
      <EmptyState
        icon={Store}
        title="No store is assigned to you yet"
        description="An administrator assigns each store to its manager. Your statistics and products appear here once that is done."
        action={
          <ButtonLink href="/dashboard/profile" variant="outline">
            Complete your profile
          </ButtonLink>
        }
      />
    );
  }
  if (!overview) {
    return <ErrorState message={query.error ?? "Please try again."} onRetry={query.retry} />;
  }

  const { products } = overview;
  return (
    <div className="space-y-6">
      <div className={TILES}>
        <StatTile
          label="Total sales"
          value={revenueText(overview)}
          detail="Successful payments only"
          Icon={Banknote}
        />
        <StatTile
          label="Total orders"
          value={overview.orders.total}
          Icon={ShoppingBag}
          href="/dashboard/orders"
        />
        <StatTile
          label="Pending orders"
          value={orderCount(overview, "pending")}
          Icon={Clock}
          href="/dashboard/orders?status=pending"
        />
        <StatTile
          label="Completed orders"
          value={orderCount(overview, "delivered")}
          Icon={CircleCheck}
          href="/dashboard/orders?status=delivered"
        />
        <StatTile
          label="Total products"
          value={products.total}
          detail={`${products.active} active`}
          Icon={Package}
          href="/dashboard/my-store"
        />
        <StatTile
          label="Available products"
          value={products.active - products.outOfStock}
          Icon={PackageCheck}
          href="/dashboard/my-store?availability=available&isActive=true"
        />
        <StatTile
          label="Low stock"
          value={products.lowStock}
          Icon={PackageMinus}
          href="/dashboard/my-store?availability=low_stock&isActive=true"
        />
        <StatTile
          label="Out of stock"
          value={products.outOfStock}
          Icon={CircleX}
          href="/dashboard/my-store?availability=out_of_stock&isActive=true"
        />
      </div>
      <SalesSections
        overview={overview}
        showStore={false}
        links={{ orders: "/dashboard/orders" }}
        orderHref={storeOrderPath}
      />
    </div>
  );
}
