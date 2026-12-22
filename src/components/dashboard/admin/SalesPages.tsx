"use client";

import { useApiQuery } from "@/hooks/useApiQuery";
import { useListParams } from "@/hooks/useListParams";
import { parseLimit, toQuery } from "@/lib/query";
import { adminService } from "@/services/dashboard.service";
import { ListPanel } from "../ListPanel";
import { PageHeader } from "../PageHeader";
import { OrdersTable, TransactionsTable } from "../SalesTables";
import {
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
  toOptions,
} from "../StatusBadge";

export function OrdersPage() {
  const params = useListParams();
  const filters = {
    search: params.get("search"),
    status: params.get("status"),
    paymentStatus: params.get("paymentStatus"),
    paymentMethod: params.get("paymentMethod"),
    page: params.page,
    limit: parseLimit(params.get("limit"), 15),
  };
  const query = useApiQuery(`admin:orders:${toQuery(filters)}`, (signal) =>
    adminService.listOrders(filters, signal),
  );
  const orders = query.data?.data.orders ?? [];

  return (
    <>
      <PageHeader title="Orders" description="Every order placed on GreenBasket, newest first." />
      <ListPanel
        params={params}
        searchPlaceholder="Search by order number"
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
          description: "Orders appear here as soon as customers check out.",
        }}
      >
        <OrdersTable rows={orders} showStore />
      </ListPanel>
    </>
  );
}

export function TransactionsPage() {
  const params = useListParams();
  const filters = {
    search: params.get("search"),
    status: params.get("status"),
    method: params.get("method"),
    page: params.page,
    limit: parseLimit(params.get("limit"), 15),
  };
  const query = useApiQuery(`admin:transactions:${toQuery(filters)}`, (signal) =>
    adminService.listTransactions(filters, signal),
  );
  const transactions = query.data?.data.transactions ?? [];

  return (
    <>
      <PageHeader
        title="Transactions"
        description="Every payment attempt with its verified status. Only paid transactions count as revenue."
      />
      <ListPanel
        params={params}
        searchPlaceholder="Search by transaction ID or order number"
        filters={[
          { name: "status", label: "Payment status", options: toOptions(PAYMENT_STATUS_LABEL) },
          { name: "method", label: "Method", options: toOptions(PAYMENT_METHOD_LABEL) },
        ]}
        query={query}
        count={transactions.length}
        meta={query.data?.meta}
        empty={{
          title: "No transactions yet",
          description: "Payments appear here as soon as customers check out.",
        }}
      >
        <TransactionsTable rows={transactions} showStore />
      </ListPanel>
    </>
  );
}
