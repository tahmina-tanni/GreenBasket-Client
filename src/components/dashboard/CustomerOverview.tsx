"use client";

import Link from "next/link";
import { CircleCheck, CircleX, Clock, ShoppingBag } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/StateMessage";
import { useApiQuery } from "@/hooks/useApiQuery";
import { customerService } from "@/services/dashboard.service";
import { StatusBreakdown } from "./Charts";
import { Panel } from "./PageHeader";
import { OrdersTable } from "./SalesTables";
import { StatTile } from "./StatTile";
import { ORDER_STATUS_LABEL } from "./StatusBadge";

const orderPath = (id: string) => `/orders/${id}`;

/** Figures come from the API, counted over every order the customer placed. */
export function CustomerOverview() {
  const query = useApiQuery("customer:overview", (signal) => customerService.overview(signal));
  const overview = query.data?.data.overview;

  if (query.loading) {
    return (
      <div role="status" aria-label="Loading your order summary" className="space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-32 animate-pulse rounded-3xl bg-brand-100/50" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-3xl bg-brand-100/50" />
      </div>
    );
  }
  if (!overview) {
    return <ErrorState message={query.error ?? "Please try again."} onRetry={query.retry} />;
  }

  const { orders } = overview;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile label="Total orders" value={orders.total} Icon={ShoppingBag} href="/orders" />
        <StatTile
          label="Pending orders"
          value={orders.pending}
          detail="Not delivered yet"
          Icon={Clock}
        />
        <StatTile label="Completed orders" value={orders.delivered} Icon={CircleCheck} />
        <StatTile label="Cancelled orders" value={orders.cancelled} Icon={CircleX} />
      </div>

      {orders.total === 0 ? (
        <Panel title="Recent orders">
          <div className="rounded-2xl border border-dashed border-brand-200 p-6 text-center">
            <p className="text-sm text-muted">You have not placed any orders yet.</p>
            <div className="mt-4 flex justify-center">
              <ButtonLink href="/shop" size="sm">
                Start shopping
              </ButtonLink>
            </div>
          </div>
        </Panel>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Panel title="Orders by status">
            <StatusBreakdown
              rows={orders.byStatus.map((row) => ({
                label: ORDER_STATUS_LABEL[row.status],
                count: row.count,
              }))}
            />
          </Panel>
          <div className="min-w-0 lg:col-span-2">
            <Panel
              title="Recent orders"
              action={
                <Link
                  href="/orders"
                  className="text-sm font-semibold text-brand-700 hover:underline"
                >
                  View all
                </Link>
              }
            >
              <OrdersTable
                rows={overview.recentOrders}
                showStore
                showCustomer={false}
                hrefFor={orderPath}
              />
            </Panel>
          </div>
        </div>
      )}
    </div>
  );
}
