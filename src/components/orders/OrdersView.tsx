"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useApiQuery } from "@/hooks/useApiQuery";
import { getErrorMessage } from "@/lib/api/client";
import { formatDate, formatMoney } from "@/lib/format";
import { orderService } from "@/services/commerce.service";
import type { Order, OrderStatus, PaymentStatus } from "@/types/commerce";

const orderStatusLabel: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  ready_for_delivery: "Ready for delivery",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const paymentStatusLabel: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  failed: "Failed",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

const canCancel = (order: Order) =>
  ["pending", "confirmed", "processing"].includes(order.orderStatus) &&
  order.paymentStatus !== "paid";

export function OrdersView() {
  const params = useSearchParams();
  const page = Math.max(1, Number(params.get("page") || 1) || 1);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const query = useApiQuery(`orders:${page}`, (signal) => orderService.list(page, 10, { signal }));

  if (query.loading) {
    return (
      <div className="h-96 animate-pulse rounded-3xl bg-brand-100/50" aria-label="Loading orders" />
    );
  }

  if (query.error) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-xl font-semibold text-red-800">We could not load your orders</h1>
        <p className="mt-1 text-sm text-red-700">{query.error}</p>
        <Button onClick={() => query.retry()} variant="outline" className="mt-4">
          Try again
        </Button>
      </div>
    );
  }

  const orders = query.data?.data.orders ?? [];
  if (orders.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-brand-200 bg-white p-10 text-center">
        <h1 className="text-2xl font-semibold">No orders yet</h1>
        <p className="mt-2 text-muted">
          Your placed orders will appear here with their current status.
        </p>
        <ButtonLink href="/shop" className="mt-6">
          Start shopping
        </ButtonLink>
      </div>
    );
  }

  const cancel = async (order: Order) => {
    if (!window.confirm(`Cancel order ${order.orderNumber}? This cannot be undone.`)) return;
    setCancelling(order.id);
    try {
      await orderService.cancel(order.id);
      toast.success("Order cancelled", { description: order.orderNumber });
      query.retry();
    } catch (caught) {
      toast.error("Could not cancel order", { description: getErrorMessage(caught) });
    } finally {
      setCancelling(null);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">My Orders</h1>
          <p className="mt-1 text-sm text-muted">Track your grocery orders and payment status.</p>
        </div>
        <ButtonLink href="/shop" variant="outline" size="sm">
          Continue shopping
        </ButtonLink>
      </div>

      <ul className="grid gap-4">
        {orders.map((order) => (
          <li key={order.id} className="rounded-3xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted">Order</p>
                <p className="font-semibold text-brand-800">{order.orderNumber}</p>
                <p className="mt-1 text-sm text-muted">
                  {order.store.name} · {formatDate(order.createdAt)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold">{formatMoney(order.total)}</p>
                <p className="mt-1 flex flex-wrap justify-end gap-2 text-xs">
                  <span
                    className={`rounded-full px-2 py-1 font-semibold ${order.paymentStatus === "paid" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}
                  >
                    {paymentStatusLabel[order.paymentStatus]}
                  </span>
                  <span className="rounded-full bg-brand-100 px-2 py-1 font-semibold text-brand-800">
                    {orderStatusLabel[order.orderStatus]}
                  </span>
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link
                href={`/orders/${order.id}`}
                className="rounded-full bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
              >
                View details
              </Link>
              {canCancel(order) && (
                <Button
                  variant="outline"
                  size="sm"
                  loading={cancelling === order.id}
                  onClick={() => void cancel(order)}
                >
                  Cancel order
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {query.data?.meta && query.data.meta.totalPages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-3" aria-label="Orders pagination">
          <ButtonLink href={`/orders?page=${Math.max(1, page - 1)}`} variant="outline" size="sm">
            Previous
          </ButtonLink>
          <span className="text-sm text-muted">
            Page {page} of {query.data.meta.totalPages}
          </span>
          <ButtonLink
            href={`/orders?page=${Math.min(query.data.meta.totalPages, page + 1)}`}
            variant="outline"
            size="sm"
          >
            Next
          </ButtonLink>
        </nav>
      )}
    </div>
  );
}
