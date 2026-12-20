"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { useApiQuery } from "@/hooks/useApiQuery";
import { formatDate, formatMoney } from "@/lib/format";
import { paymentService } from "@/services/commerce.service";

export function PaymentResultView() {
  const params = useSearchParams();
  const status = params.get("status");
  const tranId = params.get("tran_id");
  const orderNumber = params.get("order");
  const query = useApiQuery(`payment:${tranId ?? "none"}`, (signal) =>
    paymentService.status(tranId || "", { signal }),
  );

  if (!tranId) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center">
        <h1 className="text-2xl font-semibold text-amber-900">
          Payment callback received without a transaction
        </h1>
        <p className="mt-2 text-sm text-amber-800">
          Open the order from My Orders to check its verified payment status.
        </p>
        <ButtonLink href="/orders" className="mt-5">
          My Orders
        </ButtonLink>
      </div>
    );
  }

  if (query.loading) {
    return (
      <div
        className="h-72 animate-pulse rounded-3xl bg-brand-100/50"
        aria-label="Confirming payment"
      />
    );
  }

  if (query.error) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-2xl font-semibold text-red-800">Unable to confirm payment</h1>
        <p className="mt-2 text-sm text-red-700">{query.error}</p>
        <ButtonLink href="/orders" variant="outline" className="mt-5">
          Check My Orders
        </ButtonLink>
      </div>
    );
  }

  const result = query.data!.data;
  const paid = result.payment.status === "paid" || result.order.paymentStatus === "paid";
  const success = status === "success" && paid;

  return (
    <div className="rounded-3xl border border-line bg-white p-8 text-center">
      <div
        className={`mx-auto flex size-16 items-center justify-center rounded-full text-2xl font-bold ${success ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}
      >
        {success ? "✓" : "!"}
      </div>
      <h1 className="mt-5 text-2xl font-semibold">
        {success
          ? "Payment confirmed"
          : status === "cancelled"
            ? "Payment cancelled"
            : "Payment not confirmed"}
      </h1>
      <p className="mt-2 text-muted">
        {success
          ? "Your payment was verified server-side and your cart was cleared."
          : result.payment.failureReason ||
            "No verified payment was recorded for this transaction."}
      </p>
      <dl className="mx-auto mt-6 max-w-md space-y-2 rounded-2xl bg-brand-50 p-4 text-left text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Order</dt>
          <dd className="font-semibold">{result.order.orderNumber}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Transaction</dt>
          <dd className="font-mono text-xs">{result.payment.transactionId}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Amount</dt>
          <dd>{formatMoney(result.payment.amount)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Payment status</dt>
          <dd>{result.payment.status}</dd>
        </div>
        {result.payment.paidAt && (
          <div className="flex justify-between">
            <dt className="text-muted">Paid at</dt>
            <dd>{formatDate(result.payment.paidAt)}</dd>
          </div>
        )}
      </dl>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {orderNumber && <ButtonLink href="/orders">View My Orders</ButtonLink>}
        <Link
          href="/shop"
          className="rounded-full border border-line px-5 py-2 text-sm font-semibold hover:bg-brand-50"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
