"use client";

import Link from "next/link";
import { useApiQuery } from "@/hooks/useApiQuery";
import { orderService } from "@/services/commerce.service";
import { formatDate, formatMoney } from "@/lib/format";

export function CustomerOverview() {
  const query = useApiQuery("customer:overview:orders", (signal) =>
    orderService.list(1, 50, { signal }),
  );

  if (query.loading) {
    return (
      <div
        className="h-64 animate-pulse rounded-3xl bg-brand-100/50"
        aria-label="Loading order summary"
      />
    );
  }

  if (query.error) {
    return (
      <section className="rounded-3xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Could not load your order statistics: {query.error}
      </section>
    );
  }

  const orders = query.data?.data.orders ?? [];
  const stats = [
    { label: "Total orders", value: orders.length },
    {
      label: "Pending orders",
      value: orders.filter((o) =>
        ["pending", "confirmed", "processing", "ready_for_delivery", "out_for_delivery"].includes(
          o.orderStatus,
        ),
      ).length,
    },
    {
      label: "Completed orders",
      value: orders.filter((o) => o.orderStatus === "delivered").length,
    },
    {
      label: "Cancelled orders",
      value: orders.filter((o) => o.orderStatus === "cancelled").length,
    },
  ];

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="customer-stats-heading"
        className="rounded-3xl border border-line bg-white p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="customer-stats-heading" className="text-xl font-semibold">
            Your shopping overview
          </h2>
          <Link href="/orders" className="text-sm font-semibold text-brand-700 hover:underline">
            View all orders →
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-brand-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
                {stat.label}
              </p>
              <p className="mt-2 text-2xl font-bold text-brand-900">{stat.value}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">Based on your most recent 50 orders.</p>
      </section>

      <section
        aria-labelledby="recent-orders-heading"
        className="rounded-3xl border border-line bg-white p-6"
      >
        <h2 id="recent-orders-heading" className="text-xl font-semibold">
          Recent orders
        </h2>
        {orders.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-brand-200 p-6 text-center text-sm text-muted">
            No orders yet.{" "}
            <Link href="/shop" className="font-semibold text-brand-700 hover:underline">
              Start shopping
            </Link>
            .
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {orders.slice(0, 5).map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <Link href={`/orders/${order.id}`} className="font-semibold hover:text-brand-700">
                    {order.orderNumber}
                  </Link>
                  <p className="text-xs text-muted">
                    {order.store.name} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-brand-100 px-2 py-1 text-xs font-semibold text-brand-800">
                    {order.orderStatus.replaceAll("_", " ")}
                  </span>
                  <span className="font-semibold">{formatMoney(order.total)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
