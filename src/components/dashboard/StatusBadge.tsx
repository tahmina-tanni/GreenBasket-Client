import { cn } from "@/lib/cn";
import type { OrderStatus, PaymentMethod, PaymentStatus, RefundStatus } from "@/types/commerce";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  ready_for_delivery: "Ready for delivery",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  failed: "Failed",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cod: "Cash on delivery",
  stripe: "Stripe",
  sslcommerz: "SSLCommerz",
};

/** Filter options from one of the label maps above. */
export const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

const REFUND_LABEL: Record<RefundStatus, string> = {
  pending: "Refund pending",
  refunded: "Refunded",
  manual_review: "Refund needs review",
};

type Tone = "good" | "waiting" | "bad" | "neutral";

const TONE_STYLE: Record<Tone, string> = {
  good: "bg-brand-50 text-brand-800 ring-brand-200",
  waiting: "bg-citrus-100 text-citrus-700 ring-citrus-300",
  bad: "bg-red-50 text-red-700 ring-red-200",
  neutral: "bg-slate-50 text-slate-700 ring-slate-200",
};
const DOT_STYLE: Record<Tone, string> = {
  good: "bg-brand-500",
  waiting: "bg-citrus-500",
  bad: "bg-red-500",
  neutral: "bg-slate-400",
};

export function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        TONE_STYLE[tone],
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", DOT_STYLE[tone])} />
      {children}
    </span>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const tone: Tone = status === "delivered" ? "good" : status === "cancelled" ? "bad" : "waiting";
  return <Badge tone={tone}>{ORDER_STATUS_LABEL[status]}</Badge>;
}

export function PaymentStatusBadge({
  status,
  refundStatus,
}: {
  status: PaymentStatus;
  refundStatus?: RefundStatus | null;
}) {
  if (refundStatus) {
    return (
      <Badge tone={refundStatus === "refunded" ? "neutral" : "bad"}>
        {REFUND_LABEL[refundStatus]}
      </Badge>
    );
  }
  const tone: Tone =
    status === "paid"
      ? "good"
      : status === "unpaid"
        ? "waiting"
        : status === "failed"
          ? "bad"
          : "neutral";
  return <Badge tone={tone}>{PAYMENT_STATUS_LABEL[status]}</Badge>;
}

export function ActiveBadge({ active }: { active: boolean }) {
  return <Badge tone={active ? "good" : "neutral"}>{active ? "Active" : "Inactive"}</Badge>;
}
