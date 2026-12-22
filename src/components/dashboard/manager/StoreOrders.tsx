"use client";

import { useState } from "react";
import { ArrowLeft, Banknote, Info, Store as StoreIcon } from "lucide-react";
import { toast } from "sonner";
import { ProductImage } from "@/components/product/ProductImage";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/FormField";
import { Modal } from "@/components/ui/Modal";
import { EmptyState, ErrorState } from "@/components/ui/StateMessage";
import { useApiQuery } from "@/hooks/useApiQuery";
import { useListParams } from "@/hooks/useListParams";
import { getErrorMessage } from "@/lib/api/client";
import { formatDate, formatMoney } from "@/lib/format";
import { ORDER_ACTIONS, orderHint } from "@/lib/orderActions";
import { parseLimit, toQuery } from "@/lib/query";
import { managerService } from "@/services/dashboard.service";
import type { OrderStatus } from "@/types/commerce";
import type { StoreOrderDetails } from "@/types/dashboard";
import { ListPanel } from "../ListPanel";
import { PageHeader, Panel } from "../PageHeader";
import { OrdersTable } from "../SalesTables";
import {
  ORDER_STATUS_LABEL,
  OrderStatusBadge,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
  PaymentStatusBadge,
  toOptions,
} from "../StatusBadge";

export const storeOrderPath = (id: string) => `/dashboard/orders/${id}`;

function NoStore() {
  return (
    <EmptyState
      icon={StoreIcon}
      title="No store is assigned to you yet"
      description="An administrator assigns each store to its manager. Come back once that is done."
    />
  );
}

export function StoreOrdersPage() {
  const params = useListParams();
  const filters = {
    search: params.get("search"),
    status: params.get("status"),
    paymentStatus: params.get("paymentStatus"),
    paymentMethod: params.get("paymentMethod"),
    page: params.page,
    limit: parseLimit(params.get("limit"), 10),
  };
  const query = useApiQuery(`manager:orders:${toQuery(filters)}`, (signal) =>
    managerService.listOrders(filters, signal),
  );
  const orders = query.data?.data.orders ?? [];

  return (
    <>
      <PageHeader title="Orders" description="Orders placed at your store, newest first." />
      {query.errorStatus === 403 ? (
        <NoStore />
      ) : (
        <ListPanel
          params={params}
          searchPlaceholder="Search by order number or customer"
          filters={[
            { name: "status", label: "Order status", options: toOptions(ORDER_STATUS_LABEL) },
            { name: "paymentStatus", label: "Payment", options: toOptions(PAYMENT_STATUS_LABEL) },
            { name: "paymentMethod", label: "Method", options: toOptions(PAYMENT_METHOD_LABEL) },
          ]}
          query={query}
          count={orders.length}
          meta={query.data?.meta}
          empty={{
            title: "No orders yet",
            description: "Orders appear here as soon as customers check out at your store.",
          }}
        >
          <OrdersTable rows={orders} showStore={false} hrefFor={storeOrderPath} />
        </ListPanel>
      )}
    </>
  );
}

type Step = Exclude<OrderStatus, "pending"> | "collect";

/** Asks before every change. Cancelling can carry a reason, which the customer sees. */
function ActionDialog({
  step,
  details,
  onClose,
  onDone,
  onFailed,
}: {
  step: Step;
  details: StoreOrderDetails;
  onClose: () => void;
  onDone: (details: StoreOrderDetails) => void;
  onFailed: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");
  const { order, payment } = details;
  const amount = formatMoney(payment?.amount ?? order.total, payment?.currency);
  const copy =
    step === "collect"
      ? {
          title: `Received ${amount} in cash?`,
          description:
            "The order is recorded as paid, with the current time and your name. It cannot be undone.",
          confirmLabel: "Yes, cash received",
          done: "Cash payment recorded.",
        }
      : ORDER_ACTIONS[step];

  const confirm = async () => {
    setBusy(true);
    try {
      const { data } =
        step === "collect"
          ? await managerService.collectPayment(order.id)
          : await managerService.updateOrderStatus(order.id, step, reason.trim() || undefined);
      toast.success(copy.done);
      onDone(data);
    } catch (error) {
      toast.error(getErrorMessage(error, "The order could not be changed."));
      onFailed();
    }
  };

  return (
    <Modal
      title={copy.title}
      description={copy.description}
      onClose={onClose}
      busy={busy}
      size="sm"
    >
      <div className="space-y-5">
        {step === "cancelled" && (
          <TextAreaField
            label="Reason (optional)"
            hint="The customer sees this on their order."
            rows={2}
            maxLength={200}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Go back
          </Button>
          <Button
            variant={step === "cancelled" ? "danger" : "primary"}
            onClick={() => void confirm()}
            loading={busy}
          >
            {copy.confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-right font-medium [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

function OrderSections({ details }: { details: StoreOrderDetails }) {
  const { order, payment } = details;
  const money = (value: number) => formatMoney(value, payment?.currency);
  return (
    <>
      <Panel title="Items">
        <ul className="divide-y divide-line">
          {order.items.map((item) => (
            <li key={item.productId} className="flex items-center gap-4 py-3 first:pt-0">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                <ProductImage src={item.image || null} alt="" sizes="3.5rem" />
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold">{item.name}</p>
                <p className="text-muted">
                  {item.quantity} × {money(item.unitPrice)} · {item.unitQuantity} {item.unit}
                </p>
              </div>
              <p className="text-sm font-semibold tabular-nums">{money(item.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <dl className="border-t border-line pt-3 text-sm tabular-nums">
          <Row label="Subtotal">{money(order.subtotal)}</Row>
          {order.discount > 0 && <Row label="Discount">−{money(order.discount)}</Row>}
          <Row label="Delivery">{money(order.deliveryCharge)}</Row>
          <Row label="Total">
            <span className="text-base font-bold">{money(order.total)}</span>
          </Row>
        </dl>
      </Panel>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Deliver to">
          <dl className="divide-y divide-line text-sm">
            <Row label="Name">{order.deliveryInfo.customerName}</Row>
            <Row label="Phone">
              <a
                href={`tel:${order.deliveryInfo.contactNumber.replace(/[^\d+]/g, "")}`}
                className="font-semibold text-brand-700 hover:underline"
              >
                {order.deliveryInfo.contactNumber}
              </a>
            </Row>
            <Row label="Address">{order.deliveryInfo.address}</Row>
          </dl>
        </Panel>
        <Panel title="Payment">
          <dl className="divide-y divide-line text-sm">
            <Row label="Status">
              <PaymentStatusBadge
                status={order.paymentStatus}
                refundStatus={payment?.refundStatus}
              />
            </Row>
            <Row label="Method">{PAYMENT_METHOD_LABEL[order.paymentMethod]}</Row>
            {payment && <Row label="Transaction">{payment.transactionId}</Row>}
            {payment?.paidAt && <Row label="Paid">{formatDate(payment.paidAt)}</Row>}
            {payment?.collectedBy && <Row label="Cash received by">{payment.collectedBy}</Row>}
          </dl>
        </Panel>
      </div>

      <Panel title="Order history">
        <ol className="space-y-4 border-l-2 border-brand-100 pl-5">
          {order.statusHistory.map((entry, index) => (
            <li key={`${entry.status}-${index}`} className="relative text-sm">
              <span
                aria-hidden
                className="absolute -left-[1.65rem] top-1 size-3 rounded-full bg-brand-500"
              />
              <p className="font-semibold">{ORDER_STATUS_LABEL[entry.status]}</p>
              <p className="text-xs text-muted">{formatDate(entry.changedAt)}</p>
              {entry.note && (
                <p className="mt-0.5 text-muted [overflow-wrap:anywhere]">{entry.note}</p>
              )}
            </li>
          ))}
        </ol>
      </Panel>
    </>
  );
}

export function StoreOrderPage({ id }: { id: string }) {
  const query = useApiQuery(`manager:order:${id}`, (signal) => managerService.getOrder(id, signal));
  // The API answers every change with the updated order, so the page does not flash a reload.
  const [updated, setUpdated] = useState<StoreOrderDetails | null>(null);
  const [step, setStep] = useState<Step | null>(null);
  const details = updated ?? query.data?.data;

  const back = (
    <ButtonLink href="/dashboard/orders" variant="ghost" size="sm" className="-ml-3">
      <ArrowLeft aria-hidden className="size-4" /> All orders
    </ButtonLink>
  );

  if (!details) {
    return (
      <>
        {back}
        {query.loading ? (
          <div role="status" aria-label="Loading order" className="space-y-6">
            <div className="h-28 animate-pulse rounded-3xl bg-brand-100/50" />
            <div className="h-72 animate-pulse rounded-3xl bg-brand-100/50" />
          </div>
        ) : query.errorStatus === 403 ? (
          <NoStore />
        ) : query.errorStatus === 404 || query.errorStatus === 400 ? (
          <EmptyState
            title="Order not found"
            description="It does not exist or belongs to another store."
            action={<ButtonLink href="/dashboard/orders">Back to orders</ButtonLink>}
          />
        ) : (
          <ErrorState message={query.error ?? "Please try again."} onRetry={query.retry} />
        )}
      </>
    );
  }

  const { order, actions } = details;
  const hint = orderHint(order);
  const forward = actions.nextStatuses.filter((status) => status !== "cancelled");
  const canCancel = actions.nextStatuses.includes("cancelled");

  return (
    <>
      <div>
        {back}
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-3xl font-semibold text-brand-950 [overflow-wrap:anywhere]">
            {order.orderNumber}
          </h1>
          <OrderStatusBadge status={order.orderStatus} />
        </div>
        <p className="mt-1 text-sm text-muted">Placed {formatDate(order.createdAt)}</p>
      </div>

      {(hint || actions.canCollectPayment || actions.nextStatuses.length > 0) && (
        <section
          aria-label="Next step"
          className="space-y-4 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6"
        >
          {hint && (
            <p className="flex items-start gap-2 text-sm leading-6 text-muted">
              <Info aria-hidden className="mt-1 size-4 shrink-0 text-brand-600" /> {hint}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            {actions.canCollectPayment && (
              <Button onClick={() => setStep("collect")}>
                <Banknote aria-hidden className="size-4" /> Confirm cash received
              </Button>
            )}
            {forward.map((status, index) => (
              <Button
                key={status}
                variant={index === 0 ? "primary" : "outline"}
                onClick={() => setStep(status)}
              >
                {ORDER_ACTIONS[status].label}
              </Button>
            ))}
            {canCancel && (
              <Button
                variant="ghost"
                className="text-red-700 hover:bg-red-50"
                onClick={() => setStep("cancelled")}
              >
                {ORDER_ACTIONS.cancelled.label}
              </Button>
            )}
          </div>
        </section>
      )}

      <OrderSections details={details} />

      {step && (
        <ActionDialog
          step={step}
          details={details}
          onClose={() => setStep(null)}
          onDone={(next) => {
            setUpdated(next);
            setStep(null);
          }}
          onFailed={() => {
            // Someone else may have changed the order, so show its current state.
            setUpdated(null);
            setStep(null);
            query.retry();
          }}
        />
      )}
    </>
  );
}
