"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { useApiQuery } from "@/hooks/useApiQuery";
import { formatDate, formatMoney } from "@/lib/format";
import { getPaymentResultContent, isPaymentSettled } from "@/lib/paymentResult";
import { paymentService } from "@/services/commerce.service";

export function PaymentResultView() {
  const params = useSearchParams();
  const status = params.get("status");
  const tranId = params.get("tran_id");
  const query = useApiQuery(`payment:${tranId ?? "none"}`, (signal) =>
    paymentService.status(tranId || "", { signal }),
  );
  const { retry } = query;
  const result = query.data?.data;
  const settled = result ? isPaymentSettled(result) : false;

  // A success redirect is only a hint: keep polling until the signed webhook is processed.
  useEffect(() => {
    if (settled || !tranId || (status !== "success" && status !== "pending")) return;
    const timer = window.setInterval(() => retry(), 3000);
    return () => window.clearInterval(timer);
  }, [retry, settled, status, tranId]);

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

  if (query.error || !result) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-2xl font-semibold text-red-800">Unable to confirm payment</h1>
        <p className="mt-2 text-sm text-red-700">
          {query.error ?? "No payment data was returned."}
        </p>
        <ButtonLink href="/orders" variant="outline" className="mt-5">
          Check My Orders
        </ButtonLink>
      </div>
    );
  }

  const { tone, heading, message } = getPaymentResultContent(status, result);
  const paid = tone === "success";

  return (
    <div className="rounded-3xl border border-line bg-white p-8 text-center">
      <div
        className={`mx-auto flex size-16 items-center justify-center rounded-full text-2xl font-bold ${paid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}
      >
        {paid ? "✓" : "!"}
      </div>
      <h1 className="mt-5 text-2xl font-semibold">{heading}</h1>
      <p className="mt-2 text-muted">{message}</p>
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
        <ButtonLink href="/orders">View My Orders</ButtonLink>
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
