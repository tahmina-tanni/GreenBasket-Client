import Link from "next/link";
import { formatDate, formatMoney } from "@/lib/format";
import type { AdminOrderRow, TransactionRow } from "@/types/dashboard";
import { DataTable, type Column } from "./DataTable";
import { OrderStatusBadge, PAYMENT_METHOD_LABEL, PaymentStatusBadge } from "./StatusBadge";

const when = (value: string) => (
  <span className="text-muted lg:whitespace-nowrap">{formatDate(value)}</span>
);
const amount = (value: number, currency: string) => (
  <span className="whitespace-nowrap font-semibold tabular-nums">
    {formatMoney(value, currency)}
  </span>
);

/**
 * `showStore` is off for a manager, whose orders all belong to one store. With `hrefFor`, each
 * order links to its page.
 */
export function OrdersTable({
  rows,
  showStore,
  showCustomer = true,
  hrefFor,
}: {
  rows: AdminOrderRow[];
  showStore: boolean;
  /** Off on a customer's own dashboard, where every order is theirs. */
  showCustomer?: boolean;
  hrefFor?: (id: string) => string;
}) {
  const columns: Column<AdminOrderRow>[] = [
    {
      header: "Order",
      cell: (order) => (
        <>
          {hrefFor ? (
            <Link
              href={hrefFor(order.id)}
              className="font-semibold text-brand-700 underline-offset-2 hover:underline"
            >
              {order.orderNumber}
            </Link>
          ) : (
            <span className="font-semibold">{order.orderNumber}</span>
          )}
          <span className="block text-xs text-muted">
            {order.itemCount} item{order.itemCount === 1 ? "" : "s"}
          </span>
        </>
      ),
    },
    ...(showCustomer
      ? [{ header: "Customer", cell: (order: AdminOrderRow) => order.customerName }]
      : []),
    ...(showStore
      ? [{ header: "Store", cell: (order: AdminOrderRow) => order.store?.name ?? "—" }]
      : []),
    { header: "Placed", cell: (order) => when(order.createdAt) },
    { header: "Status", cell: (order) => <OrderStatusBadge status={order.orderStatus} /> },
    {
      header: "Payment",
      cell: (order) => (
        <div className="inline-flex flex-col items-end gap-1 lg:items-start">
          <PaymentStatusBadge status={order.paymentStatus} />
          <span className="text-xs text-muted">{PAYMENT_METHOD_LABEL[order.paymentMethod]}</span>
        </div>
      ),
    },
    { header: "Total", align: "right", cell: (order) => amount(order.total, order.currency) },
  ];
  return <DataTable caption="Orders" columns={columns} rows={rows} />;
}

export function TransactionsTable({
  rows,
  showStore,
}: {
  rows: TransactionRow[];
  showStore: boolean;
}) {
  const columns: Column<TransactionRow>[] = [
    {
      header: "Transaction",
      cell: (payment) => (
        <>
          <span className="font-semibold">{payment.transactionId}</span>
          <span className="block text-xs text-muted">Order {payment.orderNumber}</span>
        </>
      ),
    },
    { header: "Customer", cell: (payment) => payment.customerName },
    ...(showStore
      ? [{ header: "Store", cell: (payment: TransactionRow) => payment.store?.name ?? "—" }]
      : []),
    { header: "Method", cell: (payment) => PAYMENT_METHOD_LABEL[payment.method] },
    { header: "Date", cell: (payment) => when(payment.paidAt ?? payment.createdAt) },
    {
      header: "Status",
      cell: (payment) => (
        <PaymentStatusBadge status={payment.status} refundStatus={payment.refundStatus} />
      ),
    },
    {
      header: "Amount",
      align: "right",
      cell: (payment) => amount(payment.amount, payment.currency),
    },
  ];
  return <DataTable caption="Transactions" columns={columns} rows={rows} />;
}
