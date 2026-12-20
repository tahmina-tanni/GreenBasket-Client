"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ProductImage } from "@/components/product/ProductImage";
import { useApiQuery } from "@/hooks/useApiQuery";
import { getErrorMessage } from "@/lib/api/client";
import { formatDate, formatMoney } from "@/lib/format";
import { refundMessage } from "@/lib/paymentResult";
import { orderService } from "@/services/commerce.service";
import type { OrderStatus, PaymentMethod } from "@/types/commerce";

const paymentMethodLabel: Record<PaymentMethod, string> = {
  cod: "Cash on Delivery",
  sslcommerz: "SSLCommerz",
  stripe: "Stripe (Test Mode)",
};

const statusLabel: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  ready_for_delivery: "Ready for delivery",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function OrderDetailsView({ id }: { id: string }) {
  const params = useSearchParams();
  const [cancelling, setCancelling] = useState(false);
  const query = useApiQuery(`order:${id}`, (signal) => orderService.get(id, { signal }));

  if (query.loading)
    return (
      <div className="h-96 animate-pulse rounded-3xl bg-brand-100/50" aria-label="Loading order" />
    );
  if (query.error) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-xl font-semibold text-red-800">Could not load this order</h1>
        <p className="mt-1 text-sm text-red-700">{query.error}</p>
        <Link
          href="/orders"
          className="mt-4 inline-block font-semibold text-brand-700 hover:underline"
        >
          Back to My Orders
        </Link>
      </div>
    );
  }

  const { order, payment } = query.data!.data;
  const canCancel =
    ["pending", "confirmed", "processing"].includes(order.orderStatus) &&
    order.paymentStatus !== "paid";

  const cancel = async () => {
    if (!window.confirm(`Cancel order ${order.orderNumber}? This cannot be undone.`)) return;
    setCancelling(true);
    try {
      await orderService.cancel(order.id);
      toast.success("Order cancelled");
      query.retry();
    } catch (caught) {
      toast.error("Could not cancel order", { description: getErrorMessage(caught) });
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      {params.get("placed") === "1" && (
        <div className="rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-green-800">
          Your order has been placed. We&apos;ll keep you updated as the store prepares it.
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Order details</p>
          <h1 className="text-3xl font-semibold">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-muted">
            {order.store.name} · {formatDate(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-800">
            {statusLabel[order.orderStatus]}
          </span>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
            Payment: {order.paymentStatus}
          </span>
          {canCancel && (
            <Button variant="outline" size="sm" loading={cancelling} onClick={() => void cancel()}>
              Cancel order
            </Button>
          )}
        </div>
      </div>

      <section className="rounded-3xl border border-line bg-white p-5 sm:p-7">
        <h2 className="text-xl font-semibold">Items</h2>
        <ul className="mt-4 divide-y divide-line">
          {order.items.map((item) => (
            <li key={item.productId} className="flex items-center gap-4 py-3">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                <ProductImage src={item.image || null} alt={item.name} sizes="4rem" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-muted">
                  {item.quantity} × {formatMoney(item.unitPrice)} · {item.unitQuantity} {item.unit}
                </p>
              </div>
              <p className="font-semibold">{formatMoney(item.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd>{formatMoney(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Discount</dt>
            <dd>−{formatMoney(order.discount)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery</dt>
            <dd>{formatMoney(order.deliveryCharge)}</dd>
          </div>
          <div className="flex justify-between text-base font-bold">
            <dt>Total</dt>
            <dd>{formatMoney(order.total)}</dd>
          </div>
        </dl>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-line bg-white p-5 sm:p-7">
          <h2 className="text-xl font-semibold">Delivery information</h2>
          <p className="mt-3 font-semibold">{order.deliveryInfo.customerName}</p>
          <p className="text-sm text-muted">{order.deliveryInfo.contactNumber}</p>
          <p className="mt-2 text-sm">{order.deliveryInfo.address}</p>
          <p className="mt-4 text-sm text-muted">
            Payment method: {paymentMethodLabel[order.paymentMethod]}
          </p>
          {payment && <p className="text-sm text-muted">Transaction: {payment.transactionId}</p>}
          {payment?.refundStatus && (
            <p className="mt-2 text-sm text-amber-800">{refundMessage[payment.refundStatus]}</p>
          )}
        </section>

        <section className="rounded-3xl border border-line bg-white p-5 sm:p-7">
          <h2 className="text-xl font-semibold">Status timeline</h2>
          <ol className="mt-4 space-y-4 border-l-2 border-brand-100 pl-5">
            {order.statusHistory.map((entry, index) => (
              <li key={`${entry.status}-${index}`} className="relative">
                <span
                  className="absolute -left-[1.6rem] top-1 size-3 rounded-full bg-brand-500"
                  aria-hidden
                />
                <p className="font-semibold">{statusLabel[entry.status]}</p>
                <p className="text-xs text-muted">{formatDate(entry.changedAt)}</p>
                {entry.note && <p className="text-sm text-muted">{entry.note}</p>}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <ButtonLink href="/orders" variant="outline">
        Back to My Orders
      </ButtonLink>
    </div>
  );
}
